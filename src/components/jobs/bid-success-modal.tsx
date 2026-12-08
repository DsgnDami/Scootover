"use client";

import Image from "next/image";
import { useEffect } from "react";
import { DotGrid, dotRows } from "@/components/ui/dot-grid";

/** Figma frame 271 "Frame 845" — confirmation after a bid is sent. */
export function BidSuccessModal({
  first,
  tokens,
  onClose,
}: {
  /** First bid ever gets the celebratory copy from the design. */
  first: boolean;
  tokens: number;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/[0.14]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bid-success-title"
        className="relative flex w-full max-w-[439px] flex-col gap-8 rounded-[20px] bg-surface p-6 sm:p-10"
      >
        <div className="flex items-start justify-between">
          <span className="relative h-[95px] w-[93px]">
            <DotGrid rows={dotRows("/dashboard/dot-row-light.svg")} rowWidth={100} rowHeight={9} className="inset-0 rounded-xl" />
            <Image
              src="/dashboard/party-popper.svg"
              alt=""
              width={52}
              height={52}
              className="absolute top-[21px] left-5"
            />
          </span>
          <button type="button" onClick={onClose} aria-label="Close" className="size-[10.607px]" autoFocus>
            <Image src="/icons/app/close-sm.svg" alt="" width={10.607} height={10.607} />
          </button>
        </div>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-6">
            <h2 id="bid-success-title" className="text-trim text-title text-primary">
              Congratulations!
            </h2>
            <p className="text-trim text-body text-tertiary">
              {first
                ? "You’ve successfully sent your first bid on Scootover! Great job taking that first step towards landing an exciting opportunity."
                : "Your bid has been sent. We’ll let you know as soon as the company responds."}
            </p>
          </div>
          <div className="flex items-start gap-2.5 rounded-lg bg-mint-light p-3.5">
            <span className="relative size-6 shrink-0 overflow-clip">
              <span className="absolute inset-[5%]">
                <Image src="/icons/app/token-lg.svg" alt="" fill />
              </span>
            </span>
            <p className="text-trim max-w-[286px] text-button text-success">
              You’ve used 1 token for this bid. Your current token balance is {tokens} token
              {tokens === 1 ? "" : "s"}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
