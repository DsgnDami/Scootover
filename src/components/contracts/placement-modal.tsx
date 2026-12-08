"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { CloseX, InfoNote, Modal } from "@/components/ui/modal";
import { longDate } from "@/lib/contracts";
import type { JobListing } from "@/lib/jobs";

/** Figma frame 450 "Frame 844" — candidate hired, escrow released. */
export function PlacementModal({
  job,
  candidateName,
  amount,
  payment,
  onClose,
}: {
  job: JobListing;
  candidateName: string;
  amount: number;
  payment: { reference: string; paidAt: string };
  onClose: () => void;
}) {
  return (
    <Modal labelledBy="placement-title" onClose={onClose} className="max-w-[439px] gap-8 p-6 shadow-chat sm:p-10">
      <div className="flex items-start justify-between">
        <Image src="/scooty/scooty-head.png" alt="" width={56} height={56} className="size-14 object-cover" />
        <CloseX onClick={onClose} />
      </div>

      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-6">
          <h2 id="placement-title" className="text-title text-primary">
            Congratulations! 🎉
          </h2>
          <p className="text-trim text-[16px] leading-6 text-tertiary">
            Your candidate <span className="font-medium tracking-[-0.1px] text-primary">{candidateName}</span> has been
            officially hired by {job.company.name}.
          </p>
        </div>

        <InfoNote className="border-[rgba(0,202,78,0.15)]">
          <p className="leading-[1.3]">The payment from escrow has been successfully released to your account.</p>
          <p className="mt-3.5 leading-[1.3]">You can view the transaction details under your Earnings section.</p>
        </InfoNote>

        <div className="flex flex-col gap-6 rounded-lg border border-[rgba(0,202,78,0.15)] bg-surface p-3.5 font-medium text-success">
          <p className="text-body-medium">Escrow Transfer Summary</p>
          <div className="flex flex-col gap-3.5 text-[14px] leading-5">
            <div>Job: {job.title}</div>
            <div>Company: {job.company.name}</div>
            <div>
              Amount: {job.currency}
              {amount}
            </div>
            <div>Date: {longDate(payment.paidAt)}</div>
            <div>Reference: {payment.reference}</div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="primary-sm" onClick={onClose} title="Earnings are coming soon">
            View Earnings
          </Button>
        </div>
      </div>
    </Modal>
  );
}
