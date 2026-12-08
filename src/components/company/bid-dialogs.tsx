"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CloseX, InfoNote, Modal } from "@/components/ui/modal";
import { PartyHeader } from "@/components/ui/party-header";
import { ScootyConfirm } from "@/components/ui/scooty-dialogs";
import type { PostBid } from "@/lib/company";
import { formatMoney, type JobPost, timeAgo } from "@/lib/job-posts";
import { BidAmountLabel, RecruiterPhoto, RecruiterStats, useRecruiter } from "./recruiter-summary";

interface BidDialogProps {
  bid: PostBid;
  post: JobPost;
  onClose: () => void;
}

/** Figma frame 316 — confirm accepting a bid. */
export function AcceptBidDialog({ bid, post, others, onConfirm, onClose }: BidDialogProps & {
  /** Other pending bids, which are turned down when this one is accepted. */
  others: number;
  onConfirm: () => void;
}) {
  const { name } = useRecruiter(bid.recruiter);
  return (
    <ScootyConfirm
      title={
        <>
          Are you sure you want to accept this bid from{" "}
          <strong className="font-bold">
            {name} for {formatMoney(post.currency, bid.amount)}
          </strong>
        </>
      }
      body={others > 0 ? `Your other pending bid${others === 1 ? "" : "s"} will be turned down.` : undefined}
      confirmLabel="Confirm & Accept!"
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}

/** Not in Figma: rejecting can't be undone, so it asks first, like accepting. */
export function RejectBidDialog({ bid, onConfirm, onClose }: Omit<BidDialogProps, "post"> & { onConfirm: () => void }) {
  const { name } = useRecruiter(bid.recruiter);
  return (
    <ScootyConfirm
      title={
        <>
          Are you sure you want to reject the bid from <strong className="font-bold">{name}</strong>?
        </>
      }
      body="They won’t be able to bid on this job again."
      confirmLabel="Reject Bid"
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}

/** Figma frame 317 "Frame 845" — the bid was accepted. */
export function BidAcceptedDialog({ bid, post, onClose }: BidDialogProps) {
  const router = useRouter();
  const { name } = useRecruiter(bid.recruiter);
  return (
    <Modal labelledBy="accepted-title" onClose={onClose} dim="mid" className="max-w-[439px] gap-8 p-6 sm:p-10">
      <PartyHeader onClose={onClose} />
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-6">
          <h2 id="accepted-title" className="text-trim text-title text-primary">
            Bid Accepted!
          </h2>
          <p className="text-trim max-w-[339px] text-body-medium text-primary">
            You’ve successfully accepted {name}’s bid for {formatMoney(post.currency, bid.amount)}. The recruiter will
            start submitting candidates as soon as both parties have completed the agreement and your payment is made.
          </p>
        </div>
        <InfoNote>
          <div className="leading-[14px] font-medium">
            <p className="mb-3.5">Next Steps:</p>
            <ul className="list-disc">
              <li className="ms-[21px]">Sign Agreement</li>
            </ul>
          </div>
        </InfoNote>
      </div>
      <div className="flex justify-end">
        <Button variant="primary-sm" onClick={() => router.push(`/company/jobs/${post.id}/contract`)}>
          Sign Agreement
        </Button>
      </div>
    </Modal>
  );
}

/** Not in Figma: what "View Profile" and "View Full Bid" open. Shows only what the recruiter has provided. */
export function BidDetailsDialog({
  bid,
  post,
  onAccept,
  onReject,
  onClose,
}: BidDialogProps & {
  /** Left out once the bid can't be accepted or rejected any more. */
  onAccept?: () => void;
  onReject?: () => void;
}) {
  const info = useRecruiter(bid.recruiter);
  return (
    <Modal labelledBy="bid-details-title" onClose={onClose} dim="mid" className="max-w-[560px] gap-8 p-6 sm:p-10">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <RecruiterPhoto info={info} />
          <div className="flex min-w-0 flex-col gap-1">
            <h2 id="bid-details-title" className="text-title break-words text-strong">
              {info.name}
            </h2>
            {info.location && <p className="text-body text-tertiary">{info.location}</p>}
          </div>
        </div>
        <CloseX onClick={onClose} />
      </div>
      <RecruiterStats info={info} />
      <section className="flex flex-col gap-2">
        <h3 className="text-body-medium text-primary">About the recruiter</h3>
        <p className="max-h-60 overflow-y-auto text-small break-words whitespace-pre-line text-tertiary">
          {info.profile?.bio || "This recruiter hasn’t added a bio yet."}
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-body-medium text-primary">Their bid for {post.title}</h3>
        <BidAmountLabel bid={bid} currency={post.currency} />
        <p className="text-small text-tertiary">Sent {timeAgo(bid.placedAt)}</p>
      </section>
      {(onAccept || onReject) && (
        <div className="flex items-center justify-between">
          {onReject ? (
            <Button variant="outline-sm" onClick={onReject}>
              Reject Bid
            </Button>
          ) : (
            <span />
          )}
          {onAccept && (
            <Button variant="primary-sm" onClick={onAccept}>
              Accept Bid
            </Button>
          )}
        </div>
      )}
    </Modal>
  );
}
