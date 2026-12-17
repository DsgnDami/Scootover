"use client";

import Image from "next/image";
import Link from "next/link";
import { Stars } from "@/components/hiring/rate-recruiter";
import { useCompany } from "@/lib/company";
import { recruiterKey, useOnboarding } from "@/lib/onboarding";
import { POINTS, TIERS, useRewards } from "@/lib/rewards";
import { useWorkspace } from "@/lib/workspace";

/** Recruiter rewards: tier, points, star ratings from companies and bonus tokens. */
export default function RewardsPage() {
  const { state: user } = useOnboarding();
  const me = recruiterKey(user);
  const { state, ready, claimReward } = useWorkspace();
  const { bids, accounts } = useCompany();
  const r = useRewards(me);
  const reached = TIERS.slice(0, TIERS.indexOf(r.tier) + 1);
  const rated = bids
    .filter((b) => b.recruiter === me && b.rating)
    .sort((a, b) => b.rating!.at.localeCompare(a.rating!.at))
    .map((b) => {
      const owner = accounts.find((a) => a.posts.some((p) => p.id === b.postId));
      return { bid: b, title: owner?.posts.find((p) => p.id === b.postId)?.title ?? "A job", company: owner?.profile.name || "A company" };
    });

  if (!ready) return null;

  return (
    <div className="flex flex-col gap-10 px-4 py-8 lg:px-10 lg:pt-10">
      <div className="flex flex-col gap-3">
        <h1 className="font-display text-[24px] leading-7 font-medium tracking-[-0.1px] text-primary">Rewards</h1>
        <p className="max-w-[640px] text-[16px] leading-7 text-tertiary">
          Every placement counts. When a company hires your candidate they rate you, and good ratings move you up tiers
          with bonus tokens and perks companies can see.
        </p>
      </div>

      <section className="grid max-w-[1100px] gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-6 rounded-2xl bg-surface p-6 sm:p-10">
          <div className="flex items-center gap-4">
            <span
              className="flex size-14 items-center justify-center rounded-2xl text-[22px] text-white"
              style={{ background: r.tier.colour }}
              aria-hidden
            >
              ★
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-caption text-tertiary">Your tier</p>
              <p className="text-title text-primary">{r.tier.name}</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-caption text-tertiary">Points</p>
              <p className="text-title text-primary">{r.points.toLocaleString("en-IE")}</p>
            </div>
          </div>
          {r.next ? (
            <div className="flex flex-col gap-2">
              <div className="h-2 rounded-full bg-canvas">
                <div className="h-2 rounded-full bg-brand-gradient" style={{ width: `${Math.round(r.progress * 100)}%` }} />
              </div>
              <p className="text-[14px] leading-6 text-tertiary">
                {r.next.name} needs {r.toNext.join(" and ") || "one more step"}.
              </p>
            </div>
          ) : (
            <p className="text-[14px] leading-6 text-success">You’re at the top tier. Keep it up.</p>
          )}
          <dl className="grid grid-cols-3 gap-4 border-t border-canvas pt-6">
            <div>
              <dt className="text-caption text-tertiary">Placements</dt>
              <dd className="text-title text-primary">{r.placements}</dd>
            </div>
            <div>
              <dt className="text-caption text-tertiary">Average rating</dt>
              <dd className="text-title text-primary">{r.average ? `${r.average.toFixed(1)}★` : "—"}</dd>
            </div>
            <div>
              <dt className="text-caption text-tertiary">Bid tokens</dt>
              <dd className="flex items-center gap-1.5 text-title text-primary">
                <Image src="/icons/app/token.svg" alt="" width={18} height={18} />
                {state.tokens}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl bg-surface p-6 sm:p-10">
          <h2 className="text-body-medium text-strong">How you earn points</h2>
          <ul className="flex flex-col gap-3 text-[14px] leading-6 text-ink">
            <li>+{POINTS.placement} for each placement</li>
            <li>+{POINTS.star} for every star a company gives you</li>
            <li>+{POINTS.fiveStarBonus} bonus for a 5-star rating</li>
          </ul>
          <p className="text-caption text-tertiary">
            Tiers above Bronze also need a strong average rating, so placements are validated by the companies you work with.
          </p>
        </div>
      </section>

      <section className="flex max-w-[1100px] flex-col gap-4">
        <h2 className="text-body-medium text-strong">Tiers</h2>
        <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {TIERS.map((t) => {
            const unlocked = reached.includes(t);
            const claimed = state.claimedTiers.includes(t.name);
            return (
              <li
                key={t.name}
                className={`flex flex-col gap-3 rounded-2xl border p-5 ${unlocked ? "border-accent bg-surface" : "border-canvas bg-canvas"}`}
              >
                <p className="flex items-center gap-2 text-body-medium text-strong">
                  <span style={{ color: t.colour }} aria-hidden>
                    ★
                  </span>
                  {t.name}
                </p>
                <p className="text-caption text-tertiary">
                  {t.placements === 0
                    ? "Everyone starts here"
                    : `${t.placements}+ placement${t.placements === 1 ? "" : "s"}${t.rating ? `, ${t.rating.toFixed(1)}★ average` : ""}`}
                </p>
                <ul className="flex flex-col gap-1 text-[13px] leading-5 text-ink">
                  {t.perks.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                {unlocked && t.bonusTokens > 0 && (
                  <button
                    type="button"
                    disabled={claimed}
                    onClick={() => claimReward(t.name, t.bonusTokens)}
                    className="mt-auto h-9 rounded-lg bg-brand-gradient px-3 text-button text-white hover:brightness-105 disabled:bg-none disabled:bg-selected disabled:text-success"
                  >
                    {claimed ? "Tokens claimed" : `Claim ${t.bonusTokens} tokens`}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="flex max-w-[1100px] flex-col gap-4 pb-16">
        <h2 className="text-body-medium text-strong">Ratings from companies</h2>
        {rated.length === 0 ? (
          <p className="text-[14px] leading-6 text-tertiary">
            No ratings yet. Companies rate you after they hire one of your candidates.{" "}
            <Link href="/jobs" className="text-success hover:underline">
              Find a job to bid on
            </Link>
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {rated.map(({ bid, title, company }) => (
              <li key={bid.postId} className="flex flex-col gap-2 rounded-2xl bg-surface p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <Stars value={bid.rating!.stars} size={18} />
                  <span className="text-[14px] text-primary">
                    {company} · {title}
                  </span>
                </div>
                {bid.rating!.comment && <p className="text-[14px] leading-6 text-ink">“{bid.rating!.comment}”</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
