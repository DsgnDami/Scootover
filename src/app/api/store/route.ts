import { connection, NextResponse } from "next/server";
import { MAPS, type MapName, patch, readAll, resetAll, storeProblem } from "@/lib/server/store";

/** Largest single write we accept (images in letters and logos are already scaled down). */
const MAX_BODY = 4 * 1024 * 1024;

const unavailable = () => NextResponse.json({ error: storeProblem }, { status: 503 });

/** Everything shared between companies and recruiters in the prototype. */
export async function GET() {
  await connection();
  if (storeProblem) return unavailable();
  return NextResponse.json(await readAll(), { headers: { "Cache-Control": "no-store" } });
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((k) => typeof k === "string");

/** Changes entries in one map: `{ map, set, merge, unset, del }` (see Patch in lib/server/store). */
export async function PATCH(request: Request) {
  if (storeProblem) return unavailable();
  const text = await request.text();
  if (text.length > MAX_BODY) return NextResponse.json({ error: "Too large" }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { map, set = {}, merge = {}, unset = {}, del = [] } = body;
  const valid =
    MAPS.includes(map as MapName) &&
    isObject(set) &&
    isObject(merge) &&
    Object.values(merge).every(isObject) &&
    isObject(unset) &&
    Object.values(unset).every(isStringArray) &&
    isStringArray(del);
  if (!valid) return NextResponse.json({ error: "Bad patch" }, { status: 400 });

  await patch(map as MapName, {
    set,
    merge: merge as Record<string, Record<string, unknown>>,
    unset: unset as Record<string, string[]>,
    del,
  });
  return NextResponse.json({ ok: true });
}

/** Wipes all prototype data so the team can start a fresh run. */
export async function DELETE() {
  if (storeProblem) return unavailable();
  await resetAll();
  return NextResponse.json({ ok: true });
}
