"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CandidateTile, TRACK_HATCH } from "@/components/hiring/bits";
import { ResumeDialog } from "@/components/hiring/hiring-dialogs";
import { useCompany } from "@/lib/company";
import { shortDate } from "@/lib/contracts";
import { COMPANY_STAGES, companyStage, companyStageDates, isOpen } from "@/lib/hiring";
import { type HiringEntry, interviewsHref, useCollapsedRail, useHiring } from "@/lib/use-hiring";

const FILTERS: Record<string, (e: HiringEntry) => boolean> = {
  "All candidates": () => true,
  "In progress": ({ c }) => isOpen(c),
  "Kept in view": ({ c }) => isOpen(c) && !!c.kept,
  "Not moving forward": ({ c }) => !!c.rejected,
  Hired: ({ c }) => !!c.hiredAt,
};

/** Where the track's marker sits for each stage, from Figma's 792px track. */
const NODE_X = [35, 240, 390, 520, 655, 785];

/** Figma "Frame 969" — one candidate and how far they've got. */
function ProgressRow({ entry, onViewProfile }: { entry: HiringEntry; onViewProfile: () => void }) {
  const { post, c } = entry;
  const stage = companyStage(c);
  const dates = companyStageDates(c);
  const x = NODE_X[stage] ?? 0;
  const note = c.rejected ? "Not moving forward" : c.kept ? "Kept in view" : undefined;

  return (
    <li className="flex min-h-[165px] flex-col gap-8 rounded-2xl bg-surface px-5 py-5 sm:px-8 min-[90rem]:flex-row min-[90rem]:items-center min-[90rem]:justify-between">
      <div className="flex w-[251px] max-w-full shrink-0 flex-col gap-5">
        <div className="flex items-center gap-4 pt-2">
          <CandidateTile c={c.candidate} size={64} />
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            {note && (
              <span className="-mt-3 -mb-1 rounded-[5px] bg-chip px-[7px] text-[12px] leading-5 whitespace-nowrap text-tertiary">
                {note}
              </span>
            )}
            <h2 className="text-title break-words text-label">{c.candidate.name}</h2>
            <button type="button" onClick={onViewProfile} className="text-[14px] leading-6 text-success hover:underline">
              View profile
            </button>
          </div>
        </div>
        <Link
          href={c.interviews.length ? interviewsHref(post.id, c.candidate.id) : `/company/contracts/${post.id}`}
          className="flex w-fit max-w-full items-center gap-2 text-body-medium text-label hover:underline"
        >
          <span className="min-w-0 break-words">{post.title}</span>
          <Image src="/icons/app/circle-arrow-right.svg" alt="" width={12} height={12} />
        </Link>
      </div>

      <div className="min-w-0 max-[90rem]:overflow-x-auto max-[90rem]:pb-4">
        <div className="flex gap-[30px] pt-2">
          <span className="w-[55px] shrink-0 text-[14px] leading-none text-tertiary">
            Progress:
          </span>
          <div className={`relative h-[57px] w-[792px] shrink-0 ${c.rejected ? "opacity-50 grayscale" : ""}`}>
            <div aria-hidden className="absolute inset-x-0 top-px h-1.5 rounded-[3px]" style={TRACK_HATCH} />
            {stage >= 0 && (
              <>
                <div
                  aria-hidden
                  className="absolute top-0 left-0 h-[7px] rounded-l-[3px] bg-brand-gradient shadow-[0px_0px_20px_0px_rgba(0,0,0,0.06)]"
                  style={{ width: x }}
                />
                <span aria-hidden className="absolute top-[-4px] size-3.5 -translate-x-1/2" style={{ left: x }}>
                  <span className="absolute inset-[-71.43%_-142.86%_-214.29%_-142.86%]">
                    <Image src="/hiring/row-node.svg" alt="" fill />
                  </span>
                </span>
              </>
            )}
            <ol className="absolute top-[22px] flex w-full justify-between text-button whitespace-nowrap">
              {COMPANY_STAGES.map((label, i) => {
                const date = dates[i];
                return (
                  <li key={label} className={`flex flex-col gap-px ${i <= stage ? "text-success" : "text-[#b8ccb8]"}`}>
                    {label}
                    {date && <span className="text-[12px] leading-[18px] font-normal">{shortDate(date)}</span>}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </li>
  );
}

/** Figma frames 350 and 414 — every submitted candidate and their progress. */
export default function CompanyCandidatesPage() {
  const { ready } = useCompany();
  const { entries } = useHiring();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All candidates");
  const [viewing, setViewing] = useState<HiringEntry>();
  useCollapsedRail();

  if (!ready) return null;

  const words = query.trim().toLowerCase();
  const shown = entries.filter(
    (e) =>
      FILTERS[filter](e) &&
      [e.c.candidate.name, e.c.candidate.title, e.post.title].some((text) => text.toLowerCase().includes(words)),
  );

  return (
    <div className="flex flex-col px-4 py-8 lg:px-[29px] lg:pt-8">
      <Link href="/company/dashboard" aria-label="Back to dashboard" className="w-fit rounded hover:opacity-70">
        <Image src="/hiring/arrow-left-dark.svg" alt="" width={24} height={24} />
      </Link>
      <div className="mt-[30px] flex flex-col lg:pl-[53px]">
        <h1 className="text-trim text-h2 text-primary">Candidates Progress</h1>
        <div className="mt-[38px] flex flex-wrap gap-3">
          <label className="flex h-9 w-full items-center gap-2 rounded-lg bg-field px-3 focus-within:outline-2 focus-within:outline-accent sm:w-[313px]">
            <Image src="/icons/app/search.svg" alt="" width={16} height={16} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by candidate name, job title..."
              className="min-w-0 flex-1 bg-transparent text-small text-primary outline-none placeholder:text-tertiary"
            />
          </label>
          <span className="relative flex h-9 items-center gap-3 rounded-lg border border-border-faint bg-surface pr-2 pl-3.5 text-button text-strong focus-within:outline-2 focus-within:outline-accent">
            {filter === "All candidates" ? "Filters search" : filter}
            <Image src="/icons/app/sliders.svg" alt="" width={20} height={17.499} />
            <select
              aria-label="Filter candidates"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="absolute inset-0 w-full cursor-pointer opacity-0"
            >
              {Object.keys(FILTERS).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </span>
        </div>
        <ul className="mt-4 flex w-full max-w-[1228px] flex-col gap-4">
          {shown.map((e) => (
            <ProgressRow key={e.post.id + e.c.candidate.id} entry={e} onViewProfile={() => setViewing(e)} />
          ))}
          {shown.length === 0 && (
            <li className="rounded-2xl bg-surface p-10 text-center text-body text-tertiary">
              {entries.length
                ? "No candidates match your search."
                : "No candidates yet. They’ll appear here once a recruiter submits them."}
            </li>
          )}
        </ul>
      </div>
      {viewing && <ResumeDialog c={viewing.c} onClose={() => setViewing(undefined)} />}
    </div>
  );
}
