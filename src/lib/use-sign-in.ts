"use client";

import { useRouter } from "next/navigation";
import { type CompanyProfile, useCompany } from "./company";
import { signInCompanyWithLinkedIn, signInWithLinkedIn } from "./linkedin";
import { useOnboarding } from "./onboarding";

/** Sign-in actions that continue into the right onboarding for the chosen role. */
export function useSignIn() {
  const router = useRouter();
  const { state, signInRecruiter } = useOnboarding();
  const { signIn } = useCompany();
  const isCompany = state.role === "company";

  /** Returning companies go straight to their dashboard, as returning recruiters do. */
  const enterCompany = (email: string, details?: Partial<CompanyProfile>) =>
    router.push(signIn(email, details) ? "/company/dashboard" : "/company/onboarding/location");

  return {
    isCompany,
    withLinkedIn: async () => {
      if (isCompany) {
        const company = await signInCompanyWithLinkedIn();
        enterCompany(company.email, company);
      } else {
        const linkedIn = await signInWithLinkedIn();
        router.push(signInRecruiter({ linkedIn }) ? "/dashboard" : "/onboarding/confirm-email");
      }
    },
    // TODO: email sign-in needs the auth backend. Until then, continue into onboarding.
    withEmail: (email: string) => {
      if (isCompany) enterCompany(email);
      else router.push(signInRecruiter({ email }) ? "/dashboard" : "/onboarding/location");
    },
  };
}
