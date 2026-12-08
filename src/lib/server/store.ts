import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Redis } from "@upstash/redis";

/**
 * Shared prototype data: one map per collection, each entry keyed by account or bid.
 * On Vercel it lives in Upstash Redis (one hash per map); locally it falls back to a JSON file
 * so several browsers on this machine still share it.
 */
export const MAPS = ["recruiters", "companies", "bids", "workspaces"] as const;
export type MapName = (typeof MAPS)[number];
export type Snapshot = Record<MapName, Record<string, unknown>>;

const PREFIX = "scootover:";

function redisClient(): Redis | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

const redis = redisClient();

/** Vercel functions don't share memory or disk, so the file fallback only works locally. */
export const storeProblem =
  !redis && process.env.VERCEL
    ? "No database connected. Add Upstash for Redis to this Vercel project (Storage tab), then redeploy."
    : undefined;

const empty = (): Snapshot => ({ recruiters: {}, companies: {}, bids: {}, workspaces: {} });

// ---- Local file fallback -------------------------------------------------------------------

const FILE = path.join(process.cwd(), ".data", "store.json");
const globalStore = globalThis as unknown as { __scootover?: Snapshot; __scootoverWrite?: Promise<void> };

async function local(): Promise<Snapshot> {
  if (!globalStore.__scootover) {
    try {
      globalStore.__scootover = { ...empty(), ...JSON.parse(await readFile(FILE, "utf8")) };
    } catch {
      globalStore.__scootover = empty();
    }
  }
  return globalStore.__scootover as Snapshot;
}

async function saveLocal(data: Snapshot) {
  const write = async () => {
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify(data));
  };
  // Serialise writes so two requests can't interleave and corrupt the file.
  globalStore.__scootoverWrite = (globalStore.__scootoverWrite ?? Promise.resolve()).then(write, write);
  await globalStore.__scootoverWrite;
}

// ---- API ------------------------------------------------------------------------------------

export async function readAll(): Promise<Snapshot> {
  if (!redis) return local();
  const maps = await Promise.all(MAPS.map((m) => redis.hgetall<Record<string, unknown>>(PREFIX + m)));
  const out = empty();
  MAPS.forEach((m, i) => (out[m] = maps[i] ?? {}));
  return out;
}

export interface Patch {
  /** Whole entries to create or replace. */
  set?: Record<string, unknown>;
  /** Top-level fields to change on existing entries, merged into what the server has now. */
  merge?: Record<string, Record<string, unknown>>;
  /** Top-level fields to remove from existing entries. */
  unset?: Record<string, string[]>;
  /** Entries to delete. */
  del?: string[];
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Applies field changes to one entry, so two people editing different fields don't undo each other. */
function mergeEntry(current: unknown, fields: Record<string, unknown> = {}, unset: string[] = []) {
  const next: Record<string, unknown> = { ...(isObject(current) ? current : {}), ...fields };
  for (const f of unset) delete next[f];
  return next;
}

export async function patch(map: MapName, { set = {}, merge = {}, unset = {}, del = [] }: Patch) {
  const mergedKeys = [...new Set([...Object.keys(merge), ...Object.keys(unset)])];

  if (!redis) {
    const data = await local();
    const entries = { ...data[map], ...set };
    for (const k of mergedKeys) entries[k] = mergeEntry(entries[k], merge[k], unset[k]);
    for (const k of del) delete entries[k];
    data[map] = entries;
    await saveLocal(data);
    return;
  }

  const key = PREFIX + map;
  const updates: Record<string, unknown> = { ...set };
  if (mergedKeys.length) {
    const current = await redis.hmget<Record<string, unknown>>(key, ...mergedKeys);
    for (const k of mergedKeys) updates[k] = mergeEntry(current?.[k], merge[k], unset[k]);
  }
  const tx = redis.multi();
  if (Object.keys(updates).length) tx.hset(key, updates);
  if (del.length) tx.hdel(key, ...del);
  await tx.exec();
}

export async function resetAll() {
  if (!redis) {
    globalStore.__scootover = empty();
    await saveLocal(globalStore.__scootover);
    return;
  }
  await redis.del(...MAPS.map((m) => PREFIX + m));
}
