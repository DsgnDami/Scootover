"use client";

import { findTool } from "@/lib/assessments";
import { useMemo } from "react";
import { type PostBid, type Signed, useCompany } from "./company";
import { INTERVIEW_STAGE_NAME, interviewWhen } from "./hiring";
import { recruiterKey, recruiterName, useOnboarding } from "./onboarding";

/** Something the other side did, shown under the bell. */
export interface Notification {
  /** Stable id, so the same event is never announced twice. */
  id: string;
  /** When it happened, as an ISO instant. */
  at: string;
  title: string;
  body: string;
  href: string;
}

export type NotificationSide = "recruiter" | "company";

/** When a signature was made; older records only have the date typed with it. */
function signedAt(s: Signed | undefined) {
  if (!s) return undefined;
  if (s.recordedAt) return s.recordedAt;
  const day = new Date(s.signedAt);
  return Number.isNaN(day.getTime()) ? undefined : day.toISOString();
}

const money = (currency: string, amount: number) => `${currency}${amount.toLocaleString("en-IE")}`;
/** What the company has done on this recruiter's bids. */
function forRecruiter(bid: PostBid, title: string, company: string, currency: string): Notification[] {
  const id = (what: string) => `${bid.postId}:${what}`;
  const href = `/contracts/${bid.postId}`;
  const out: Notification[] = [];
  const add = (what: string, at: string | undefined, t: string, body: string, to = href) =>
    at && out.push({ id: id(what), at, title: t, body, href: to });

  add("accepted", bid.status === "accepted" ? bid.acceptedAt : undefined, "Your bid was accepted",
    `${company} accepted your ${money(currency, bid.amount)} bid for ${title}. Sign the agreement to get started.`);
  add("rejected", bid.status === "rejected" ? bid.rejectedAt : undefined, "Your bid wasn’t selected",
    `${company} chose another recruiter for ${title}.`, "/bids");
  add("company-signed", signedAt(bid.companySigned), `${company} signed the agreement`, `The agreement for ${title} is signed on their side.`);
  add("paid", bid.payment?.paidAt, "Fee is now in escrow",
    `${company} paid ${money(currency, bid.amount)} into escrow for ${title}. You can now submit up to 3 candidates.`);

  for (const c of bid.candidates) {
    const name = c.candidate.name;
    const cid = c.candidate.id;
    const rounds = Math.max(bid.interviewRounds ?? 0, c.interviews.length);
    c.interviews.forEach((iv, i) => {
      const what = `${INTERVIEW_STAGE_NAME[iv.stage]}${rounds > 1 ? ` (round ${i + 1} of ${rounds})` : ""}${findTool(iv.assessment) ? ` on ${findTool(iv.assessment)?.name}` : ""}`;
      const where = iv.format === "In person" && iv.address ? `in person at ${iv.address}` : iv.format;
      add(`${cid}:iv${i}`, iv.requestedAt, `${company} wants to interview ${name}`,
        `${what} requested for ${interviewWhen(iv.at, iv.timeZone)} (${where}) for ${title}.`);
      // Each move gets its own id, so a reschedule is announced even after the first request was seen.
      if (iv.rescheduledAt) {
        add(`${cid}:iv${i}:moved:${iv.rescheduledAt}`, iv.rescheduledAt, `${name}’s interview was moved`,
          `${what} for ${title} is now ${interviewWhen(iv.at, iv.timeZone)}.`);
      }
      if (iv.rescheduleRequest) {
        add(`${cid}:iv${i}:ask:${iv.rescheduleRequest.at}`, iv.rescheduleRequest.at, `${name} asked for another time`,
          `${name} suggested ${interviewWhen(iv.rescheduleRequest.proposedAt, iv.timeZone)} for the ${INTERVIEW_STAGE_NAME[iv.stage].toLowerCase()}. ${company} will confirm.`);
      }
      add(`${cid}:iv${i}:accepted`, iv.acceptedAt, `${name} confirmed the interview`,
        `${what} on ${interviewWhen(iv.at, iv.timeZone)}.`);
      add(`${cid}:iv${i}:done`, iv.doneAt, `${name} finished the ${INTERVIEW_STAGE_NAME[iv.stage].toLowerCase()}`,
        `${company} completed the interview for ${title}.`);
    });
    add(`${cid}:checks`, c.checks?.requestedAt, `Pre-offer checks started for ${name}`,
      `${company} asked ${name} for documents before making an offer.`);
    add(`${cid}:offer`, c.offer?.sentAt, `Offer sent to ${name}`, `${company} sent a pre-conditional offer for ${title}.`);
    add(`${cid}:offer-accepted`, c.offer?.acceptedAt, `${name} accepted the offer`, `${title} at ${company}.`);
    add(`${cid}:contract`, c.contract?.sentAt, `Employment contract sent to ${name}`, `${company} signed and sent the contract for ${title}.`);
    add(`${cid}:contract-signed`, c.contract?.candidateSigned?.at, `${name} signed the employment contract`,
      `The signed copy is back with ${company}.`);
    add(`${cid}:rejected`, c.rejected?.at, `${company} isn’t moving forward with ${name}`, `For ${title}.`);
    add(`${cid}:hired`, c.hiredAt, `${name} was hired`, `${company} hired ${name} as ${title}.`);
  }
  add("released", bid.release?.paidAt, "Your fee has been released",
    `${money(currency, bid.amount)} for placing a candidate in ${title} is on its way to your earnings.`, "/account/wallet");
  add("rated", bid.rating?.at, `${company} rated you ${bid.rating?.stars ?? 0} star${bid.rating?.stars === 1 ? "" : "s"}`,
    bid.rating?.comment ? `“${bid.rating.comment}”` : `For placing a candidate in ${title}. See your rewards.`, "/rewards");
  return out;
}

