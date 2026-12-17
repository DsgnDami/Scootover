/**
 * Recruiter's candidate pool and the hiring pipeline, matching the Figma
 * "Contracts / Release Candidates" frames.
 * TODO: replace with the candidates API once a backend exists.
 */

export interface Candidate {
  id: string;
  name: string;
  title: string;
  experience: string;
  location: string;
  email: string;
  phone: string;
  /** Photo URL; recruiter-added candidates may not have one yet. */
  photo?: string;
  available: boolean;
  /** Uploaded résumé (name only; files aren't stored until a backend exists). */
  resumeName?: string;
}

export const CANDIDATES: Candidate[] = [
  {
    id: "brandon-clark",
    name: "Brandon Clark",
    title: "Full Stack Developer",
    experience: "7 years Exp.",
    location: "Dublin, Ireland",
    email: "bc@email.com",
    phone: "+353 896574589",
    photo: "/candidates/brandon-clark.png",
    available: true,
  },
  {
    id: "emily-bennett",
    name: "Emily Bennett",
    title: "Full Stack Developer",
    experience: "6 years Exp.",
    location: "Dublin, Ireland",
    email: "eb@email.com",
    phone: "+353 896574589",
    photo: "/candidates/emily-bennett.png",
    available: true,
  },
  {
    id: "sophia-carter",
    name: "Sophia Carter",
    title: "Snr. Full Stack Developer",
    experience: "11 years Exp.",
    location: "Dublin, Ireland",
    email: "sc@email.com",
    phone: "+353 896574589",
    photo: "/candidates/sophia-carter.png",
    available: true,
  },
  {
    id: "jason-dunn",
    name: "Jason Dunn",
    title: "Product Designer",
    experience: "4 years Exp.",
    location: "Dublin, Ireland",
    email: "jd@email.com",
    phone: "+353 896574589",
    photo: "/candidates/jason-dunn.png",
    available: true,
  },
  {
    id: "sheila-barnes",
    name: "Sheila Barnes",
    title: "Product Designer",
    experience: "5 years Exp.",
    location: "Dublin, Ireland",
    email: "sb@email.com",
    phone: "+353 896574589",
    // Figma reuses this photo for Sheila; swap once real photos exist.
    photo: "/candidates/emily-bennett.png",
    available: true,
  },
  {
    id: "cris-jonathan",
    name: "Cris Jonathan",
    title: "Snr. Product Designer",
    experience: "7 years Exp.",
    location: "Dublin, Ireland",
    email: "cj@email.com",
    phone: "+353 896574589",
    // Figma reuses this photo for Cris; swap once real photos exist.
    photo: "/candidates/sophia-carter.png",
    available: true,
  },
];

export const findCandidate = (id: string) => CANDIDATES.find((c) => c.id === id);

/** A company may consider at most this many candidates per contract. */
export const MAX_RELEASED = 3;

/** Pipeline stages, left to right on the progress track. */
export const STAGES = [
  "Released",
  "Interview requested",
  "Interviewing",
  "Conditional-offer",
  "Offer Accepted",
  "Placed",
] as const;

export type StageIndex = 0 | 1 | 2 | 3 | 4 | 5;

/** Where a released candidate is in the company's hiring process. */
export interface CandidateProgress {
  candidateId: string;
  stage: StageIndex;
  /** Interviewing has sub-steps: 1 = "Interview Stage 1", 2 = "Final Interview". */
  interviewRound?: 1 | 2;
  rejected?: boolean;
  feedback?: string;
  interviewDate?: string;
  /** Time zone the current interview was booked in. */
  interviewTimeZone?: string;
  /** Which round the current interview is, when and whether it's confirmed. */
  interviewLabel?: string;
  /** ISO date each stage was reached, by stage index. */
  dates: Partial<Record<StageIndex, string>>;
}

export type CandidateStatus = "Interviewing" | "Placed" | "Available";

/** Where a candidate stands across all contracts they were released to. */
export function candidateStatus(id: string, released: CandidateProgress[]): CandidateStatus {
  const mine = released.filter((p) => p.candidateId === id && !p.rejected);
  if (mine.some((p) => p.stage === 5)) return "Placed";
  if (mine.length > 0) return "Interviewing";
  return "Available";
}
