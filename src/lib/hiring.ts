/**
 * A company's hiring process for candidates a recruiter has submitted. The records
 * live on the shared bid, so both sides follow the same progress.
 * TODO: replace with the API once a backend exists.
 */

import type { Candidate, CandidateProgress, StageIndex } from "./candidates";

export type InterviewStage = "screening" | "technical" | "final";
export type InterviewFormat = "Video Call" | "In person" | "Phone";
export type VideoPlatform = "zoom" | "meet";

export const FORMATS: readonly InterviewFormat[] = ["Video Call", "In person", "Phone"];
export const PLATFORM_NAME: Record<VideoPlatform, string> = { zoom: "Zoom", meet: "Google Meet" };
export const INTERVIEW_STAGE_NAME: Record<InterviewStage, string> = {
  screening: "Screening call",
  technical: "Technical round",
  final: "Final interview",
};

/** What the company fills in to book or move an interview. */
export interface InterviewDetails {
  format: InterviewFormat;
  /** When it starts, as an ISO instant. */
  at: string;
  /** Time zone it was booked in. */
  timeZone: string;
  email: string;
  platform?: VideoPlatform;
  link?: string;
  /** Where an in-person interview happens. */
  address?: string;
  /** Marketplace tool used for an extra technical round (see lib/assessments). */
  assessment?: string;
  interviewers?: Interviewer[];
  notes?: string;
}

/** Someone on the company's side who sits in on an interview and gets the invite. */
export interface Interviewer {
  name: string;
  /** Where the invite goes. The default "Hiring Manager" placeholder has none. */
  email?: string;
}

/** Interviewers as saved; early bookings stored names only. */
export const toInterviewers = (list: readonly (Interviewer | string)[] | undefined): Interviewer[] =>
  (list ?? []).map((i) => (typeof i === "string" ? { name: i } : i));

export interface Interview extends InterviewDetails {
  stage: InterviewStage;
  requestedAt: string;
  acceptedAt?: string;
  startedAt?: string;
  doneAt?: string;
  /** Set each time the company moves it, so both sides hear about the new time. */
  rescheduledAt?: string;
  /** The candidate asked for another time through their portal. */
  rescheduleRequest?: { proposedAt: string; note?: string; at: string };
}

/** Typed-name signature with the moment it was made. */
export interface NameSignature {
  name: string;
  at: string;
}

/** A message in the candidate portal thread. */
export interface PortalMessage {
  from: "company" | "candidate";
  text: string;
  at: string;
}

/** One thing the candidate has to send during pre-hire checks. */
export interface CheckItem {
  label: string;
  /** File name, once received. */
  fileName?: string;
}

/** An offer letter or employment contract sent to the candidate. */
export interface Letter {
  sentAt: string;
  /** Text written in the editor. */
  html?: string;
  /** Name of an uploaded file. Files aren't stored until a backend exists. */
  fileName?: string;
  recruiterNotified?: boolean;
  /** The company's signature: employment contracts must be signed before they're sent. */
  companySigned?: NameSignature;
  /** The candidate's signed copy, returned through their portal. */
  candidateSigned?: NameSignature & { fileName?: string };
}

/** A submitted candidate and where the company is with them. */
export interface HiringCandidate {
  /** The candidate's details when they were submitted. */
  candidate: Candidate;
  submittedAt: string;
  /** Oldest first; the last one is current. */
  interviews: Interview[];
  /** The company is holding this candidate while it compares others. */
  kept?: boolean;
  rejected?: { at: string; message: string };
  checks?: { requestedAt: string; items: CheckItem[]; /** When the latest document came in. */ receivedAt?: string };
  offer?: Letter & { acceptedAt?: string };
  contract?: Letter;
  hiredAt?: string;
  /** Secret part of the candidate's portal link (/portal/<token>). */
  portalToken?: string;
  /** Back-and-forth with the candidate through their portal. */
  messages?: PortalMessage[];
}

/** Hard to guess: the portal link is the only key to the candidate's documents. */
export const newPortalToken = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().replace(/-/g, "")
    : Array.from({ length: 4 }, () => Math.random().toString(36).slice(2)).join("");

