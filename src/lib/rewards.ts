"use client";

import { useCompany } from "./company";
import { useWorkspace } from "./workspace";

/**
 * Recruiter rewards: placements validated by company star ratings move a recruiter up tiers.
 * Each tier unlocks bonus bid tokens (claimed once) and perks shown to companies.
 * TODO: move to the backend so perks such as lower fees can be enforced.
 */
export interface Tier {
  name: string;
  /** Placements needed. */
  placements: number;
  /** Average star rating needed (from rated placements). */
  rating: number;
  bonusTokens: number;
  perks: string[];
  colour: string;
}

export const TIERS: Tier[] = [
  { name: "Starter", placements: 0, rating: 0, bonusTokens: 0, colour: "#a1a1aa", perks: ["5 bid tokens to get going"] },
  { name: "Bronze", placements: 1, rating: 0, bonusTokens: 3, colour: "#c27c3e", perks: ["+3 bid tokens", "Bronze badge on your bids"] },
  { name: "Silver", placements: 3, rating: 4, bonusTokens: 5, colour: "#8f9aa6", perks: ["+5 bid tokens", "Silver badge on your bids", "Early look at new jobs in your field"] },
  { name: "Gold", placements: 6, rating: 4.3, bonusTokens: 10, colour: "#d4a106", perks: ["+10 bid tokens", "“Gold rated” on your bids", "Your bids show first to companies"] },
  { name: "Platinum", placements: 12, rating: 4.6, bonusTokens: 20, colour: "#4f7cac", perks: ["+20 bid tokens", "Platinum badge and profile spotlight", "Lower platform fee on placements"] },
];

/** Points: placements count most, good ratings add to them. */
export const POINTS = { placement: 100, star: 20, fiveStarBonus: 50 } as const;

export interface RecruiterRewards {
  placements: number;
  ratings: number[];
  /** Average stars, or undefined before the first rating. */
  average?: number;
  points: number;
  tier: Tier;
  next?: Tier;
  /** 0 to 1 towards the next tier. */
  progress: number;
  /** What's still needed for the next tier. */
  toNext: string[];
}

export function rewardsFor(placements: number, ratings: number[]): RecruiterRewards {
  const average = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : undefined;
  const reaches = (t: Tier) => placements >= t.placements && (t.rating === 0 || (average ?? 0) >= t.rating);
  const tier = [...TIERS].reverse().find(reaches) ?? TIERS[0];
  const next = TIERS[TIERS.indexOf(tier) + 1];
  const points =
    placements * POINTS.placement +
    ratings.reduce((a, b) => a + b * POINTS.star + (b === 5 ? POINTS.fiveStarBonus : 0), 0);
  const toNext: string[] = [];
  if (next) {
    const more = next.placements - placements;
    if (more > 0) toNext.push(`${more} more placement${more === 1 ? "" : "s"}`);
    if (next.rating && (average ?? 0) < next.rating) toNext.push(`an average of ${next.rating.toFixed(1)}★ or more`);
  }
  const progress = next
    ? Math.min(1, (placements - tier.placements) / Math.max(1, next.placements - tier.placements))
    : 1;
  return { placements, ratings, average, points, tier, next, progress, toNext };
}

/** Ratings companies gave this recruiter. */
export function useRatings(recruiter: string) {
  const { bids } = useCompany();
  return bids.filter((b) => b.recruiter === recruiter && b.rating).map((b) => b.rating!.stars);
}

export function useRewards(recruiter: string) {
  const { placementsFor } = useWorkspace();
  return rewardsFor(placementsFor(recruiter), useRatings(recruiter));
}
