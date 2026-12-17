import { connection, NextResponse } from "next/server";
import type { PostBid } from "@/lib/company";
import type { HiringCandidate } from "@/lib/hiring";
import type { JobPost } from "@/lib/job-posts";
import { isPortalToken, type PortalAction, type PortalView } from "@/lib/portal";
import { patch, readAll, storeProblem } from "@/lib/server/store";

/**
 * The candidate's secure portal. The link's token is the only key: it finds one candidate
 * on one job and nothing else, and only the fields the candidate needs are returned.
 * This route is exempt from the team password (see proxy.ts) so candidates can reach it.
 */

const MAX_BODY = 16 * 1024;
const error = (message: string, status = 400) => NextResponse.json({ error: message }, { status });
const unavailable = () => error(storeProblem ?? "Unavailable", 503);

interface Found {
  key: string;
  bid: PostBid;
  c: HiringCandidate;
  company: string;
  jobTitle: string;
}

async function find(token: string): Promise<Found | undefined> {
  const all = await readAll();
  for (const [key, value] of Object.entries(all.bids)) {
    const bid = value as PostBid;
    const c = bid.candidates?.find((x) => x.portalToken === token);
    if (!c) continue;
    let company = "The company";
    let jobTitle = "the role";
    for (const account of Object.values(all.companies) as { profile?: { name?: string }; posts?: JobPost[] }[]) {
      const post = account.posts?.find((p) => p.id === bid.postId);
      if (post) {
        company = account.profile?.name || company;
        jobTitle = post.title || jobTitle;
      }
    }
    return { key, bid, c, company, jobTitle };
  }
  return undefined;
}

function view({ c, company, jobTitle }: Found): PortalView {
  return {
    company,
    jobTitle,
    candidate: c.candidate.name,
    interviews: c.interviews.map((i) => ({
      stage: i.stage,
      format: i.format,
      at: i.at,
      timeZone: i.timeZone,
      platform: i.platform,
      link: i.link,
      address: i.address,
      notes: i.notes,
      acceptedAt: i.acceptedAt,
      startedAt: i.startedAt,
      doneAt: i.doneAt,
      rescheduleRequest: i.rescheduleRequest,
    })),
    checks: c.checks && { items: c.checks.items },
    offer: c.offer && { html: c.offer.html, fileName: c.offer.fileName, sentAt: c.offer.sentAt, acceptedAt: c.offer.acceptedAt },
    contract: c.contract && {
      html: c.contract.html,
      fileName: c.contract.fileName,
      sentAt: c.contract.sentAt,
      companySigned: c.contract.companySigned,
      candidateSigned: c.contract.candidateSigned,
    },
    messages: c.messages ?? [],
    status: c.hiredAt ? "hired" : c.rejected ? "closed" : "open",
  };
}

export async function GET(request: Request) {
  await connection();
  if (storeProblem) return unavailable();
  const token = new URL(request.url).searchParams.get("token");
  if (!isPortalToken(token)) return error("This link isn’t valid.", 404);
  const found = await find(token);
  if (!found) return error("This link isn’t valid or has expired.", 404);
  return NextResponse.json(view(found), { headers: { "Cache-Control": "no-store" } });
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Applies one candidate action; returns an error message or the updated candidate. */
function apply(c: HiringCandidate, body: PortalAction, now: string): string | HiringCandidate {
  const last = c.interviews.at(-1);
  switch (body.action) {
    case "message": {
      const t = text(body.text, 1000);
      if (!t) return "Write a message first.";
      return { ...c, messages: [...(c.messages ?? []), { from: "candidate", text: t, at: now }] };
    }
    case "acceptInterview":
      if (!last || last.startedAt || last.doneAt) return "There’s no interview to accept.";
      return {
        ...c,
        interviews: c.interviews.map((i) => (i === last ? { ...i, acceptedAt: i.acceptedAt ?? now, rescheduleRequest: undefined } : i)),
      };
    case "requestReschedule": {
      if (!last || last.startedAt || last.doneAt) return "There’s no interview to move.";
      const proposed = Date.parse(body.proposedAt);
      if (Number.isNaN(proposed) || proposed <= Date.now()) return "Choose a time in the future.";
      const previous = c.interviews.at(-2);
      if (previous && proposed <= Date.parse(previous.at)) return "Choose a time after your previous interview.";
      const request = { proposedAt: new Date(proposed).toISOString(), note: text(body.note, 300) || undefined, at: now };
      return {
        ...c,
        interviews: c.interviews.map((i) => (i === last ? { ...i, acceptedAt: undefined, rescheduleRequest: request } : i)),
      };
    }
    case "uploadCheck": {
      const label = text(body.label, 120);
      const fileName = text(body.fileName, 160);
      if (!c.checks?.items.some((i) => i.label === label)) return "That document wasn’t requested.";
      if (!/\.(pdf|jpe?g|png|heic|docx?)$/i.test(fileName)) return "Choose a PDF, Word document or photo.";
      return {
        ...c,
        checks: {
          ...c.checks,
          receivedAt: now,
          items: c.checks.items.map((i) => (i.label === label ? { ...i, fileName } : i)),
        },
      };
    }
    case "acceptOffer":
      if (!c.offer) return "There’s no offer yet.";
      return { ...c, offer: { ...c.offer, acceptedAt: c.offer.acceptedAt ?? now } };
    case "signContract": {
      const name = text(body.name, 80);
      const fileName = text(body.fileName, 160) || undefined;
      if (!c.contract?.companySigned) return "There’s no contract to sign yet.";
      if (c.contract.candidateSigned) return "You’ve already signed it.";
      if (name.length < 2) return "Type your full name to sign.";
      if (fileName && !/\.(pdf|docx?)$/i.test(fileName)) return "Upload a PDF or Word document.";
      return { ...c, contract: { ...c.contract, candidateSigned: { name, at: now, fileName } } };
    }
    default:
      return "Unknown action.";
  }
}

export async function POST(request: Request) {
  if (storeProblem) return unavailable();
  const raw = await request.text();
  if (raw.length > MAX_BODY) return error("Too large", 413);
  let body: PortalAction & { token?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return error("Invalid request");
  }
  if (!isPortalToken(body.token)) return error("This link isn’t valid.", 404);
  const found = await find(body.token);
  if (!found) return error("This link isn’t valid or has expired.", 404);
  if (found.c.hiredAt || found.c.rejected) {
    if (body.action !== "message") return error("This application is closed.", 409);
  }
  const next = apply(found.c, body, new Date().toISOString());
  if (typeof next === "string") return error(next);
  const candidates = found.bid.candidates.map((x) => (x.portalToken === body.token ? next : x));
  await patch("bids", { merge: { [found.key]: { candidates } } });
  return NextResponse.json(view({ ...found, c: next }));
}
