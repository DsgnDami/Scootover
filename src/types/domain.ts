/**
 * ScootOver core domain model.
 *
 * Flow: Company posts Job -> Recruiters place Bids -> Company awards a Bid
 *       -> Recruiter submits Candidates -> Company interviews -> Hire.
 *
 * Provisional: field names and states will be refined against the Figma designs.
 */

export type ID = string;
export type ISODate = string;

export type UserRole = "recruiter" | "company";

export interface User {
  id: ID;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: ISODate;
}

/** A freelance recruiter's public profile. */
export interface RecruiterProfile {
  userId: ID;
  headline?: string;
  bio?: string;
  specialisms: string[]; // e.g. "Engineering", "Sales"
  location?: string;
  rating?: number; // 0–5, from companies after engagements
  placementsCount: number;
}

export interface Company {
  id: ID;
  ownerUserId: ID;
  name: string;
  logoUrl?: string;
  industry?: string;
  size?: string;
  website?: string;
  location?: string;
}

export type EmploymentType = "full_time" | "part_time" | "contract" | "internship";
export type WorkMode = "onsite" | "remote" | "hybrid";

export type JobStatus =
  | "draft"
  | "open" // accepting bids
  | "recruiter_selected" // bid awarded; recruiter sourcing candidates
  | "interviewing"
  | "filled"
  | "closed";

export interface Job {
  id: ID;
  companyId: ID;
  title: string;
  description: string;
  location?: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  openings: number;
  skills: string[];
  bidDeadline?: ISODate;
  status: JobStatus;
  awardedBidId?: ID;
  createdAt: ISODate;
}

export type BidStatus = "pending" | "shortlisted" | "accepted" | "rejected" | "withdrawn";

/** A recruiter's proposal to fill a job. */
export interface Bid {
  id: ID;
  jobId: ID;
  recruiterId: ID;
  /** Fee the recruiter asks for, as a flat amount or a % of salary. */
  feeType: "flat" | "percentage";
  feeAmount: number;
  estimatedDays?: number; // time to deliver a shortlist
  proposal: string;
  status: BidStatus;
  createdAt: ISODate;
}

export interface Candidate {
  id: ID;
  recruiterId: ID;
  fullName: string;
  email: string;
  phone?: string;
  currentTitle?: string;
  cvUrl?: string;
  linkedInUrl?: string;
}

/** Hiring pipeline stages a submitted candidate moves through. */
export type ApplicationStage =
  | "submitted"
  | "screening"
  | "interview"
  | "offer"
  | "hired"
  | "rejected";

/** A candidate submitted by the awarded recruiter to a specific job. */
export interface Application {
  id: ID;
  jobId: ID;
  candidateId: ID;
  recruiterId: ID;
  stage: ApplicationStage;
  recruiterNote?: string;
  submittedAt: ISODate;
  updatedAt: ISODate;
}

export interface Interview {
  id: ID;
  applicationId: ID;
  round: number;
  scheduledAt: ISODate;
  mode: "video" | "phone" | "onsite";
  location?: string; // address or meeting link
  outcome?: "pending" | "passed" | "failed";
  feedback?: string;
}
