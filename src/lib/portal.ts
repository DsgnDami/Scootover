/**
 * The candidate portal: what a candidate sees through their private link, and what they can do.
 * Shared by the /api/portal route and the /portal page.
 */
import type { CheckItem, Interview, Letter, PortalMessage } from "./hiring";

export interface PortalView {
  company: string;
  jobTitle: string;
  candidate: string;
  interviews: Pick<
    Interview,
    "stage" | "format" | "at" | "timeZone" | "platform" | "link" | "address" | "notes" | "acceptedAt" | "startedAt" | "doneAt" | "rescheduleRequest"
  >[];
  checks?: { items: CheckItem[] };
  offer?: Pick<Letter, "html" | "fileName" | "sentAt"> & { acceptedAt?: string };
  contract?: Pick<Letter, "html" | "fileName" | "sentAt" | "companySigned" | "candidateSigned">;
  messages: PortalMessage[];
  status: "open" | "hired" | "closed";
}

export type PortalAction =
  | { action: "acceptInterview" }
  | { action: "requestReschedule"; proposedAt: string; note?: string }
  | { action: "uploadCheck"; label: string; fileName: string }
  | { action: "acceptOffer" }
  | { action: "signContract"; name: string; fileName?: string }
  | { action: "message"; text: string };

/** Tokens are long random strings; anything else is refused before touching the store. */
export const isPortalToken = (t: unknown): t is string => typeof t === "string" && /^[a-z0-9]{20,64}$/i.test(t);
