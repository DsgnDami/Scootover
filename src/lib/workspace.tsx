"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { CANDIDATES, type Candidate, type CandidateProgress, MAX_RELEASED, type StageIndex } from "./candidates";
import { isAgreementActive, type PostBid, useCompany } from "./company";
import type { Signature } from "./contracts";
import { newReference, toCandidateProgress } from "./hiring";
import { recruiterKey, useOnboarding } from "./onboarding";
import { useSharedState } from "./shared-store";

/** Where the recruiter is in the first-run Scooty tour. */
export type TourStatus = "intro" | "touring" | "done";

export interface Bid {
  jobId: string;
  amount: number;
  placedAt: string;
}

/** A won bid: the Scootover contract and everything that happens under it. */
export interface Contract {
  jobId: string;
  amount: number;
  acceptedAt: string;
  /** The "bid accepted" modal has been shown. */
  acceptanceSeen: boolean;
  /** The "Before we move forward" intro on the contract page has been shown. */
  introSeen: boolean;
  signedAt?: string;
  signature?: Signature;
  released: CandidateProgress[];
  /** Escrow release for a placement; set when a candidate is placed. */
  payment?: { reference: string; paidAt: string; seen: boolean };
}

export interface WorkspaceState {
  /** Bid tokens; new recruiters are awarded 5 and each bid spends 1. */
  tokens: number;
  bids: Bid[];
  contracts: Contract[];
  tour: TourStatus;
  tourStep: number;
  welcomeDismissed: boolean;
  /** Candidates the recruiter added themselves (Figma "Add new candidate"). */
  customCandidates: Candidate[];
  /** Edits to any candidate, keyed by id. */
  candidateEdits: Record<string, Partial<Candidate>>;
  deletedCandidates: string[];
  shortlisted: string[];
  /** Earnings already moved into the wallet balance (in contract currency). */
  movedToWallet: number;
  /** Reward tiers whose bonus tokens have been claimed. */
  claimedTiers: string[];
  /** Scooty updates the recruiter has dismissed, by notification id. */
  dismissedUpdates: string[];
}

export const STARTING_TOKENS = 5;

const INITIAL: WorkspaceState = {
  tokens: STARTING_TOKENS,
  bids: [],
  contracts: [],
  tour: "intro",
  tourStep: 0,
  welcomeDismissed: false,
  customCandidates: [],
  candidateEdits: {},
  deletedCandidates: [],
  shortlisted: [],
  movedToWallet: 0,
  claimedTiers: [],
  dismissedUpdates: [],
};

const addDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

/**
 * Demo stand-in for company activity: moves the first released candidate one
 * step through the pipeline, and turns the last one down on the first update.
 * TODO: remove once company updates arrive from the backend.
 */
function advance(contract: Contract, reference: string): Contract {
  const now = new Date().toISOString();
  const released = contract.released.map((p) => ({ ...p, dates: { ...p.dates } }));
  const lead = released[0];
  if (!lead || lead.stage === 5) return contract;

  const last = released[released.length - 1];
  if (released.length > 1 && !last.rejected && lead.stage === 0) {
    last.rejected = true;
    last.feedback = "The team went with candidates who had more hands-on React experience for this role.";
  }

  if (lead.stage === 2 && lead.interviewRound === 1) {
    lead.interviewRound = 2;
  } else {
    const next = (lead.stage + 1) as StageIndex;
    lead.stage = next;
    lead.dates[next] = now;
    if (next === 1) lead.interviewDate = addDays(7);
    if (next === 2) lead.interviewRound = 1;
  }

  const placed = lead.stage === 5;
  return {
    ...contract,
    released,
    payment:
      placed && !contract.payment
        ? { reference, paidAt: now, seen: false }
        : contract.payment,
  };
}

