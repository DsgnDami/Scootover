"use client";

import { useEffect } from "react";
import { useAppShell } from "@/components/app/app-shell";
import { type PostBid, useCompany } from "./company";
import type { HiringCandidate } from "./hiring";
import type { JobPost } from "./job-posts";

/** A job with an accepted recruiter, and the candidates they've submitted. */
export interface Hiring {
  post: JobPost;
  bid: PostBid;
}

export interface HiringEntry extends Hiring {
  c: HiringCandidate;
}

/** The signed-in company's jobs with an accepted recruiter, most recently accepted first. */
export function useHiring() {
  const { state, bids } = useCompany();
  const hiring: Hiring[] = bids
    .filter((b) => b.status === "accepted")
    .sort((a, b) => (b.acceptedAt ?? "").localeCompare(a.acceptedAt ?? ""))
    .flatMap((bid) => {
      const post = state.posts.find((p) => p.id === bid.postId);
      return post ? [{ post, bid }] : [];
    });
  const entries: HiringEntry[] = hiring.flatMap((h) => h.bid.candidates.map((c) => ({ ...h, c })));
  return {
    hiring,
    entries,
    findEntry: (postId: string, candidateId: string) =>
      entries.find((e) => e.post.id === postId && e.c.candidate.id === candidateId),
  };
}

/** Link to a candidate on the Interviews page. */
export const interviewsHref = (postId: string, candidateId: string) =>
  `/company/interviews?job=${encodeURIComponent(postId)}&candidate=${encodeURIComponent(candidateId)}`;

/** Shows the icon-only sidebar while this page is open. */
export function useCollapsedRail() {
  const { setRailCollapsed } = useAppShell();
  useEffect(() => {
    setRailCollapsed(true);
    return () => setRailCollapsed(false);
  }, [setRailCollapsed]);
}
