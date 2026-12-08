"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Divider } from "@/components/ui/fields";
import { DotGrid } from "@/components/ui/dot-grid";
import { type JobListing, minimumBid } from "@/lib/jobs";
import { JobMeta } from "./job-meta";

/** The popover's dot grid cycles through 7 strip variants, then repeats. */
const SMALL_DOT_ROWS = Array.from(
  { length: 11 },
  (_, i) => `/dashboard/dots-sm-${i % 7}.svg`,
);

/** Figma frame 269 — warning when a bid is under the platform floor. */
function BidFloorPopover({
  job,
  onClose,
}: {
  job: JobListing;
  onClose: () => void;
}) {
  const min = minimumBid(job);
  return (
    <div
      role="alert"
      className="absolute top-[66px] left-0 z-10 flex flex-col gap-3 rounded-[20px] bg-surface p-6 shadow-hover sm:left-[220px]"
    >
      <div className="flex items-start justify-between">
        <span className="relative flex h-[42.857px] w-10 items-center justify-center overflow-clip">
          <span className="relative h-[67.857px] w-[66.429px] shrink-0">
            <DotGrid
              rows={SMALL_DOT_ROWS}
              rowWidth={71.4286}
              rowHeight={6.42857}
              className="inset-0 rounded-[8.571px]"
            />
            <Image
              src="/icons/app/alert.svg"
              alt=""
              width={22.857}
              height={22.857}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            />
          </span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          className="size-[10.607px]"
        >
          <Image
            src="/icons/app/close-sm.svg"
            alt=""
            width={10.607}
            height={10.607}
          />
        </button>
      </div>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <p className="text-trim text-button whitespace-nowrap text-primary">
            That’s under the floor for this role
          </p>
          <p className="text-trim w-[241px] text-[14px] leading-[1.3] text-tertiary">
            Bids below the platform minimum won’t reach {job.company.name}
          </p>
        </div>
        <p className="text-trim text-[12px] leading-[1.3] whitespace-nowrap text-tertiary">
          Minimum is 10% of salary - {job.currency}
          {min.toLocaleString("en-IE")} for {job.currency}
          {Math.round(job.salary / 1000)}k role
        </p>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-6">
      <h3 className="text-trim text-body-medium text-strong">{title}</h3>
      <div className="text-trim text-[14px] leading-6 text-tertiary">
        {children}
      </div>
    </section>
  );
}

const Bullets = ({ items }: { items: string[] }) => (
  <ul>
    {items.map((t, i) => (
      <li key={i} className="relative pl-3">
        <span aria-hidden className="absolute left-0">
          •
        </span>
        {t}
      </li>
    ))}
  </ul>
);

/** Bulleted section, left out when a company post doesn't have one. */
function BulletSection({ title, items }: { title: string; items?: string[] }) {
  return items?.length ? (
    <Section title={title}>
      <Bullets items={items} />
    </Section>
  ) : null;
}

/**
 * Figma frames 265 / 269 — full job post in a right-hand drawer, with the bid form.
 * `onBid` returns false when the bid could not be placed (no tokens left).
 */
export function JobDrawer({
  job,
  tokens,
  existingBid,
  onBid,
  onClose,
  readOnly,
}: {
  job: JobListing;
  tokens: number;
  existingBid?: number;
  onBid: (amount: number) => boolean;
  onClose: () => void;
  /** Show the post only (e.g. from a signed contract), without the bid form. */
  readOnly?: boolean;
}) {
  const [amount, setAmount] = useState("");
  const [underFloor, setUnderFloor] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(/[^\d.]/g, ""));
    if (!value) return;
    if (value < minimumBid(job)) {
      setUnderFloor(true);
      return;
    }
    onBid(value);
  };

  const outOfTokens = tokens < 1 && existingBid === undefined;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-drawer-title"
    >
      <button
        type="button"
        aria-label="Close job"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/[0.68]"
      />
      <div className="absolute inset-y-0 right-0 w-full max-w-[768px] overflow-y-auto bg-surface">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close job"
          className="absolute top-7 left-4 sm:left-[27.75px]"
        >
          <Image
            src="/icons/app/collapse.svg"
            alt=""
            width={28.5}
            height={28}
          />
        </button>

        <div className="flex flex-col gap-[75px] px-4 pt-[72px] pb-10 sm:mr-[29px] sm:ml-[94px] sm:px-0 sm:pt-7">
          <div className="flex max-w-[574px] flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              {job.company.mark && (
                <Image src={job.company.mark} alt="" width={24} height={24} className="size-6 object-contain" />
              )}
              <p className="text-trim text-title text-ink">
                {job.company.name}
              </p>
              <span className="text-trim rounded-[5px] border border-border-accent px-1.5 py-1 text-caption text-success">
                About {job.company.name}
              </span>
            </div>
            <p className="text-trim text-[14px] leading-6 text-tertiary">
              Listed: {job.listed}
            </p>
          </div>

          <div className="flex flex-col gap-[50px]">
            <div className="flex flex-col gap-[21px]">
              <h2
                id="job-drawer-title"
                className="text-trim text-h2 text-strong"
              >
                {job.title}
              </h2>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-primary">
                <JobMeta job={job} tone="detail" withEmployment />
              </div>
            </div>

            <div className="relative flex flex-col gap-[38px]">
              {!readOnly && (
                <form
                  onSubmit={submit}
                  className="flex flex-wrap items-end gap-4"
                >
                  <input
                    inputMode="numeric"
                    aria-label="Bid amount"
                    placeholder="Enter Bid Amount"
                    value={amount}
                    disabled={outOfTokens}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setUnderFloor(false);
                    }}
                    className={`h-12 w-[194px] rounded-[10px] border bg-surface px-4 text-[14px] leading-6 text-primary shadow-control outline-none placeholder:text-placeholder focus:border-tertiary disabled:opacity-50 ${
                      amount ? "border-tertiary" : "border-border-control"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={outOfTokens || !amount}
                    className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-gradient px-5 py-3 text-body-medium whitespace-nowrap text-white shadow-input enabled:hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="text-trim">
                      {existingBid !== undefined ? "Update Bid" : "Send Bid"}
                    </span>
                    <Image
                      src="/icons/app/paper-plane.svg"
                      alt=""
                      width={16}
                      height={16}
                    />
                  </button>
                  {outOfTokens && (
                    <p className="w-full text-caption text-tertiary">
                      You’re out of tokens, so you can’t place new bids.
                    </p>
                  )}
                  {existingBid !== undefined && (
                    <p className="w-full text-caption text-tertiary">
                      You bid {existingBid} on this role. Updating it doesn’t
                      use another token.
                    </p>
                  )}
                </form>
              )}

              {underFloor && (
                <BidFloorPopover
                  job={job}
                  onClose={() => setUnderFloor(false)}
                />
              )}

              <div className="flex flex-col gap-[42px]">
                <Divider className="max-w-[580px]" />
                <div className="flex max-w-[562px] flex-col gap-[54px]">
                  <Section title="About the role">
                    {job.about.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </Section>
                  <BulletSection title="Key Responsibilities:" items={job.responsibilities} />
                  <BulletSection title="Qualifications:" items={job.qualifications} />
                  <BulletSection title="Skills:" items={job.skills} />
                  <BulletSection title="Benefits:" items={job.benefits} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
