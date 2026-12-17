"use client";

import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { COUNTRIES } from "@/components/onboarding/countries";
import { type Candidate, MAX_RELEASED } from "./candidates";
import type { Signature } from "./contracts";
import {
  checksComplete,
  type EscrowRelease,
  type HiringCandidate,
  isOpen,
  MAX_ROUNDS,
  newPortalToken,
  newReference,
} from "./hiring";
import type { JobPost, PostContext, PostStatus } from "./job-posts";
import { useSharedState } from "./shared-store";
import type { TourStatus } from "./workspace";

export interface CompanyProfile {
  /** Full name, e.g. "Logitech Ireland". */
  name: string;
  email: string;
  bio: string;
  website: string;
  industry: string;
  /** Uploaded logo as a small data URL. */
  logo?: string;
  location?: { countryCode: string; city: string; county: string };
  /** Office street address, used for in-person interviews. */
  address?: string;
}

/** One company's account. */
export interface CompanyState {
  profile: CompanyProfile;
  /** Saved drafts and published posts, newest first. */
  posts: JobPost[];
  /** Post being written in the three-step form. */
  formDraft?: JobPost;
  /** Post being refined with Scooty. */
  scootyDraft?: JobPost;
  tour: TourStatus;
  tourStep: number;
  /** Scooty tips already dismissed. */
  seenTips: string[];
  /** Scootover Wallet balance in euro. Demo money until payments exist. */
  wallet: number;
}

export const INDUSTRIES = [
  "Technology & Software",
  "Automotive",
  "Financial Services",
  "Healthcare",
  "Manufacturing",
  "Professional Services",
  "Retail & Consumer Goods",
  "Other",
];

export type PaymentMethod = "wallet" | "card";

/** A signature and the date entered with it. */
export interface Signed {
  signature: Signature;
  /** The date entered with the signature. */
  signedAt: string;
  /** When it was actually signed, as an ISO instant. */
  recordedAt?: string;
}

/**
 * A recruiter's bid on a company's post, shared by both sides. Once accepted it
 * also tracks the agreement (both signatures, then the company's escrow payment),
 * the candidates the recruiter submits and the hire that releases the fee.
 */
export interface PostBid {
  postId: string;
  /** recruiterKey of the bidder. */
  recruiter: string;
  amount: number;
  placedAt: string;
  status: "pending" | "accepted" | "rejected";
  acceptedAt?: string;
  /** When the bid was turned down. */
  rejectedAt?: string;
  recruiterSigned?: Signed;
  companySigned?: Signed;
  payment?: { method: PaymentMethod; paidAt: string };
  candidates: HiringCandidate[];
  /** The company has opened the submitted candidates. */
  candidatesSeen?: boolean;
  release?: EscrowRelease;
  /** How many interview rounds the company wants for this job (default DEFAULT_ROUNDS). */
  interviewRounds?: number;
  /** The company's rating of the recruiter once someone is hired. */
  rating?: RecruiterRating;
}

export interface RecruiterRating {
  /** 1 to 5. */
  stars: number;
  comment?: string;
  at: string;
}

/** The recruiter can start once both sides have signed and the fee is in escrow. */
export const isAgreementActive = (bid: PostBid) => !!(bid.recruiterSigned && bid.companySigned && bid.payment);

/** Payment opens only after both sides have signed. */
export const isPaymentDue = (bid: PostBid) => !!(bid.recruiterSigned && bid.companySigned && !bid.payment);

/** Why the wallet can't pay this amount, or undefined if it can. */
export function walletProblem(balance: number, amount: number, currency: string) {
  if (currency !== "€") return "Your wallet only holds euro";
  return balance < amount ? "Not enough in your wallet" : undefined;
}

/**
 * Every company account and bid in the prototype, plus who is signed in on this tab.
 */
interface CompanyStore {
  accounts: Record<string, CompanyState>;
  /** Key of the signed-in account; "" when nobody has signed in. */
  current: string;
  bids: PostBid[];
}

const EMPTY_STORE: CompanyStore = { accounts: {}, current: "", bids: [] };

const INITIAL: CompanyState = {
  profile: { name: "", email: "", bio: "", website: "", industry: "Technology & Software" },
  posts: [],
  tour: "intro",
  tourStep: 0,
  seenTips: [],
  wallet: 3500, // the balance shown in Figma
};

/** "Logitech Ireland" → "Logitech": drops a trailing country for the top bar and greetings. */
function shortCompanyName(name: string) {
  const trimmed = name.trim();
  const country = COUNTRIES.find((c) => trimmed.toLowerCase().endsWith(` ${c.name.toLowerCase()}`));
  return country ? trimmed.slice(0, -country.name.length).trim() : trimmed;
}

