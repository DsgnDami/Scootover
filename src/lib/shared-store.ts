"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Browser side of the shared prototype database (see src/lib/server/store.ts).
 *
 * Every provider keeps its usual in-memory state; this module keeps chosen maps of it in sync
 * with the server: changed entries are sent as they happen, and the server is polled every few
 * seconds so a company and a recruiter in different browsers see each other's moves.
 * Conflicts are last-write-wins per entry, which is fine for a team prototype.
 */

export type MapName = "recruiters" | "companies" | "bids" | "workspaces";
type Snapshot = Record<MapName, Record<string, unknown>>;

const POLL_MS = 2500;
const ENDPOINT = "/api/store";

type Listener = (snap: Snapshot, startedAt: number) => void;

const listeners = new Set<Listener>();
/** When each entry was last written from this tab, so older poll results don't undo it. */
const lastWrite = new Map<string, number>();
let latest: { snap: Snapshot; startedAt: number } | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
let polling = false;

// ---- Connection status (shown by <SyncStatus />) --------------------------------------------

let status: { ok: boolean; message?: string } = { ok: true };
const statusListeners = new Set<() => void>();
function setStatus(next: typeof status) {
  if (next.ok === status.ok && next.message === status.message) return;
  status = next;
  statusListeners.forEach((l) => l());
}
export function useSyncStatus() {
  return useSyncExternalStore(
    (l) => {
      statusListeners.add(l);
      return () => statusListeners.delete(l);
    },
    () => status,
    () => status,
  );
}

// ---- Polling ----------------------------------------------------------------------------------

async function poll() {
  // The candidate portal reads only its own record, through /api/portal.
  if (polling || window.location.pathname.startsWith("/portal/")) return;
  polling = true;
  const startedAt = Date.now();
  try {
    const res = await fetch(ENDPOINT, { cache: "no-store" });
    const body = await res.json().catch(() => ({}));
    // 401: the team password hasn't been entered yet; the password page handles that.
    if (res.status === 401) return;
    if (!res.ok) {
      setStatus({ ok: false, message: body.error ?? "Can't reach the shared database." });
      return;
    }
    setStatus({ ok: true });
    latest = { snap: body as Snapshot, startedAt };
    listeners.forEach((l) => l(latest!.snap, startedAt));
  } catch {
    setStatus({ ok: false, message: "Offline: changes will sync when the connection is back." });
  } finally {
    polling = false;
  }
}

function onVisible() {
  if (document.visibilityState === "visible") void poll();
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  if (latest) listener(latest.snap, latest.startedAt);
  if (listeners.size === 1) {
    void poll();
    timer = setInterval(() => document.visibilityState === "visible" && void poll(), POLL_MS);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    }
  };
}

/** Writes are queued per map so their order is kept. */
const queues = new Map<MapName, Promise<void>>();

interface Change {
  set: Record<string, unknown>;
  merge: Record<string, Record<string, unknown>>;
  unset: Record<string, string[]>;
  del: string[];
}

const changedKeys = (c: Change) => [...Object.keys(c.set), ...Object.keys(c.merge), ...Object.keys(c.unset), ...c.del];

function write(map: MapName, change: Change) {
  const now = Date.now();
  const keys = changedKeys(change);
  for (const k of keys) lastWrite.set(`${map}|${k}`, now);
  const send = async () => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(ENDPOINT, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ map, ...change }),
        });
        if (res.ok) {
          // Keep the entries protected until the next poll that starts after the write landed.
          const done = Date.now();
          for (const k of keys) lastWrite.set(`${map}|${k}`, done);
          setStatus({ ok: true });
          return;
        }
        const body = await res.json().catch(() => ({}));
        setStatus({ ok: false, message: body.error ?? "Couldn't save a change." });
        if (res.status < 500) return;
      } catch {
        setStatus({ ok: false, message: "Offline: changes will sync when the connection is back." });
      }
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  };
  const queued = (queues.get(map) ?? Promise.resolve()).then(send);
  queues.set(map, queued);
}

