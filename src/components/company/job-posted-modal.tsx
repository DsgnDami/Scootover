"use client";

import { Modal } from "@/components/ui/modal";
import { PartyHeader } from "@/components/ui/party-header";

/** Figma frame 373 "Frame 845" — confirmation after publishing, or after editing a live job. */
export function JobPostedModal({ updated, onClose }: { updated?: boolean; onClose: () => void }) {
  return (
    <Modal labelledBy="job-posted-title" onClose={onClose} className="max-w-[439px] gap-8 p-6 sm:p-10">
      <PartyHeader onClose={onClose} />
      <div className="flex flex-col gap-6">
        <h2 id="job-posted-title" className="text-trim text-title text-primary">
          {updated ? "Your job has been updated!" : "Congrats, Your job has been posted!"}
        </h2>
        <p className="text-trim text-body-medium text-primary">
          {updated ? "Recruiters will see your changes." : "Recruiters will start bidding soon."}
        </p>
      </div>
    </Modal>
  );
}