export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? "";

const CURRENCY_BY_COUNTRY: Record<string, string> = { IE: "€", GB: "£" };

interface CompanyContextValue {
  /** The signed-in company's account. */
  state: CompanyState;
  /** Every company account, for listing their jobs to recruiters. */
  accounts: CompanyState[];
  /** False until saved state has been read. */
  ready: boolean;
  /** Short name, or "" until the company has one. */
  shortName: string;
  /** Company details used when drafting posts. */
  postContext: PostContext;
  /**
   * Switches to the account with this email, creating it from `details` the first time.
   * Returns true if it already exists and has finished sign-up.
   */
  signIn: (email: string, details?: Partial<CompanyProfile>) => boolean;
  /** Signs out and keeps the account, so its published jobs stay listed. */
  signOut: () => void;
  /** Every bid, newest first. */
  bids: PostBid[];
  /** Records a pending bid; bidding again updates the amount. Decided bids can't change. */
  recordBid: (postId: string, recruiter: string, amount: number) => void;
  /** Accepts one bid and turns down the post's other bids: one recruiter per job. */
  acceptBid: (postId: string, recruiter: string) => void;
  rejectBid: (postId: string, recruiter: string) => void;
  signBid: (postId: string, recruiter: string, by: "company" | "recruiter", signed: Signed) => void;
  /** Demo payment for the signed-in company. Does nothing unless payment is due and affordable. */
  payBid: (postId: string, recruiter: string, method: PaymentMethod) => void;
  /** Sends a recruiter's candidates to the company. Only works once, while the agreement is active. */
  submitCandidates: (postId: string, recruiter: string, candidates: Candidate[]) => void;
  markCandidatesSeen: (postId: string) => void;
  /** Updates a candidate on one of the signed-in company's jobs. Does nothing once they're turned down or hired. */
  updateCandidate: (postId: string, candidateId: string, fn: (c: HiringCandidate) => HiringCandidate) => void;
  /**
   * Hires the candidate, closes the job, turns down its other candidates and releases the
   * recruiter's fee. Does nothing unless the checks are complete, the offer is accepted and the contract is signed by both sides.
   */
  hireCandidate: (postId: string, candidateId: string) => void;
  /** Sets how many interview rounds the job has (1 to MAX_ROUNDS). */
  setInterviewRounds: (postId: string, rounds: number) => void;
  /** Rates the recruiter once a candidate is hired. */
  rateRecruiter: (postId: string, stars: number, comment?: string) => void;
  dismissTip: (tip: string) => void;
  updateProfile: (patch: Partial<CompanyProfile>) => void;
  setFormDraft: (post: JobPost | undefined) => void;
  setScootyDraft: (post: JobPost | undefined) => void;
  /** Adds the post, or replaces the one with the same id. */
  savePost: (post: JobPost, status: PostStatus) => void;
  setPostStatus: (id: string, status: PostStatus) => void;
  deletePost: (id: string) => void;
  startTour: () => void;
  nextTourStep: () => void;
  endTour: () => void;
}

/** Which company is signed in is per browser tab; accounts and bids are shared with everyone. */
const CURRENT_KEY = "scootover.company.current";
const CompanyContext = createContext<CompanyContextValue | null>(null);

const bidKey = (b: Pick<PostBid, "postId" | "recruiter">) => `${b.postId}|${b.recruiter}`;

/**
 * Company accounts (profile, job posts, tour progress) and bids on their posts.
 * Shared through the prototype database so recruiters in other browsers see them.
 */
