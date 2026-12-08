"use client";

import Image from "next/image";
import type { JobListing } from "@/lib/jobs";
import { JobMeta } from "./job-meta";

/**
 * Figma "Frame 836 / 439–441" — job listing card.
 * The selected job is the dark card (green border on hover); others are mint
 * and reveal a quick-bid coin on hover (Figma frame 267).
 */
export function JobCard({
  job,
  selected,
  onSelect,
  onView,
}: {
  job: JobListing;
  selected: boolean;
  onSelect: () => void;
  onView: () => void;
}) {
  const dark = selected;

  return (
    <article
      onClick={onSelect}
      className={`group relative flex min-h-[216px] w-full shrink-0 cursor-pointer flex-col justify-center gap-8 rounded-[20px] p-6 ${
        dark
          ? "border-2 border-transparent bg-ink shadow-job hover:border-accent sm:p-[38px]"
          : "bg-mint transition-shadow hover:shadow-card-hover sm:p-10"
      }`}
    >
      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <Image src={job.company.logo} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg object-contain" />
          <div className="flex flex-col justify-center gap-3">
            <h3 className={`text-title ${dark ? "text-white" : "text-primary"}`}>
              <button
                type="button"
                onClick={onSelect}
                className="text-trim block text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                {job.shortTitle}
              </button>
            </h3>
            <p className={`text-trim text-body ${dark ? "text-disabled" : "text-ink"}`}>{job.company.name}</p>
          </div>
        </div>
        <div className="flex items-start gap-[92px]">
          <p className={`text-trim w-[103px] text-[14px] leading-6 ${dark ? "text-disabled" : "text-tertiary"}`}>
            Listed: {job.listed}
          </p>
          {!dark && (
            <button
              type="button"
              aria-label={`Bid on ${job.title}`}
              title="Place a bid"
              onClick={(e) => {
                e.stopPropagation();
                onView();
              }}
              className="hidden size-6 group-hover:block focus-visible:block"
            >
              <Image src="/icons/app/coins.svg" alt="" width={24} height={24} />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-5 sm:h-[60px]">
        <div
          className={`flex flex-wrap items-center gap-x-8 gap-y-2 ${
            dark ? "w-full justify-between text-white" : "max-w-[505px] justify-between text-primary"
          }`}
        >
          <JobMeta job={job} tone={dark ? "dark" : "light"} fixedWidths />
        </div>
        <span
          className={`text-trim w-fit rounded-[5px] px-[7px] py-1.5 text-[12px] leading-5 ${
            dark ? "bg-ink-soft text-disabled" : "bg-tag text-success"
          }`}
        >
          {job.category}
        </span>
      </div>

      {dark && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onView();
          }}
          className="text-trim absolute right-[38px] bottom-[38px] text-[14px] leading-6 text-accent hover:underline"
        >
          View Job
        </button>
      )}
    </article>
  );
}