/** Clears all shared data (team "start over"). */
export async function resetSharedData() {
  const res = await fetch(ENDPOINT, { method: "DELETE" });
  if (!res.ok) throw new Error("Reset failed");
  lastWrite.clear();
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

// ---- Hook -------------------------------------------------------------------------------------

export interface SharedMap<S> {
  /** The entries of this map inside the provider's state. */
  get: (state: S) => Record<string, unknown>;
  /** Puts a whole map back into the provider's state. */
  set: (state: S, entries: Record<string, unknown>) => S;
  /** Fills defaults on entries arriving from the server. */
  normalize?: (value: unknown) => unknown;
}

/**
 * Provider state whose maps are shared through the server. `update` works like a state updater,
 * but runs immediately (not inside React's updater) so writes go out exactly once.
 */
export function useSharedState<S>(initial: S, maps: Partial<Record<MapName, SharedMap<S>>>) {
  const [state, setState] = useState(initial);
  const [ready, setReady] = useState(false);
  const ref = useRef(initial);
  /** JSON of each entry as last seen on the server, to skip unchanged ones cheaply. */
  const seen = useRef(new Map<string, string>());
  const mapsRef = useRef(maps);

  useEffect(() => {
    return subscribe((snap, startedAt) => {
      let next = ref.current;
      for (const [name, m] of Object.entries(mapsRef.current) as [MapName, SharedMap<S>][]) {
        const local = m.get(next);
        const server = snap[name] ?? {};
        const merged: Record<string, unknown> = { ...local };
        let changed = false;
        const recent = (k: string) => (lastWrite.get(`${name}|${k}`) ?? 0) >= startedAt;

        for (const [k, value] of Object.entries(server)) {
          if (recent(k)) continue;
          const json = JSON.stringify(value);
          const id = `${name}|${k}`;
          if (seen.current.get(id) === json && k in local) continue;
          seen.current.set(id, json);
          if (k in local && JSON.stringify(local[k]) === json) continue;
          merged[k] = m.normalize ? m.normalize(value) : value;
          changed = true;
        }
        for (const k of Object.keys(local)) {
          if (k in server || recent(k)) continue;
          // Only drop entries the server used to have: someone deleted them (or the data was reset).
          if (seen.current.has(`${name}|${k}`)) {
            seen.current.delete(`${name}|${k}`);
            delete merged[k];
            changed = true;
          }
        }
        if (changed) next = m.set(next, merged);
      }
      if (next !== ref.current) {
        ref.current = next;
        setState(next);
      }
      setReady(true);
    });
  }, []);

  const update = useCallback((fn: (prev: S) => S) => {
    const prev = ref.current;
    const next = fn(prev);
    if (next === prev) return;
    ref.current = next;
    setState(next);
    for (const [name, m] of Object.entries(mapsRef.current) as [MapName, SharedMap<S>][]) {
      const a = m.get(prev);
      const b = m.get(next);
      const change: Change = { set: {}, merge: {}, unset: {}, del: [] };
      for (const [k, v] of Object.entries(b)) {
        const old = a[k];
        if (old === v) continue;
        seen.current.set(`${name}|${k}`, JSON.stringify(v));
        // Send only the fields that changed, so someone else's edits to other fields survive.
        if (isRecord(old) && isRecord(v)) {
          const fields: Record<string, unknown> = {};
          for (const [f, fv] of Object.entries(v)) if (old[f] !== fv) fields[f] = fv;
          const removed = Object.keys(old).filter((f) => !(f in v));
          if (Object.keys(fields).length) change.merge[k] = fields;
          if (removed.length) change.unset[k] = removed;
        } else {
          change.set[k] = v;
        }
      }
      for (const k of Object.keys(a)) if (!(k in b)) change.del.push(k);
      if (changedKeys(change).length) write(name, change);
    }
  }, []);

  return { state, update, ready };
}
