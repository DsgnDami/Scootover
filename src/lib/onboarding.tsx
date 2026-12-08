"use client";

import { createContext, useCallback, useContext, useEffect } from "react";
import { useSharedState } from "./shared-store";
import type { UserRole } from "@/types/domain";

/** Profile data imported from LinkedIn during sign-up. */
export interface LinkedInProfile {
  firstName: string;
  fullName: string;
  email: string;
  photoUrl: string;
}

export type AvatarChoice =
  | { kind: "linkedin" }
  | { kind: "preset"; id: string }
  | { kind: "upload"; dataUrl: string };

export interface RecruiterLocation {
  countryCode: string;
  city: string;
  county: string;
}

/**
 * A request to move a recruiter's location, held until identity and address are verified (KYC).
 * Only document names are kept until a backend stores the files.
 */
export interface LocationChangeRequest {
  location: RecruiterLocation;
  idDocument: string;
  proofOfAddress: string;
  submittedAt: string;
}

export interface OnboardingState {
  role?: UserRole;
  /** Set when a recruiter signs in with email instead of LinkedIn. */
  email?: string;
  linkedIn?: LinkedInProfile;
  location?: RecruiterLocation;
  /** Pending location change awaiting KYC review. */
  locationChange?: LocationChangeRequest;
  /** When the current location was last verified through KYC. */
  locationVerifiedAt?: string;
  avatar?: AvatarChoice;
  displayName?: string;
  bio?: string;
}

/** Identifies a recruiter across sign-ins; "guest" when they haven't signed in. */
export const recruiterKey = (s: OnboardingState) => (s.linkedIn?.email ?? s.email ?? "guest").trim().toLowerCase();

/** Name to show a recruiter by. */
export const recruiterName = (s: OnboardingState | undefined) =>
  s?.linkedIn?.fullName || s?.displayName || s?.email || "Recruiter";

interface OnboardingContextValue {
  state: OnboardingState;
  /** Saved profiles of every recruiter who has signed in, by recruiterKey. */
  recruiters: Record<string, OnboardingState>;
  update: (patch: Partial<OnboardingState>) => void;
  /**
   * Signs a recruiter in and restores their saved profile.
   * Returns true if they've already finished the location step.
   */
  signInRecruiter: (identity: Pick<OnboardingState, "email" | "linkedIn">) => boolean;
  /** Signs out. Saved recruiter profiles are kept. */
  reset: () => void;
}

interface Store {
  state: OnboardingState;
  recruiters: Record<string, OnboardingState>;
}

/** A signed-in recruiter's state is their shared profile, so edits made in another browser show up here too. */
const current = (s: Store): OnboardingState =>
  isSignedInRecruiter(s.state) ? { ...s.state, ...s.recruiters[recruiterKey(s.state)] } : s.state;

/** This tab's sign-up / sign-in state; saved recruiter profiles are shared with everyone. */
const STORAGE_KEY = "scootover.onboarding";
const OnboardingContext = createContext<OnboardingContextValue | null>(null);

const isSignedInRecruiter = (s: OnboardingState) => s.role !== "company" && recruiterKey(s) !== "guest";

/**
 * Holds sign-up progress across the onboarding screens. The tab's own state stays in
 * sessionStorage; signed-in recruiters' profiles go to the prototype database.
 */
export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const { state: store, update: setShared } = useSharedState<Store>({ state: {}, recruiters: {} }, {
    recruiters: {
      get: (s) => s.recruiters,
      set: (s, recruiters) => ({ ...s, recruiters: recruiters as Store["recruiters"] }),
    },
  });

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : undefined;
      // Older saves held { state, recruiters }; only this tab's state is kept now.
      const state: OnboardingState | undefined = parsed?.state ?? (parsed?.role || parsed?.email ? parsed : undefined);
      if (state) setShared((s) => ({ ...s, state }));
    } catch {
      /* storage unavailable — start fresh */
    }
  }, [setShared]);

  /** Replaces the current sign-up state, saving it to the recruiter's profile if they're signed in. */
  const set = useCallback(
    (fn: (prev: Store) => OnboardingState) =>
      setShared((prev) => {
        const state = fn({ ...prev, state: current(prev) });
        try {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ state }));
        } catch {
          /* ignore quota / private-mode errors */
        }
        const recruiters = isSignedInRecruiter(state) ? { ...prev.recruiters, [recruiterKey(state)]: state } : prev.recruiters;
        return { state, recruiters };
      }),
    [setShared],
  );

  const update = useCallback((patch: Partial<OnboardingState>) => set((p) => ({ ...p.state, ...patch })), [set]);
  const reset = useCallback(() => set(() => ({})), [set]);
  const signInRecruiter: OnboardingContextValue["signInRecruiter"] = (identity) => {
    const key = recruiterKey(identity);
    set((p) => ({ ...p.recruiters[key], ...identity, role: "recruiter" }));
    return !!store.recruiters[key]?.location;
  };

  return (
    <OnboardingContext.Provider value={{ state: current(store), recruiters: store.recruiters, update, signInRecruiter, reset }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used inside <OnboardingProvider>");
  return ctx;
}
