"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { CandidatePhoto } from "@/components/candidates/candidate-photo";
import { type Candidate, MAX_RELEASED } from "@/lib/candidates";
import { useWorkspace } from "@/lib/workspace";

/** Figma frame 230 — nothing released yet. */
export function ReleaseEmptyState({ onStart }: { onStart: () => void }) {
  return (
    <div className="mx-auto mt-16 flex w-full max-w-[450px] flex-col items-center gap-[51px] text-center lg:mt-[121px]">
      <div className="flex flex-col gap-6 tracking-[-0.1px]">
        <h3 className="text-title text-strong">You haven’t submitted any candidates yet</h3>
        <p className="text-trim text-[16px] leading-7 text-tertiary">Select up to {MAX_RELEASED} candidates to release</p>
      </div>
      <button
        type="button"
        onClick={onStart}
        className="flex h-[60px] items-center justify-center rounded-xl bg-brand-gradient px-7 py-4 text-[18px] leading-5 font-medium tracking-[-0.1px] text-white shadow-input hover:brightness-105"
      >
        Start Releasing Candidates
      </button>
    </div>
  );
}

/** Small rounded candidate photo with the white frame used in tables and chips. */
function Photo({ c, size }: { c: Candidate; size: 28 | 32 }) {
  return (
    <span
      className={`relative shrink-0 overflow-hidden bg-[#e0e0e0] ${
        size === 28 ? "size-7 rounded-[4.2px] border-[1.4px] border-white shadow-[0px_7px_14px_0px_rgba(0,0,0,0.24)]" : "size-8 rounded-[3.2px]"
      }`}
    >
      <CandidatePhoto c={c} sizes="32px" />
    </span>
  );
}

/** Figma frame 458 — a selected candidate, ready to release. */
function SelectedChip({ c, onRemove }: { c: Candidate; onRemove: () => void }) {
  return (
    <div className="relative h-[60px] w-[239px] shrink-0">
      <div className="absolute top-0 left-0 rounded-2xl border border-dashed border-[#c7c7c7] bg-[#e8e8e8] p-1">
        <div className="flex w-[220px] rotate-[0.25deg] items-center gap-3 overflow-clip rounded-lg bg-primary p-1.5 shadow-job">
          <Photo c={c} size={32} />
          <span className="text-body-medium text-white">{c.name}</span>
        </div>
      </div>
      <button type="button" onClick={onRemove} aria-label={`Remove ${c.name}`} className="absolute top-0 left-[215px] size-6">
        <Image src="/icons/app/x-circle-red.svg" alt="" width={24} height={24} />
      </button>
    </div>
  );
}

/** Shares of the table width, so every column fits without scrolling on laptop screens. */
const COLUMNS = [
  { label: "Candidate - Job title", w: "24%", pl: true },
  { label: "Experience", w: "12%" },
  { label: "Location", w: "14%" },
  { label: "Contact", w: "27%" },
  { label: "Status", w: "13%" },
  { label: "Actions", w: "96px" },
];

