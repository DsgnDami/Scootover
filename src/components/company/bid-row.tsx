"use client";

import { ButtonLink, Button } from "@/components/ui/button";
import { ActionMenu, type MenuItem } from "@/components/ui/action-menu";
import { isAgreementActive, isPaymentDue, type PostBid } from "@/lib/company";
import { type JobPost, timeAgo } from "@/lib/job-posts";
import { BidAmountLabel, RecruiterPhoto, RecruiterStats, useRecruiter } from "./recruiter-summary";

/** Where an accepted bid has got to, and the company's next action on it. */
function agreementStep(bid: PostBid, name: string): { status: string; action: string } {
  if (isAgreementActive(bid)) return { status: "Agreement active", action: "View Agreement" };
  if (isPaymentDue(bid)) return { status: "Payment due", action: "Make Payment" };
  if (!bid.companySigned) return { status: "Your signature needed", action: "Sign Agreement" };
  return { status: `Waiting for ${name} to sign`, action: "View Agreement" };
}

/** Figma "Frame 1003" — one bid on a job. */
export function BidRow({
  bid,
  post,
  canAccept,
  onView,
  onAccept,
  onReject,
}: {
  bid: PostBid;
  post: JobPost;
  canAccept: boolean;
  onView: () => void;
  onAccept: () => void;
  onReject: () => void;
}) {
  const info = useRecruiter(bid.recruiter);
  const step = bid.status === "accepted" ? agreementStep(bid, info.name) : undefined;
  const status = step?.status ?? (bid.status === "rejected" ? "Not selected" : undefined);

  const items: MenuItem[] = [
    ...(bid.status === "pending" && canAccept
      ? [{ label: "Accept Bid", icon: "/bids/check.svg", run: onAccept }]
      : []),
    ...(bid.status === "pending" ? [{ label: "Reject Bid", run: onReject }] : []),
    { label: "View Recruiter Profile", run: onView },
  ];

  return (
    <article className="flex w-full max-w-[1058px] flex-col gap-6 rounded-2xl bg-surface p-6 sm:p-8 lg:min-h-[163px] lg:flex-row lg:justify-between">
      <div className="flex min-w-0 items-start gap-4">
        <RecruiterPhoto info={info} />
        <div className="flex min-w-0 flex-col gap-[25px]">
          <div className="flex flex-wrap items-start gap-x-8 gap-y-3">
            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-wrap items-start gap-x-[31px] gap-y-2">
                <h2 className="text-trim text-title break-words text-strong">{info.name}</h2>
                <button
                  type="button"
                  onClick={onView}
                  className="-mt-px flex h-4 items-center rounded-[5px] border border-border-accent px-[5px] text-caption whitespace-nowrap text-success hover:bg-mint-light"
                >
                  View Profile
                </button>
              </div>
              {info.location && <p className="text-trim text-body text-tertiary">{info.location}</p>}
            </div>
            <div className="lg:-mt-[5px]">
              <BidAmountLabel bid={bid} currency={post.currency} />
            </div>
          </div>
          <RecruiterStats info={info} />
        </div>
      </div>

      <div className="flex shrink-0 flex-col justify-between gap-4 lg:items-end">
        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          {status && (
            <span
              className={`rounded-[5px] px-[7px] text-[12px] leading-5 ${
                step ? "bg-tag text-success" : "bg-chip text-tertiary"
              }`}
            >
              {status}
            </span>
          )}
          <p className="text-[14px] leading-5 tracking-[-0.1px] text-strong">Bid sent: {timeAgo(bid.placedAt)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 whitespace-nowrap sm:gap-x-10">
          {step && (
            <ButtonLink href={`/company/jobs/${post.id}/contract`} variant="primary-sm">
              {step.action}
            </ButtonLink>
          )}
          <Button variant="soft-sm" onClick={onView}>
            View Full Bid
          </Button>
          {/* Kept on the right so the menu, which opens leftwards, stays on screen. */}
          <div className="ml-auto lg:ml-0">
            <ActionMenu label={`Actions for ${info.name}’s bid`} items={items} />
          </div>
        </div>
      </div>
    </article>
  );
}
