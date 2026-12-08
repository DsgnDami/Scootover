"use client";

import Image from "next/image";
import { ChosenAvatar } from "@/components/onboarding/avatars";
import { countryName, type PostBid } from "@/lib/company";
import { type OnboardingState, recruiterName, useOnboarding } from "@/lib/onboarding";
import { useWorkspace } from "@/lib/workspace";

export interface RecruiterInfo {
  profile?: OnboardingState;
  name: string;
  location: string;
  placements: number;
}

/** What companies can see about the recruiter behind a bid. */
export function useRecruiter(key: string): RecruiterInfo {
  const { recruiters } = useOnboarding();
  const { placementsFor } = useWorkspace();
  const profile = recruiters[key];
  const place = profile?.location;
  return {
    profile,
    name: recruiterName(profile),
    location: [place?.city, place && countryName(place.countryCode)].filter(Boolean).join(", "),
    placements: placementsFor(key),
  };
}

export function RecruiterPhoto({ info }: { info: RecruiterInfo }) {
  return (
    <span className="relative h-[42.465px] w-11 shrink-0 overflow-hidden rounded-[6.14px]">
      <ChosenAvatar avatar={info.profile?.avatar} linkedIn={info.profile?.linkedIn} />
    </span>
  );
}

/** Rating and placements. TODO: show Figma's star and "Gold rated" once recruiters can be rated. */
export function RecruiterStats({ info }: { info: RecruiterInfo }) {
  return (
    <ul className="flex flex-wrap gap-x-10 gap-y-2 text-small text-primary">
      <li className="flex h-[26px] items-center">Not rated yet</li>
      <li className="flex h-[26px] items-center gap-1.5">
        <Image src="/bids/check.svg" alt="" width={14} height={14} />
        {info.placements} placement{info.placements === 1 ? "" : "s"}
      </li>
    </ul>
  );
}

/** "Bid amount: ● 2,000.00". The coin shows a euro sign, so other currencies use their symbol. */
export function BidAmountLabel({ bid, currency }: { bid: PostBid; currency: string }) {
  const amount = bid.amount.toLocaleString("en-IE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <p className="flex items-center gap-[7px] text-small whitespace-nowrap text-primary">
      Bid amount:
      <span className="flex items-center gap-1">
        {currency === "€" ? (
          <>
            <Image src="/bids/coin.svg" alt="€" width={12} height={12} />
            {amount}
          </>
        ) : (
          `${currency}${amount}`
        )}
      </span>
    </p>
  );
}