export function CompanyProvider({ children }: { children: React.ReactNode }) {
  const {
    state: store,
    update: setShared,
    ready,
  } = useSharedState<CompanyStore>(EMPTY_STORE, {
    companies: {
      get: (s) => s.accounts,
      set: (s, accounts) => ({ ...s, accounts: accounts as CompanyStore["accounts"] }),
      normalize: (a) => ({ ...INITIAL, ...(a as CompanyState) }),
    },
    bids: {
      get: (s) => Object.fromEntries(s.bids.map((b) => [bidKey(b), b])),
      set: (s, bids) => ({
        ...s,
        bids: (Object.values(bids) as PostBid[]).sort((a, b) => a.placedAt.localeCompare(b.placedAt)),
      }),
      normalize: (b) => ({ ...(b as PostBid), candidates: (b as PostBid).candidates ?? [] }),
    },
  });

  useEffect(() => {
    try {
      const current = sessionStorage.getItem(CURRENT_KEY);
      if (current) setShared((s) => ({ ...s, current }));
    } catch {
      /* storage unavailable — signed out */
    }
  }, [setShared]);

  const setAll = useCallback(
    (fn: (prev: CompanyStore) => CompanyStore) =>
      setShared((prev) => {
        const next = fn(prev);
        if (next.current !== prev.current) {
          try {
            sessionStorage.setItem(CURRENT_KEY, next.current);
          } catch {
            /* ignore */
          }
        }
        return next;
      }),
    [setShared],
  );

  /** Updates the signed-in account. */
  const set = useCallback(
    (fn: (prev: CompanyState) => CompanyState) =>
      setAll((s) => ({ ...s, accounts: { ...s.accounts, [s.current]: fn(s.accounts[s.current] ?? INITIAL) } })),
    [setAll],
  );

  const patchBid = (postId: string, recruiter: string, fn: (b: PostBid) => PostBid) =>
    setAll((s) => ({
      ...s,
      bids: s.bids.map((b) => (b.postId === postId && b.recruiter === recruiter ? fn(b) : b)),
    }));

  /** Updates the accepted bid on one of the signed-in company's own posts. */
  const patchHiring = (postId: string, fn: (b: PostBid) => PostBid) =>
    setAll((s) =>
      s.accounts[s.current]?.posts.some((p) => p.id === postId)
        ? { ...s, bids: s.bids.map((b) => (b.postId === postId && b.status === "accepted" ? fn(b) : b)) }
        : s,
    );

  const state = store.accounts[store.current] ?? INITIAL;
  const accounts = useMemo(() => Object.values(store.accounts), [store.accounts]);

  const endTour = useCallback(() => set((p) => ({ ...p, tour: "done" })), [set]);

  const shortName = shortCompanyName(state.profile.name);
  const { location } = state.profile;
  const countryCode = location?.countryCode ?? "IE";

  const value: CompanyContextValue = {
    state,
    accounts,
    ready,
    shortName,
    postContext: {
      company: state.profile.name,
      shortName: shortName || "Our company",
      bio: state.profile.bio,
      city: location?.city ?? "",
      country: countryName(countryCode),
      currency: CURRENCY_BY_COUNTRY[countryCode] ?? "$",
    },
    signIn: (email, details) => {
      const key = email.trim().toLowerCase();
      setAll((s) => ({
        ...s,
        current: key,
        accounts: {
          ...s.accounts,
          [key]: s.accounts[key] ?? { ...INITIAL, profile: { ...INITIAL.profile, ...details, email } },
        },
      }));
      return !!store.accounts[key]?.profile.location;
    },
    signOut: () => setAll((s) => ({ ...s, current: "" })),
    bids: store.bids,
    recordBid: (postId, recruiter, amount) =>
      setAll((s) => {
        const existing = s.bids.find((b) => b.postId === postId && b.recruiter === recruiter);
        if (existing && existing.status !== "pending") return s;
        const bid: PostBid = {
          postId,
          recruiter,
          amount,
          placedAt: new Date().toISOString(),
          status: "pending",
          candidates: [],
        };
        return { ...s, bids: [bid, ...s.bids.filter((b) => b !== existing)] };
      }),
    acceptBid: (postId, recruiter) =>
      setAll((s) => {
        const onPost = s.bids.filter((b) => b.postId === postId);
        const target = onPost.find((b) => b.recruiter === recruiter);
        if (target?.status !== "pending" || onPost.some((b) => b.status === "accepted")) return s;
        const now = new Date().toISOString();
        return {
          ...s,
          bids: s.bids.map((b) => {
            if (b === target) return { ...b, status: "accepted", acceptedAt: now };
            return b.postId === postId && b.status === "pending" ? { ...b, status: "rejected", rejectedAt: now } : b;
          }),
        };
      }),
    rejectBid: (postId, recruiter) =>
      patchBid(postId, recruiter, (b) => (b.status === "pending" ? { ...b, status: "rejected", rejectedAt: new Date().toISOString() } : b)),
    signBid: (postId, recruiter, by, signed) =>
      patchBid(postId, recruiter, (b) =>
        b.status === "accepted"
          ? { ...b, [by === "company" ? "companySigned" : "recruiterSigned"]: { ...signed, recordedAt: new Date().toISOString() } }
          : b,
      ),
    payBid: (postId, recruiter, method) =>
      setAll((s) => {
        const account = s.accounts[s.current];
        const post = account?.posts.find((p) => p.id === postId);
        const bid = s.bids.find((b) => b.postId === postId && b.recruiter === recruiter);
        if (!account || !post || !bid || !isPaymentDue(bid)) return s;
        const fromWallet = method === "wallet";
        if (fromWallet && walletProblem(account.wallet, bid.amount, post.currency)) return s;
        return {
          ...s,
          accounts: fromWallet
            ? { ...s.accounts, [s.current]: { ...account, wallet: account.wallet - bid.amount } }
            : s.accounts,
          bids: s.bids.map((b) => (b === bid ? { ...b, payment: { method, paidAt: new Date().toISOString() } } : b)),
        };
      }),
    submitCandidates: (postId, recruiter, candidates) =>
      patchBid(postId, recruiter, (b) =>
        !isAgreementActive(b) || b.candidates.length
          ? b
          : {
              ...b,
              candidates: candidates
                .slice(0, MAX_RELEASED)
                .map((candidate) => ({
                  candidate,
                  submittedAt: new Date().toISOString(),
                  interviews: [],
                  portalToken: newPortalToken(),
                })),
            },
      ),
    markCandidatesSeen: (postId) => patchHiring(postId, (b) => ({ ...b, candidatesSeen: true })),
    updateCandidate: (postId, candidateId, fn) =>
      patchHiring(postId, (b) => ({
        ...b,
        candidates: b.candidates.map((c) => (c.candidate.id === candidateId && isOpen(c) ? fn(c) : c)),
      })),
    hireCandidate: (postId, candidateId) => {
      const now = new Date().toISOString();
      const release = { reference: newReference(), paidAt: now, candidateId };
      setAll((s) => {
        const account = s.accounts[s.current];
        const bid = s.bids.find((b) => b.postId === postId && b.status === "accepted");
        const hire = bid?.candidates.find((c) => c.candidate.id === candidateId);
        if (!account?.posts.some((p) => p.id === postId) || !bid || !hire || bid.release || !isAgreementActive(bid)) return s;
        const contract = hire.contract;
        if (!isOpen(hire) || !checksComplete(hire) || !hire.offer?.acceptedAt || !contract?.companySigned || !contract.candidateSigned) {
          return s;
        }
        const candidates = bid.candidates.map((c) => {
          if (c === hire) return { ...c, hiredAt: now };
          return isOpen(c) ? { ...c, rejected: { at: now, message: "The company hired another candidate." } } : c;
        });
        return {
          ...s,
          accounts: {
            ...s.accounts,
            [s.current]: {
              ...account,
              posts: account.posts.map((p) => (p.id === postId ? { ...p, hired: p.hired + 1, status: "closed" } : p)),
            },
          },
          bids: s.bids.map((b) => (b === bid ? { ...b, candidates, release } : b)),
        };
      });
    },
    setInterviewRounds: (postId, rounds) =>
      patchHiring(postId, (b) => ({ ...b, interviewRounds: Math.min(MAX_ROUNDS, Math.max(1, Math.round(rounds))) })),
    rateRecruiter: (postId, stars, comment) =>
      patchHiring(postId, (b) =>
        b.release
          ? { ...b, rating: { stars: Math.min(5, Math.max(1, Math.round(stars))), comment: comment?.trim() || undefined, at: new Date().toISOString() } }
          : b,
      ),
    dismissTip: (tip) => set((p) => ({ ...p, seenTips: [...p.seenTips.filter((t) => t !== tip), tip] })),
    updateProfile: (patch) => set((p) => ({ ...p, profile: { ...p.profile, ...patch } })),
    setFormDraft: (formDraft) => set((p) => ({ ...p, formDraft })),
    setScootyDraft: (scootyDraft) => set((p) => ({ ...p, scootyDraft })),
    savePost: (post, status) =>
      set((p) => ({
        ...p,
        posts: [
          { ...post, status, listedAt: post.listedAt ?? (status === "active" ? new Date().toISOString() : undefined) },
          ...p.posts.filter((x) => x.id !== post.id),
        ],
      })),
    setPostStatus: (id, status) =>
      set((p) => ({ ...p, posts: p.posts.map((x) => (x.id === id ? { ...x, status } : x)) })),
    deletePost: (id) => set((p) => ({ ...p, posts: p.posts.filter((x) => x.id !== id) })),
    startTour: () => set((p) => ({ ...p, tour: "touring", tourStep: 0 })),
    nextTourStep: () => set((p) => ({ ...p, tourStep: p.tourStep + 1 })),
    endTour,
  };

  return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
}

export function useCompany() {
  const ctx = useContext(CompanyContext);
  if (!ctx) throw new Error("useCompany must be used inside <CompanyProvider>");
  return ctx;
}
