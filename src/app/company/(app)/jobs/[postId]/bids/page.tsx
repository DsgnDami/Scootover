"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  AcceptBidDialog,
  BidAcceptedDialog,
  BidDetailsDialog,
  RejectBidDialog,
} from "@/components/company/bid-dialogs";
import { BidRow } from "@/components/company/bid-row";
import { PostHeader } from "@/components/company/post-header";
import { ButtonLink } from "@/components/ui/button";
import { ScootyTip } from "@/components/ui/scooty-dialogs";
import { useCompany } from "@/lib/company";
import { bidDeadline, timeAgo } from "@/lib/job-posts";

const TIP = "bids";
const ORDER = { accepted: 0, pending: 1, rejected: 2 };

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <span className="text-small text-tertiary">{label}</span>
      <span className="flex items-center gap-2.5 text-body-medium text-primary">{children}</span>
    </p>
  );
}

/** Figma frames 314–317, 335 and 336 — review a job's bids and accept one. */
export default function PostBidsPage() {
  const { postId } = useParams<{ postId: string }>();
  const { state, ready, bids: allBids, acceptBid, rejectBid, dismissTip } = useCompany();
  const [dialog, setDialog] = useState<{ kind: "details" | "accept" | "reject" | "accepted"; recruiter: string }>();

  const post = state.posts.find((p) => p.id === postId && p.status !== "draft");
  const bids = allBids.filter((b) => b.postId === postId).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const bid = bids.find((b) => b.recruiter === dialog?.recruiter);
  const hasAccepted = bids.some((b) => b.status === "accepted");
  const pending = bids.filter((b) => b.status === "pending").length;

  if (!ready) return null;
  if (!post) {
    return (
      <div className="flex flex-col items-start gap-4 p-10">
        <p className="text-title text-primary">Job not found</p>
        <Link href="/company/jobs" className="text-success underline">
          Back to My Jobs
        </Link>
      </div>
    );
  }

  const close = () => setDialog(undefined);
  const open = (kind: NonNullable<typeof dialog>["kind"], recruiter: string) => () => setDialog({ kind, recruiter });

  return (
    <div className="mx-auto flex w-full max-w-[1106px] flex-col px-4 py-12 lg:pt-[81px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PostHeader title={post.title} backHref="/company/jobs" />
        <ButtonLink href="/company/jobs/new" variant="primary-sm" className="h-10 px-4">
          Post a New Job
        </ButtonLink>
      </div>

      <div className="mt-8 flex min-h-12 flex-wrap items-center gap-x-20 gap-y-3">
        <Fact label="Total Bids:">
          {bids.length} Bid{bids.length === 1 ? "" : "s"} Received
        </Fact>
        <Fact label="Listed:">{timeAgo(post.listedAt)}</Fact>
        <Fact label="Bid Deadline:">
          {hasAccepted ? (
            "Bid accepted"
          ) : (
            <>
              {bidDeadline(post.listedAt)}
              <span title="Aim to choose a recruiter by then. Bids stay open if you need longer." className="flex">
                <Image
                  src="/icons/app/info-green-sm.svg"
                  alt="Aim to choose a recruiter by then. Bids stay open if you need longer."
                  width={14}
                  height={14}
                />
              </span>
            </>
          )}
        </Fact>
      </div>

      <div className="mt-8 flex flex-col gap-6">
        {bids.map((b) => (
          <BidRow
            key={b.recruiter}
            bid={b}
            post={post}
            canAccept={!hasAccepted}
            onView={open("details", b.recruiter)}
            onAccept={open("accept", b.recruiter)}
            onReject={open("reject", b.recruiter)}
          />
        ))}
        {bids.length === 0 && (
          <p className="max-w-[1058px] rounded-2xl bg-surface p-10 text-center text-body text-tertiary">
            No bids yet. Recruiters can see this job in Explore Jobs while it’s active.
          </p>
        )}
      </div>

      {bids.length > 0 && !dialog && !state.seenTips.includes(TIP) && (
        <ScootyTip
          title="This is the detailed bid view."
          body="Here, you can see everything the recruiter is offering, including the services, timeline, and their past success. If this looks good, you can accept the bid!"
          onClose={() => dismissTip(TIP)}
        />
      )}

      {bid && dialog?.kind === "details" && (
        <BidDetailsDialog
          bid={bid}
          post={post}
          onAccept={bid.status === "pending" && !hasAccepted ? open("accept", bid.recruiter) : undefined}
          onReject={bid.status === "pending" ? open("reject", bid.recruiter) : undefined}
          onClose={close}
        />
      )}
      {bid && dialog?.kind === "accept" && (
        <AcceptBidDialog
          bid={bid}
          post={post}
          others={pending - 1}
          onConfirm={() => {
            acceptBid(postId, bid.recruiter);
            setDialog({ kind: "accepted", recruiter: bid.recruiter });
          }}
          onClose={close}
        />
      )}
      {bid && dialog?.kind === "reject" && (
        <RejectBidDialog
          bid={bid}
          onConfirm={() => {
            rejectBid(postId, bid.recruiter);
            close();
          }}
          onClose={close}
        />
      )}
      {bid && dialog?.kind === "accepted" && <BidAcceptedDialog bid={bid} post={post} onClose={close} />}
    </div>
  );
}