interface WorkspaceContextValue {
  state: WorkspaceState;
  /** False until saved state has been read, so first-run UI doesn't flash. */
  ready: boolean;
  /**
   * Records a bid, spending one token for a new job. Returns false if no tokens are left.
   * Sample jobs have no company behind them, so they accept straight away; company posts wait for a decision.
   */
  placeBid: (jobId: string, amount: number, isCompanyPost: boolean) => boolean;
  /** This recruiter's bid on a company post, with the company's decision. Undefined for sample jobs. */
  companyBidFor: (jobId: string) => PostBid | undefined;
  /** Whether candidates can be released: for company posts, both sides must have signed and the fee been paid. */
  canRelease: (jobId: string) => boolean;
  /** Completed placements for any recruiter. */
  placementsFor: (recruiter: string) => number;
  bidFor: (jobId: string) => Bid | undefined;
  contractFor: (jobId: string) => Contract | undefined;
  /** Contracts whose acceptance hasn't been announced yet. */
  unseenAcceptances: Contract[];
  updateContract: (jobId: string, patch: Partial<Contract>) => void;
  signContract: (jobId: string, signature: Signature, signedAt: string) => void;
  releaseCandidates: (jobId: string, candidateIds: string[]) => void;
  /** Demo only: simulate the company's next update on a sample job. Company posts follow the real company. */
  simulateCompanyUpdate: (jobId: string) => void;
  /** Candidate pool: built-in list plus the recruiter's own additions and edits. */
  candidates: Candidate[];
  addCandidate: (c: Candidate) => void;
  editCandidate: (id: string, patch: Partial<Candidate>) => void;
  deleteCandidate: (id: string) => void;
  toggleShortlist: (id: string) => void;
  /** Total released from escrow across placements. */
  earnings: number;
  moveEarningsToWallet: () => void;
  /** Adds a reward tier's bonus tokens, once per tier. */
  claimReward: (tier: string, tokens: number) => void;
  dismissUpdate: (id: string) => void;
  /** Clears data for visitors who never signed in (log out). Signed-in recruiters keep theirs. */
  resetWorkspace: () => void;
  startTour: () => void;
  nextTourStep: () => void;
  endTour: () => void;
  dismissWelcome: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

type Workspaces = Record<string, WorkspaceState>;

/**
 * Recruiter workspaces (tokens, bids, contracts, tour progress), one per recruiter,
 * shared through the prototype database so they follow the recruiter between browsers.
 */
export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { state: user } = useOnboarding();
  const { bids: companyBids, recordBid, signBid, submitCandidates } = useCompany();
  const recruiter = recruiterKey(user);
  const {
    state: store,
    update: setAll,
    ready,
  } = useSharedState<Workspaces>({}, {
    workspaces: { get: (s) => s, set: (_, all) => all as Workspaces },
  });

  /**
   * Adds a contract for each bid a company has accepted since the workspace was last saved, and
   * copies in each company's hiring progress and payment. Only `payment.seen` belongs to the recruiter.
   */
  const withCompanyUpdates = useCallback(
    (saved: WorkspaceState): WorkspaceState => {
      const accepted = companyBids.filter((b) => b.recruiter === recruiter && b.status === "accepted");
      const added = accepted
        .filter((b) => !saved.contracts.some((c) => c.jobId === b.postId))
        .map((b): Contract => ({
          jobId: b.postId,
          amount: b.amount,
          acceptedAt: b.acceptedAt ?? b.placedAt,
          acceptanceSeen: false,
          introSeen: false,
          released: [],
        }));
      return {
        ...saved,
        contracts: [...saved.contracts, ...added].map((c) => {
          const bid = accepted.find((b) => b.postId === c.jobId);
          if (!bid) return c;
          const { release } = bid;
          return {
            ...c,
            released: bid.candidates.map((x) => toCandidateProgress(x, bid.interviewRounds)),
            payment: release && {
              reference: release.reference,
              paidAt: release.paidAt,
              seen: c.payment?.seen ?? false,
            },
          };
        }),
      };
    },
    [companyBids, recruiter],
  );

  const state = useMemo(
    () => withCompanyUpdates({ ...INITIAL, ...store[recruiter] }),
    [withCompanyUpdates, store, recruiter],
  );

  /** Updates the signed-in recruiter's workspace. */
  const set = useCallback(
    (fn: (prev: WorkspaceState) => WorkspaceState) =>
      setAll((all) => ({ ...all, [recruiter]: fn(withCompanyUpdates({ ...INITIAL, ...all[recruiter] })) })),
    [setAll, withCompanyUpdates, recruiter],
  );

  const patchContract = useCallback(
    (jobId: string, fn: (c: Contract) => Contract) =>
      set((prev) => ({
        ...prev,
        contracts: prev.contracts.map((c) => (c.jobId === jobId ? fn(c) : c)),
      })),
    [set],
  );

  const placeBid = useCallback(
    (jobId: string, amount: number, isCompanyPost: boolean) => {
      const updating = state.bids.some((b) => b.jobId === jobId);
      if (!updating && state.tokens < 1) return false;
      const now = new Date().toISOString();
      if (isCompanyPost) recordBid(jobId, recruiter, amount);
      set((prev) => {
        const existing = prev.contracts.find((c) => c.jobId === jobId);
        const contract: Contract = existing
          ? { ...existing, amount: existing.signedAt ? existing.amount : amount }
          : { jobId, amount, acceptedAt: now, acceptanceSeen: false, introSeen: false, released: [] };
        return {
          ...prev,
          // Re-bidding on the same job updates the amount without spending another token.
          tokens: updating ? prev.tokens : prev.tokens - 1,
          bids: [...prev.bids.filter((b) => b.jobId !== jobId), { jobId, amount, placedAt: now }],
          // Demo: sample jobs accept every bid straight away. Company posts add a contract once accepted.
          contracts: isCompanyPost ? prev.contracts : [...prev.contracts.filter((c) => c.jobId !== jobId), contract],
        };
      });
      return true;
    },
    [set, state.bids, state.tokens, recordBid, recruiter],
  );