/** What a recruiter has done on one of this company's posts. */
function forCompany(bid: PostBid, title: string, recruiter: string, currency: string): Notification[] {
  const id = (what: string) => `${bid.postId}|${bid.recruiter}:${what}`;
  const out: Notification[] = [];
  const add = (what: string, at: string | undefined, t: string, body: string, href: string) =>
    at && out.push({ id: id(what), at, title: t, body, href });

  add("bid", bid.placedAt, `New bid on ${title}`, `${recruiter} bid ${money(currency, bid.amount)}.`,
    `/company/jobs/${bid.postId}/bids`);
  add("recruiter-signed", signedAt(bid.recruiterSigned), `${recruiter} signed the agreement`,
    bid.companySigned ? `For ${title}.` : `Add your signature to the ${title} agreement.`, `/company/jobs/${bid.postId}/contract`);
  const submitted = bid.candidates.map((c) => c.submittedAt).sort()[0];
  const n = bid.candidates.length;
  add("candidates", submitted, `${n} new candidate${n === 1 ? "" : "s"} submitted`,
    `${recruiter} submitted ${n === 1 ? "a candidate" : `${n} candidates`} for ${title}.`, `/company/contracts/${bid.postId}`);
  for (const c of bid.candidates) {
    const name = c.candidate.name;
    const cid = c.candidate.id;
    // Same link as interviewsHref in use-hiring (not imported: that module pulls in the app shell).
    const href = `/company/interviews?job=${encodeURIComponent(bid.postId)}&candidate=${encodeURIComponent(cid)}`;
    c.interviews.forEach((iv, i) => {
      add(`${cid}:iv${i}:accepted`, iv.acceptedAt, `${name} accepted the interview`, `${interviewWhen(iv.at, iv.timeZone)}, for ${title}.`, href);
      if (iv.rescheduleRequest) {
        add(`${cid}:iv${i}:ask:${iv.rescheduleRequest.at}`, iv.rescheduleRequest.at, `${name} asked to reschedule`,
          `They suggested ${interviewWhen(iv.rescheduleRequest.proposedAt, iv.timeZone)}.`, href);
      }
    });
    const lastFile = c.checks?.items.some((x) => x.fileName) ? c.checks.items.filter((x) => x.fileName).length : 0;
    if (lastFile) add(`${cid}:docs:${lastFile}`, c.checks?.receivedAt, `${name} sent documents`, `${lastFile} of ${c.checks?.items.length} received for ${title}.`, href);
    add(`${cid}:offer-accepted`, c.offer?.acceptedAt, `${name} accepted your offer`, `For ${title}.`, href);
    add(`${cid}:contract-signed`, c.contract?.candidateSigned?.at, `${name} returned the signed contract`, `You can now mark them as hired.`, href);
    const last = c.messages?.filter((m) => m.from === "candidate").at(-1);
    if (last) add(`${cid}:msg:${last.at}`, last.at, `Message from ${name}`, last.text.slice(0, 120), href);
  }
  return out;
}

/** Newest first: what the other side has done that this account should know about. */
export function useNotifications(side: NotificationSide): Notification[] {
  const { accounts, bids, state: company } = useCompany();
  const { state: user, recruiters } = useOnboarding();
  const me = recruiterKey(user);

  return useMemo(() => {
    const posts = new Map(
      accounts.flatMap((a) => a.posts.map((p) => [p.id, { post: p, company: a.profile.name || "The company" }] as const)),
    );
    const items =
      side === "recruiter"
        ? bids
            .filter((b) => b.recruiter === me)
            .flatMap((b) => {
              const found = posts.get(b.postId);
              return found ? forRecruiter(b, found.post.title, found.company, found.post.currency) : [];
            })
        : bids
            .filter((b) => company.posts.some((p) => p.id === b.postId))
            .flatMap((b) => {
              const post = company.posts.find((p) => p.id === b.postId)!;
              return forCompany(b, post.title, recruiterName(recruiters[b.recruiter]), post.currency);
            });
    return items.sort((a, b) => b.at.localeCompare(a.at));
  }, [accounts, bids, company.posts, me, recruiters, side]);
}
