"use client";

import { useState } from "react";
import { type RecruiterRating, useCompany } from "@/lib/company";

const LABELS = ["", "Poor", "Fair", "Good", "Great", "Outstanding"];

/** Stars, read-only or clickable. */
export function Stars({
  value,
  onPick,
  size = 28,
}: {
  value: number;
  onPick?: (stars: number) => void;
  size?: number;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <span className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => {
        const star = (
          <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
            <path
              d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
              fill={n <= Math.round(shown) ? "#f5b700" : "#e4e4e7"}
            />
          </svg>
        );
        return onPick ? (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n === 1 ? "" : "s"}: ${LABELS[n]}`}
            aria-pressed={n === value}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            onClick={() => onPick(n)}
            className="rounded focus-visible:outline-2 focus-visible:outline-accent"
          >
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </span>
  );
}

/** After a hire: the company rates the recruiter, which feeds the recruiter's rewards. */
export function RateRecruiter({
  postId,
  recruiter,
  rating,
}: {
  postId: string;
  recruiter: string;
  rating?: RecruiterRating;
}) {
  const { rateRecruiter } = useCompany();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");

  if (rating) {
    return (
      <section className="flex w-full max-w-[946px] flex-col gap-3 rounded-2xl bg-surface p-6">
        <h2 className="text-body-medium text-strong">You rated {recruiter}</h2>
        <div className="flex items-center gap-3">
          <Stars value={rating.stars} size={22} />
          <span className="text-[14px] text-tertiary">{LABELS[rating.stars]}</span>
        </div>
        {rating.comment && <p className="text-[14px] leading-6 text-ink">“{rating.comment}”</p>}
      </section>
    );
  }

  return (
    <section className="flex w-full max-w-[946px] flex-col gap-5 rounded-2xl bg-surface p-6 sm:p-8">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-body-medium text-strong">How did {recruiter} do?</h2>
        <p className="text-[14px] leading-6 text-tertiary">
          Your rating validates the placement and helps {recruiter} earn rewards. Other companies see the average.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Stars value={stars} onPick={setStars} />
        {stars > 0 && <span className="text-[14px] text-tertiary">{LABELS[stars]}</span>}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={300}
        rows={2}
        placeholder="Optional: what stood out?"
        aria-label="Comment"
        className="w-full max-w-[613px] rounded-lg border border-border-control p-3 text-small text-primary outline-none focus:border-accent"
      />
      <button
        type="button"
        disabled={!stars}
        onClick={() => rateRecruiter(postId, stars, comment)}
        className="h-10 w-fit rounded-lg bg-brand-gradient px-5 text-button text-white hover:brightness-105 disabled:opacity-40"
      >
        Submit rating
      </button>
    </section>
  );
}
