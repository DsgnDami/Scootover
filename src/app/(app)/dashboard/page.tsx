"use client";

import Image from "next/image";
import Link from "next/link";
import { useFirstName } from "@/components/app/topbar";
import { BidAcceptedModal } from "@/components/contracts/bid-accepted-modal";
import { ScootyUpdates } from "@/components/contracts/scooty-updates";
import { DotGrid, dotRows } from "@/components/ui/dot-grid";
import { useJobs } from "@/lib/use-jobs";
import { recruiterKey, useOnboarding } from "@/lib/onboarding";
import { useRewards } from "@/lib/rewards";
import { STARTING_TOKENS, useWorkspace } from "@/lib/workspace";

/** Tier and progress, once the recruiter has a placement or a rating. */
function RewardsCard() {
  const { state: user } = useOnboarding();
  const r = useRewards(recruiterKey(user));
  if (!r.placements && !r.ratings.length) return null;
  return (
    <Link
      href="/rewards"
      className="flex w-full max-w-[760px] items-center gap-4 rounded-2xl bg-surface p-5 hover:shadow-brand-glow"
    >
      <span
        aria-hidden
        className="flex size-11 shrink-0 items-center justify-center rounded-xl text-[18px] text-white"
        style={{ background: r.tier.colour }}
      >
        ★
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-body-medium text-strong">
          {r.tier.name} tier · {r.points.toLocaleString("en-IE")} points
          {r.average ? ` · ${r.average.toFixed(1)}★` : ""}
        </span>
        <span className="text-[14px] leading-6 text-tertiary">
          {r.next ? `${r.next.name} needs ${r.toNext.join(" and ")}.` : "Top tier reached."} See your rewards
        </span>
      </span>
    </Link>
  );
}

/** Trophy illustration (Figma "fi_11167978"), built from its four exported layers. */
const TROPHY: { src: string; inset: string }[] = [
  { src: "trophy-base", inset: "47.01% 26.55% 7.52% 26.57%" },
  { src: "trophy-laurel-right", inset: "15.04% 2.36% 29.96% 56.94%" },
  { src: "trophy-laurel-left", inset: "15.04% 56.92% 29.96% 2.38%" },
  { src: "trophy-star", inset: "7.52% 26.65% 47.57% 26.67%" },
];

/** Figma "MacBook Pro 14" - 454" — recruiter dashboard, first visit. */
export default function DashboardPage() {
  const name = useFirstName();
  const { findJob } = useJobs();
  const { state, ready, dismissWelcome, unseenAcceptances, updateContract } = useWorkspace();
  // Announce accepted bids once the first-run tour is out of the way (Figma frame B1).
  const accepted = ready && state.tour === "done" ? unseenAcceptances[0] : undefined;
  const acceptedJob = findJob(accepted?.jobId);

  return (
    <div className="mx-auto flex w-full max-w-[763px] flex-col gap-10 px-4 py-12 lg:relative lg:left-[4px] lg:px-0 lg:pt-[213px]">
      {!state.welcomeDismissed && (
        <section className="relative w-full max-w-[760px] rounded-2xl bg-ink-sheen shadow-job">
          <DotGrid rows={dotRows("/dashboard/dot-row-dark.svg")} rowWidth={100} rowHeight={9} className="top-[13px] left-[13px] h-[95px] w-[93px] rounded-xl" />
          <span aria-hidden className="absolute top-[31px] left-[33px] size-[52px] overflow-clip">
            {TROPHY.map((l) => (
              <span key={l.src} className="absolute" style={{ inset: l.inset }}>
                <Image src={`/dashboard/${l.src}.svg`} alt="" fill />
              </span>
            ))}
          </span>
          <div className="flex min-h-[121px] items-center px-6 pt-[124px] pb-7 sm:py-7 sm:pr-12 sm:pl-[141px]">
            <div className="flex flex-col gap-[15px] text-white">
              <h2 className="text-trim text-title">Welcome to Scootover, {name}</h2>
              <p className="text-trim text-body">Let’s get started already</p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissWelcome}
            aria-label="Dismiss welcome"
            className="absolute top-4 right-[14px] size-5"
          >
            <Image src="/icons/app/close-white.svg" alt="" width={20} height={20} />
          </button>
        </section>
      )}

      <ScootyUpdates limit={4} />
      <RewardsCard />

      <section className="relative w-full max-w-[760px] rounded-2xl bg-surface shadow-brand-glow">
        <DotGrid rows={dotRows("/dashboard/dot-row-light.svg")} rowWidth={100} rowHeight={9} className="top-[13px] left-[13px] h-[95px] w-[93px] rounded-xl" />
        <Image
          src="/dashboard/party-popper.svg"
          alt=""
          width={52}
          height={52}
          className="absolute top-[31px] left-[33px]"
        />
        <div className="flex min-h-[121px] flex-col gap-6 px-6 pt-[124px] pb-7 sm:flex-row sm:py-7 sm:pr-[34px] sm:pl-[141px] sm:items-center sm:justify-between">
          <div className="flex max-w-[295px] flex-col gap-4">
            <h2 className="text-trim text-title text-strong">
              You’ve been awarded {STARTING_TOKENS} tokens
            </h2>
            <p className="text-trim text-[16px] leading-6 text-tertiary">
              Tokens are used to bid for listed positions by companies; 1 bid goes for 1 token.
            </p>
          </div>
          <Link
            href="/jobs"
            className="inline-flex h-12 w-fit shrink-0 items-center gap-2 rounded-lg bg-brand-gradient px-5 py-3 text-body-medium whitespace-nowrap text-white shadow-input hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="text-trim">Explore Jobs</span>
            <Image src="/icons/app/rocket-launch.svg" alt="" width={20} height={20} />
          </Link>
        </div>
      </section>

      {accepted && acceptedJob && (
        <BidAcceptedModal
          job={acceptedJob}
          contract={accepted}
          onClose={() => updateContract(accepted.jobId, { acceptanceSeen: true })}
        />
      )}
    </div>
  );
}
