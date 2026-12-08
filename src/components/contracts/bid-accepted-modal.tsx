"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DotGrid, dotRows } from "@/components/ui/dot-grid";
import { CloseX, InfoNote, Modal } from "@/components/ui/modal";
import type { JobListing } from "@/lib/jobs";
import type { Contract } from "@/lib/workspace";

/** Figma frame B1 "Frame 845" — the company accepted the recruiter's bid. */
export function BidAcceptedModal({
  job,
  contract,
  onClose,
}: {
  job: JobListing;
  contract: Contract;
  onClose: () => void;
}) {
  const router = useRouter();

  return (
    <Modal labelledBy="bid-accepted-title" onClose={onClose} className="max-w-[439px] gap-8 p-6 sm:p-10">
      <div className="flex items-start justify-between">
        <span className="relative h-[95px] w-[93px]">
          <DotGrid rows={dotRows("/dashboard/dot-row-light.svg")} rowWidth={100} rowHeight={9} className="inset-0 rounded-xl" />
          <Image src="/dashboard/party-popper.svg" alt="" width={52} height={52} className="absolute top-[21px] left-5" />
        </span>
        <CloseX onClick={onClose} />
      </div>

      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-6">
          <h2 id="bid-accepted-title" className="text-title text-primary">
            Congratulations! Your Bid Has Been Accepted!
          </h2>
          <p className="text-trim text-body text-tertiary">
            Your bid for <span className="text-ink">{job.title}</span> with {job.company.name} has been
            accepted. It’s time to submit your top candidates, but first, let’s finalize the contract to get
            started.
          </p>
        </div>
        <InfoNote>
          <ul className="text-trim leading-5 font-medium">
            <li className="mb-3.5">• Bid Amount: {job.currency}{contract.amount}</li>
            <li>• Next Step: Review and sign the Scootover Contract to activate your bid.</li>
          </ul>
        </InfoNote>
      </div>

      <div className="flex items-center justify-between">
        {/* Figma shows this at 10% opacity; kept faint but legible. */}
        <Button variant="outline-sm" className="opacity-50 hover:opacity-100" onClick={onClose}>
          Complete Later
        </Button>
        <Button
          variant="primary-sm"
          onClick={() => {
            onClose();
            router.push(`/contracts/${job.id}`);
          }}
        >
          Sign Contract Now
        </Button>
      </div>
    </Modal>
  );
}