/** Default number of interview rounds: a screening call and a final interview. */
export const DEFAULT_ROUNDS = 2;
export const MAX_ROUNDS = 5;

/** The fee released from escrow when a candidate is hired. */
export interface EscrowRelease {
  reference: string;
  paidAt: string;
  candidateId: string;
}

/**
 * Reference for an escrow release. Call it outside state updaters: React can run
 * those twice, which would save a different reference from the one on screen.
 */
export const newReference = () => Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, "0");

export const currentInterview = (c: HiringCandidate) => c.interviews.at(-1);

/** Rounds planned for a job: what the company chose, or more if it has already run more. */
export const plannedRounds = (c: HiringCandidate, chosen?: number) => Math.max(chosen ?? DEFAULT_ROUNDS, c.interviews.length);

/** The last planned round (or a final interview) is done, so it's time to decide whether to hire. */
export function allRoundsDone(c: HiringCandidate, chosen?: number) {
  const last = currentInterview(c);
  return !!last?.doneAt && (last.stage === "final" || c.interviews.length >= plannedRounds(c, chosen));
}

/** A made-up Google Meet link for Scooty's drafts, until calendars are connected. */
export function scootyMeetLink() {
  const letters = (n: number) => Array.from({ length: n }, () => String.fromCharCode(97 + Math.floor(Math.random() * 26))).join("");
  return `https://meet.google.com/${letters(3)}-${letters(4)}-${letters(3)}`;
}

export const checksComplete = (c: HiringCandidate) => !!c.checks && c.checks.items.every((i) => i.fileName);

/** Still being considered: not turned down and not hired. */
export const isOpen = (c: HiringCandidate) => !c.rejected && !c.hiredAt;

export const firstName = (name: string) => name.split(" ")[0];

/** Stages on the company's Candidates Progress page. */
export const COMPANY_STAGES = [
  "Interview Requested",
  "Interview Accepted",
  "Interviewing",
  "Offer Sent",
  "Offer Accepted",
  "Hired",
] as const;

/** When each company stage was reached, in COMPANY_STAGES order. */
export function companyStageDates(c: HiringCandidate): (string | undefined)[] {
  const [first] = c.interviews;
  const now = currentInterview(c);
  return [now?.requestedAt, now?.acceptedAt, first?.startedAt, c.offer?.sentAt, c.offer?.acceptedAt, c.hiredAt];
}

/** Index of the furthest company stage reached, or -1 before any interview is requested. */
export const companyStage = (c: HiringCandidate) => companyStageDates(c).findLastIndex(Boolean);

/** The same progress in the shape the recruiter's pipeline shows. */
export function toCandidateProgress(c: HiringCandidate, rounds = DEFAULT_ROUNDS): CandidateProgress {
  const [first] = c.interviews;
  // Dates and labels follow the latest interview, so reschedules and later rounds show up.
  const now = currentInterview(c);
  // The recruiter has no "accepted" step: an interview stays "requested" until it starts.
  const reached = [c.submittedAt, first?.requestedAt, first?.startedAt, c.offer?.sentAt, c.offer?.acceptedAt, c.hiredAt];
  const dates = Object.fromEntries(reached.flatMap((date, i) => (date ? [[i, date]] : [])));
  const round = c.interviews.length;
  const total = Math.max(rounds, round);
  const name = now ? `${INTERVIEW_STAGE_NAME[now.stage]} ${round}/${total}` : undefined;
  return {
    candidateId: c.candidate.id,
    stage: reached.findLastIndex(Boolean) as StageIndex,
    interviewRound: now?.stage === "final" ? 2 : 1,
    interviewDate: now?.at,
    interviewTimeZone: now?.timeZone,
    interviewLabel: !now
      ? undefined
      : now.doneAt
        ? `${name} done`
        : now.startedAt
          ? `${name} in progress`
          : `${name} · ${interviewWhen(now.at, now.timeZone)}${
              now.rescheduleRequest ? " · moving" : now.acceptedAt ? " · confirmed" : " · awaiting reply"
            }`,
    rejected: !!c.rejected,
    feedback: c.rejected?.message,
    dates,
  };
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export const isSameDay = (a: Date, b: Date) => startOfDay(a) === startOfDay(b);

/** A confirmed interview can be started from the start of its day. */
export const canStart = (i: Interview) =>
  !!i.acceptedAt && !i.startedAt && startOfDay(new Date(i.at)) <= startOfDay(new Date());

/*
 * Dates and times read the same everywhere: day before month, 24-hour clock.
 */

/** "14:00" */
export const clockTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** "1 Aug 2025" */
export const monthDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "numeric" });

