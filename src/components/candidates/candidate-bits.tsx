"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Candidate, CandidateStatus } from "@/lib/candidates";
import { CandidatePhoto } from "./candidate-photo";

/** Availability chip (Figma status pills: green "Interviewing", grey "Available"). */
export function StatusChip({ status }: { status: CandidateStatus }) {
  const busy = status !== "Available";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-[30px] border-[0.7px] py-1.5 pr-2 pl-1.5 text-[12px] leading-[18px] font-medium ${
        busy ? "border-[#a0ffc5] bg-selected text-success" : "border-[#e7e7e7] bg-page text-primary"
      }`}
    >
      <Image src={busy ? "/icons/app/dot-green.svg" : "/icons/app/dot-status.svg"} alt="" width={6} height={6} />
      {status}
    </span>
  );
}

/** 28px framed photo used in the table and grid. */
export function SmallPhoto({ c }: { c: Candidate }) {
  return (
    <span className="relative size-7 shrink-0 overflow-hidden rounded-[5.2px] border-[1.4px] border-white bg-[#e0e0e0] shadow-[0px_7px_14px_0px_rgba(0,0,0,0.24)]">
      <CandidatePhoto c={c} sizes="28px" />
    </span>
  );
}

export type MenuAction = "track" | "withdraw" | "edit" | "shortlist" | "delete";

/**
 * Figma "Dropdown / Select" — per-candidate actions. Candidates in a hiring
 * process can be tracked but not deleted; available ones can be shortlisted.
 */
export function CandidateMenu({
  status,
  shortlisted,
  onAction,
  placement = "top-[22px] right-0",
}: {
  status: CandidateStatus;
  shortlisted: boolean;
  onAction: (a: MenuAction) => void;
  /** Where the menu opens relative to the trigger (table vs grid card). */
  placement?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const busy = status !== "Available";
  const items: { action: MenuAction; label: string; icon: string; disabled?: boolean; danger?: boolean; title?: string }[] =
    busy
      ? [
          { action: "track", label: "Track", icon: "/icons/app/link-forward.svg" },
          { action: "withdraw", label: "Withdraw", icon: "/icons/app/user-x.svg", disabled: true, title: "Withdrawing is coming soon" },
          { action: "edit", label: "Edit profile", icon: "/icons/app/pencil-green.svg" },
          { action: "delete", label: "Delete Profile", icon: "/icons/app/delete-grey.svg", disabled: true, title: "Candidates in a hiring process can’t be deleted" },
        ]
      : [
          { action: "edit", label: "Edit profile", icon: "/icons/app/pencil-green.svg" },
          { action: "shortlist", label: shortlisted ? "Remove from shortlist" : "Shortlist", icon: "/icons/app/user-list.svg" },
          { action: "delete", label: "Delete Profile", icon: "/icons/app/delete-red.svg", danger: true },
        ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Candidate actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex size-4 items-center justify-center rounded-full hover:opacity-70"
      >
        <Image src="/icons/app/more-circle.svg" alt="" width={16} height={16} className="-rotate-90" />
      </button>
      {open && (
        <div
          role="menu"
          className={`absolute z-20 flex w-[180px] ${placement} flex-col rounded-xl border border-border-soft bg-surface py-1 drop-shadow-[0px_3px_5px_rgba(0,0,0,0.04)]`}
        >
          {items.map((it) => (
            <div key={it.action} className="px-1.5 py-0.5">
              <button
                type="button"
                role="menuitem"
                disabled={it.disabled}
                title={it.title}
                onClick={() => {
                  setOpen(false);
                  onAction(it.action);
                }}
                className={`flex w-full items-center gap-1 rounded-md px-1.5 py-[11px] text-left text-[14px] leading-6 enabled:hover:bg-canvas disabled:cursor-not-allowed ${
                  it.disabled && it.action === "delete" ? "text-disabled" : "text-label"
                }`}
              >
                <span className="flex-1 px-1">{it.label}</span>
                <Image src={it.icon} alt="" width={14} height={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Figma "Frame 1984077681" — a candidate in grid view. */
export function CandidateCard({
  c,
  status,
  menu,
}: {
  c: Candidate;
  status: CandidateStatus;
  menu: React.ReactNode;
}) {
  return (
    <article className="relative flex h-60 flex-col gap-8 overflow-visible rounded-2xl border border-border-soft bg-surface p-6 shadow-[0px_22px_20px_-12px_rgba(121,215,91,0.04)]">
      <div aria-hidden className="absolute inset-x-0 top-[119px] h-[76px] bg-[#f6f6f6]" />
      <div className="relative flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <SmallPhoto c={c} />
          <div className="flex min-w-0 flex-col gap-2.5">
            <p className="text-trim truncate text-button text-label">{c.name}</p>
            <p className="text-trim truncate text-caption text-tertiary">{c.title}</p>
          </div>
        </div>
        {menu}
      </div>
      <div className="relative flex flex-col gap-8">
        <span>
          <StatusChip status={status} />
        </span>
        <div className="flex flex-col gap-3 text-caption text-tertiary">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2">
              <Image src="/icons/app/time.svg" alt="" width={12} height={12} />
              {c.experience}
            </span>
            <span className="flex items-center gap-2">
              <Image src="/icons/app/location-grey.svg" alt="" width={12} height={12} />
              {c.location}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Image src="/icons/app/contact.svg" alt="" width={12} height={12} />
            <a href={`mailto:${c.email}`} className="flex items-center gap-0.5 hover:underline">
              {c.email}
              <Image src="/icons/app/arrow-up-right.svg" alt="" width={12} height={12} />
            </a>
            <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="ml-1 hover:underline">
              {c.phone}
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