/** Figma frames 508 / 458 — search the pool and pick up to three candidates. */
export function CandidatePicker({ onRelease }: { onRelease: (ids: string[]) => void }) {
  const { candidates } = useWorkspace();
  const findCandidate = (id: string) => candidates.find((c) => c.id === id);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const full = selected.length >= MAX_RELEASED;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? candidates.filter((c) => `${c.name} ${c.title} ${c.location}`.toLowerCase().includes(q)) : candidates;
  }, [query, candidates]);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < MAX_RELEASED ? [...s, id] : s));

  return (
    <div className="flex flex-col gap-[35px]">
      <h3 className="text-title text-primary">Search Candidate and Select up to {MAX_RELEASED} Candidates</h3>

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-wrap items-start gap-4 sm:gap-8">
            <label className="flex h-9 w-full items-center gap-2 rounded-lg bg-[#f5f5f5] px-3 py-1 sm:w-[340px]">
              <Image src="/icons/app/search.svg" alt="" width={15.556} height={15.556} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search candidates by name, location, or title"
                aria-label="Search candidates"
                className="w-full bg-transparent px-1 text-[14px] leading-6 text-primary outline-none placeholder:text-tertiary"
              />
            </label>
            <button
              type="button"
              title="Filters are coming soon"
              className="flex h-9 items-center gap-2 rounded-lg border border-border-soft bg-surface px-2.5 py-1.5"
            >
              <span className="px-1 text-button tracking-[-0.1px] text-label">Filter search</span>
              <Image src="/icons/app/sliders.svg" alt="" width={20} height={17.499} />
            </button>
            <div className="flex h-9 items-center gap-4 rounded-lg border border-border-soft bg-page py-1.5 pr-1 pl-3">
              <span className="text-button tracking-[-0.1px] text-label">Display</span>
              <span className="flex items-center gap-1">
                <span className="flex rounded-lg border border-border-soft bg-surface p-1.5" aria-label="List view (selected)">
                  <Image src="/icons/app/list-view.svg" alt="" width={16} height={16} />
                </span>
                <span className="flex p-1.5 opacity-60" title="Grid view is coming soon">
                  <Image src="/icons/app/grid.svg" alt="" width={16} height={16} />
                </span>
              </span>
            </div>
          </div>
          <Button variant="soft-sm" title="Adding candidates is coming soon">
            Add New Candidate
            <Image src="/icons/app/add-circle.svg" alt="" width={14} height={14} />
          </Button>
        </div>

        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-6 p-2.5">
            <div className="flex flex-wrap items-center gap-4">
              {selected.map((id) => {
                const c = findCandidate(id);
                return c ? <SelectedChip key={id} c={c} onRemove={() => toggle(id)} /> : null;
              })}
            </div>
            <Button variant="primary-sm" onClick={() => onRelease(selected)}>
              Release Candidate{selected.length === 1 ? "" : "s"}
              <Image src="/icons/app/rocket-launch-white.svg" alt="" width={16} height={16} />
            </Button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] table-fixed border-collapse text-left text-[14px] leading-6 lg:min-w-0 lg:max-w-[1158px] [&_td]:py-2 [&_td]:pr-3 [&_th]:pr-3">
            <thead>
              <tr className="h-8 bg-[#f4f4f4] text-disabled">
                {COLUMNS.map((col) => (
                  <th key={col.label} scope="col" className={`font-normal ${col.pl ? "pl-3" : ""}`} style={{ width: col.w }}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-primary">
              {rows.map((c) => {
                const isSelected = selected.includes(c.id);
                return (
                  <tr key={c.id} className="h-14">
                    <td className="pl-3">
                      <span className="flex items-center gap-3">
                        <Photo c={c} size={28} />
                        <span className="flex flex-col gap-2.5">
                          <span className="text-trim text-button text-label">{c.name}</span>
                          <span className="text-trim text-caption text-tertiary">{c.title}</span>
                        </span>
                      </span>
                    </td>
                    <td>{c.experience}</td>
                    <td>{c.location}</td>
                    <td>
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <a href={`mailto:${c.email}`} className="flex min-w-0 items-center gap-0.5 break-all hover:underline">
                          {c.email}
                          <Image src="/icons/app/arrow-up-right.svg" alt="" width={12} height={12} />
                        </a>
                        <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="whitespace-nowrap hover:underline">
                          {c.phone}
                        </a>
                      </span>
                    </td>
                    <td>
                      <span className="inline-flex items-center gap-2 rounded-[30px] border-[0.7px] border-[#e7e7e7] bg-page py-1.5 pr-2 pl-1.5 text-[12px] leading-[18px] font-medium">
                        <Image src="/icons/app/dot-status.svg" alt="" width={6} height={6} />
                        {c.available ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggle(c.id)}
                        disabled={!isSelected && full}
                        aria-pressed={isSelected}
                        aria-label={`${isSelected ? "Remove" : "Add"} ${c.name}`}
                        className={`flex h-9 items-center rounded-lg border px-3.5 py-2 text-button shadow-[0px_1px_1px_rgba(16,24,40,0.05)] disabled:cursor-not-allowed disabled:opacity-40 ${
                          isSelected
                            ? "border-[rgba(202,0,3,0.19)] text-[#5d0002] hover:bg-red-50"
                            : "border-border-accent text-success enabled:hover:bg-mint-light"
                        }`}
                      >
                        {isSelected ? "Remove" : "Add"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <p className="py-10 text-center text-small text-tertiary">No candidates match “{query}”.</p>}
        </div>
      </div>
    </div>
  );
}

/** Figma frame 459 — candidates released to the company. */
export function ReleasedModal({
  count,
  company,
  onTrack,
  onClose,
}: {
  count: number;
  company: string;
  onTrack: () => void;
  onClose: () => void;
}) {
  return (
    <Modal labelledBy="released-title" onClose={onClose} className="max-w-[439px] gap-8 p-6 sm:p-10">
      <div className="flex flex-col gap-6">
        <h2 id="released-title" className="text-title text-primary">
          Superb! 🎉
        </h2>
        <p className="text-body text-tertiary">
          You have successfully released {count} candidate{count === 1 ? "" : "s"} to {company}. Here comes the
          interesting part!
        </p>
      </div>
      <div className="flex items-center justify-between">
        <Button variant="outline-sm" className="opacity-50 hover:opacity-100" onClick={onClose}>
          Complete Later
        </Button>
        <Button variant="primary-sm" onClick={onTrack}>
          Track Candidates Progress
        </Button>
      </div>
    </Modal>
  );
}
