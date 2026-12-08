"use client";

import Image from "next/image";
import { Button } from "./button";
import { CloseX, Modal } from "./modal";

/** Scooty's head and a close button, used at the top of Scooty's dialogs. */
export function ScootyHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-start justify-between">
      <Image src="/scooty/scooty-head.png" alt="" width={56} height={56} className="size-14 object-cover" />
      <CloseX onClick={onClose} />
    </div>
  );
}

/** Figma frame 316 "Frame 844" — Scooty asks before something that can't be undone. */
export function ScootyConfirm({
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  title: React.ReactNode;
  body?: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal labelledBy="scooty-confirm-title" onClose={onClose} dim="mid" className="max-w-[439px] gap-8 p-6 shadow-chat sm:p-10">
      <ScootyHeader onClose={onClose} />
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-6">
          <h2 id="scooty-confirm-title" className="text-trim text-title text-primary">
            {title}
          </h2>
          {body && <p className="text-trim text-body text-tertiary">{body}</p>}
        </div>
        <div className="flex items-center justify-between">
          <Button variant="outline-sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary-sm" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/** Figma "Frame 844" (frame 315 and the My Jobs popup) — a one-off tip from Scooty. */
export function ScootyTip({ title, body, onClose }: { title: string; body: string; onClose: () => void }) {
  return (
    <Modal
      labelledBy="scooty-tip-title"
      onClose={onClose}
      className="max-w-[439px] gap-8 p-6 shadow-chat sm:p-10 lg:absolute lg:top-[469px] lg:left-[274px]"
    >
      <ScootyHeader onClose={onClose} />
      <div className="flex flex-col gap-6">
        <h2 id="scooty-tip-title" className="text-trim text-title text-primary">
          {title}
        </h2>
        <p className="text-trim max-w-[353px] text-[16px] leading-6 text-tertiary">{body}</p>
      </div>
    </Modal>
  );
}
