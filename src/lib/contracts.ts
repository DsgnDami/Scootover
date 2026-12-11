import type { JobListing } from "./jobs";

/** How the recruiter signed: typed name, drawn or uploaded image. */
export type Signature =
  | { kind: "typed"; name: string }
  | { kind: "image"; dataUrl: string; source: "draw" | "upload" };

/** dd/mm/yy, as used across the contracts screens. */
export const shortDate = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`;
};

/** dd/mm/yyyy */
export const longDate = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

/** "13th, Oct. 2024" */
export const ordinalDate = (iso: string) => {
  const d = new Date(iso);
  const day = d.getDate();
  const suffix =
    day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";
  const month = d.toLocaleString("en-GB", { month: "short" });
  return `${day}${suffix}, ${month}. ${d.getFullYear()}`;
};

/** Parses dd/mm/yyyy; returns an ISO string or undefined. */
export function parseDayMonthYear(value: string) {
  const m = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return undefined;
  const [, d, mo, y] = m.map(Number);
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return undefined;
  return date.toISOString();
}

export const daysSince = (iso: string) =>
  Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));

/** Clauses of the Scootover recruitment services agreement (Figma "A4 - 1"). */
export function agreementClauses(job: JobListing, recruiter: string, amount: number) {
  const c = job.company.name;
  const fee = `${job.currency}${amount.toLocaleString("en-IE")}`;
  const law = job.company.country || "Ireland";
  return {
    intro: `This Agreement is entered into between ${c} ("Company"), ${recruiter} ("Recruiter"), and Scootover ("Platform").`,
    clauses: [
      `1. Services: Recruiter agrees to provide candidate recruitment services for the position of ${job.title} as posted on the Platform.`,
      "2. Candidate Presentation: Recruiter will present up to three candidates for the Company's consideration.",
      "3. Non-Circumvention: Company agrees not to circumvent or attempt to circumvent Recruiter by directly contacting, negotiating with, or hiring any candidate presented by Recruiter without Recruiter's involvement for a period of 12 months from the date of this agreement.",
      `4. Fees: Company agrees to pay Recruiter the agreed-upon fee of ${fee} if any presented candidate is hired, whether through direct contact or otherwise.`,
      "5. Penalty: If Company breaches the non-circumvention clause, Company agrees to pay Recruiter twice the agreed-upon fee as liquidated damages.",
      "6. Confidentiality: All parties agree to maintain the confidentiality of candidate information and the terms of this agreement.",
      "7. Dispute Resolution: Any disputes arising from this agreement shall be resolved through arbitration.",
      `8. Governing Law: This agreement is governed by the laws of ${law}.`,
    ],
  };
}
