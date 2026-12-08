"use client";

import Image from "next/image";
import { useEffect } from "react";

const DIMS = { light: "bg-black/[0.14]", mid: "bg-black/30", dark: "bg-black/[0.68]" };

/**
 * Centred dialog over a dimmed page. Figma uses three dims: "light" (black 14%)
 * for tips and confirmations, "mid" (30%) for bid decisions and "dark" (68%)
 * for focused tasks like signing.
 */
export function Modal({
  labelledBy,
  onClose,
  dim = "light",
  className = "",
  children,
}: {
  labelledBy: string;
  onClose: () => void;
  dim?: keyof typeof DIMS;
  className?: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className={`fixed inset-0 cursor-default ${DIMS[dim]}`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`relative flex w-full flex-col rounded-[20px] bg-surface ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

/** The small grey × used in Figma dialogs (10.6px). */
export function CloseX({ onClick, label = "Close" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="size-[10.607px] shrink-0">
      <Image src="/icons/app/close-sm.svg" alt="" width={10.607} height={10.607} />
    </button>
  );
}

/** Green info note (Figma "information-2-fill" callout). */
export function InfoNote({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex items-start gap-2.5 rounded-lg border border-mint-light bg-mint-light p-3.5 ${className}`}>
      <Image src="/icons/app/info-green.svg" alt="" width={16} height={16} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1 text-[14px] text-success">{children}</div>
    </div>
  );
}