  const candidates = [...CANDIDATES, ...state.customCandidates]
    .filter((c) => !state.deletedCandidates.includes(c.id))
    .map((c) => ({ ...c, ...state.candidateEdits[c.id] }));
  const earnings = state.contracts.reduce((sum, c) => sum + (c.payment ? c.amount : 0), 0);

  const companyBidFor = (jobId: string) =>
    companyBids.find((b) => b.postId === jobId && b.recruiter === recruiter);

  const value: WorkspaceContextValue = {
    state,
    candidates,
    addCandidate: (c) => set((p) => ({ ...p, customCandidates: [...p.customCandidates, c] })),
    editCandidate: (id, patch) =>
      set((p) => ({ ...p, candidateEdits: { ...p.candidateEdits, [id]: { ...p.candidateEdits[id], ...patch } } })),
    deleteCandidate: (id) =>
      set((p) => ({
        ...p,
        deletedCandidates: [...p.deletedCandidates, id],
        shortlisted: p.shortlisted.filter((x) => x !== id),
      })),
    toggleShortlist: (id) =>
      set((p) => ({
        ...p,
        shortlisted: p.shortlisted.includes(id) ? p.shortlisted.filter((x) => x !== id) : [...p.shortlisted, id],
      })),
    earnings,
    moveEarningsToWallet: () => set((p) => ({ ...p, movedToWallet: earnings })),
    claimReward: (tier, tokens) =>
      set((p) =>
        p.claimedTiers.includes(tier) ? p : { ...p, tokens: p.tokens + tokens, claimedTiers: [...p.claimedTiers, tier] },
      ),
    dismissUpdate: (id) =>
      set((p) => ({ ...p, dismissedUpdates: [...p.dismissedUpdates.filter((x) => x !== id), id].slice(-200) })),
    resetWorkspace: () =>
      setAll((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== "guest"))),
    companyBidFor,
    canRelease: (jobId) => {
      const bid = companyBidFor(jobId);
      return !bid || isAgreementActive(bid);
    },
    placementsFor: (key) => {
      const won = companyBids.filter((b) => b.recruiter === key && b.status === "accepted");
      const samples = store[key]?.contracts?.filter((c) => c.payment && !won.some((b) => b.postId === c.jobId)) ?? [];
      return samples.length + won.filter((b) => b.release).length;
    },
    ready,
    placeBid,
    bidFor: (jobId) => state.bids.find((b) => b.jobId === jobId),
    contractFor: (jobId) => state.contracts.find((c) => c.jobId === jobId),
    unseenAcceptances: state.contracts.filter((c) => !c.acceptanceSeen),
    updateContract: (jobId, patch) => patchContract(jobId, (c) => ({ ...c, ...patch })),
    signContract: (jobId, signature, signedAt) => {
      patchContract(jobId, (c) => ({ ...c, signature, signedAt, introSeen: true }));
      if (companyBidFor(jobId)) signBid(jobId, recruiter, "recruiter", { signature, signedAt });
    },
    releaseCandidates: (jobId, ids) => {
      if (companyBidFor(jobId)) {
        submitCandidates(
          jobId,
          recruiter,
          candidates.filter((c) => ids.includes(c.id)),
        );
        return;
      }
      const now = new Date().toISOString();
      patchContract(jobId, (c) => ({
        ...c,
        released: ids
          .filter((id) => !c.released.some((r) => r.candidateId === id))
          .slice(0, MAX_RELEASED)
          .map((candidateId) => ({ candidateId, stage: 0, dates: { 0: now } })),
      }));
    },
    simulateCompanyUpdate: (jobId) => {
      if (companyBidFor(jobId)) return;
      const reference = newReference();
      patchContract(jobId, (c) => advance(c, reference));
    },
    startTour: () => set((p) => ({ ...p, tour: "touring", tourStep: 0 })),
    nextTourStep: () => set((p) => ({ ...p, tourStep: p.tourStep + 1 })),
    endTour: () => set((p) => ({ ...p, tour: "done" })),
    dismissWelcome: () => set((p) => ({ ...p, welcomeDismissed: true })),
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return ctx;
}