const validZone = (timeZone?: string) => {
  if (!timeZone) return undefined;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone });
    return timeZone;
  } catch {
    return undefined;
  }
};

/**
 * "Mon 14 Dec 2026, 10:00 GMT": an interview time as booked, in the time zone it was
 * booked in, so the company, recruiter and candidate all see the same thing.
 */
export function interviewWhen(iso: string, timeZone?: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Date to be confirmed";
  const zone = validZone(timeZone);
  const date = d
    .toLocaleDateString("en-GB", { timeZone: zone, weekday: "short", day: "numeric", month: "short", year: "numeric" })
    .replace(",", "");
  const time = d.toLocaleTimeString("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" });
  const name = new Intl.DateTimeFormat("en-GB", { timeZone: zone, timeZoneName: "short" })
    .formatToParts(d)
    .find((p) => p.type === "timeZoneName")?.value;
  return `${date}, ${time}${name ? ` ${name}` : ""}`;
}

/** "Thu 8 Oct" */
export const weekdayDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");

/** "10:00" */
export const time24 = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function timeZones() {
  const all = Intl.supportedValuesOf("timeZone");
  const local = localTimeZone();
  return all.includes(local) ? all : [local, ...all];
}

const wallClock = (instant: number, timeZone: string) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
};

/** An instant as a datetime-local value in a time zone. */
export const toLocalInput = (iso: string, timeZone: string) => wallClock(Date.parse(iso), timeZone);

/**
 * Turns a datetime-local value in a time zone into an ISO instant. Undefined if it isn't a
 * real time there, for example when the clocks skip it.
 */
export function fromLocalInput(value: string, timeZone: string) {
  const wanted = Date.parse(`${value}:00Z`);
  if (Number.isNaN(wanted)) return undefined;
  let instant = wanted;
  // Twice, because the first guess can fall on the other side of a clock change.
  for (let n = 0; n < 2; n++) instant += wanted - Date.parse(`${wallClock(instant, timeZone)}:00Z`);
  return wallClock(instant, timeZone) === value ? new Date(instant).toISOString() : undefined;
}

/** Which supported video platform a meeting link belongs to. */
export function linkPlatform(link: string): VideoPlatform | undefined {
  try {
    const { protocol, hostname } = new URL(link.trim());
    if (protocol !== "https:") return undefined;
    if (hostname === "meet.google.com") return "meet";
    return /(^|\.)zoom\.(us|com)$/.test(hostname) ? "zoom" : undefined;
  } catch {
    return undefined;
  }
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Three one-hour slots on the next two working days. Placeholders until calendars are connected. */
export function suggestedSlots() {
  const days: Date[] = [];
  const day = new Date();
  while (days.length < 2) {
    day.setDate(day.getDate() + 1);
    if (day.getDay() % 6 !== 0) days.push(new Date(day));
  }
  const at = (d: Date, hours: number, minutes: number) => {
    const slot = new Date(d);
    slot.setHours(hours, minutes, 0, 0);
    return slot.toISOString();
  };
  return [at(days[0], 10, 0), at(days[0], 14, 30), at(days[1], 11, 0)];
}

/** Starting point for the message when a candidate is turned down. Template text until Scooty can write it. */
export const rejectionDraft = (candidate: string, jobTitle: string, interviewed: boolean) =>
  `Hi ${firstName(candidate)},\n\nThank you for ${
    interviewed ? "taking the time to speak with us" : "your interest"
  } about the ${jobTitle} role. We won’t be taking your application further this time, but we appreciate the effort you put in and wish you the best with your search.`;
