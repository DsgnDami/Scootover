"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAppShell } from "@/components/app/app-shell";
import { BidSuccessModal } from "@/components/jobs/bid-success-modal";
import { JobCard } from "@/components/jobs/job-card";
import { JobDrawer } from "@/components/jobs/job-drawer";
import { BidPlacedPanel, CompanyPanel } from "@/components/jobs/side-panels";
import { useJobs } from "@/lib/use-jobs";
import { useWorkspace } from "@/lib/workspace";

/** Figma frames 243 / 264 / 265 / 267 / 269 / 271 — Explore Jobs and the bidding flow. */
export default function ExploreJobsPage() {
  const { jobs: allJobs, isCompanyPost } = useJobs();
  const { state, placeBid, bidFor, companyBidFor } = useWorkspace();
  const { setViewingJob } = useAppShell();
  const [query, setQuery] = useState("");
  // "?job=<id>" (e.g. from the Bids page) opens on that job.
  const [selectedId, setSelectedId] = useState<string | null>(useSearchParams().get("job"));
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ first: boolean } | null>(null);

  const jobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? allJobs.filter((j) => `${j.title} ${j.company.name}`.toLowerCase().includes(q)) : allJobs;
  }, [query, allJobs]);

  const selected = allJobs.find((j) => j.id === selectedId) ?? allJobs[0];
  const drawerJob = allJobs.find((j) => j.id === drawerId);
  const selectedBid = bidFor(selected.id);

  useEffect(() => {
    setViewingJob(selected);
    return () => setViewingJob(undefined);
  }, [selected, setViewingJob]);

  const openJob = (id: string) => {
    setSelectedId(id);
    setDrawerId(id);
  };

  const bid = (amount: number) => {
    if (!drawerJob) return false;
    const isUpdate = !!bidFor(drawerJob.id);
    const first = state.bids.length === 0;
    if (!placeBid(drawerJob.id, amount, isCompanyPost(drawerJob.id))) return false;
    setDrawerId(null);
    if (!isUpdate) setSuccess({ first });
    return true;
  };

  return (
    <div
      className={`flex flex-col gap-[29px] px-4 py-8 lg:pt-[85px] lg:pb-3 lg:pl-[85px] ${
        selectedBid ? "lg:pr-[53px]" : "lg:pr-[65px]"
      }`}
    >
      {/* Toolbar — Figma "Frame 1984077639" */}
      <div className="flex flex-wrap items-start gap-4">
        <label className="flex h-9 w-full items-center gap-2 rounded-lg bg-field px-3 py-1 sm:w-[313px]">
          <Image src="/icons/app/search.svg" alt="" width={15.556} height={15.556} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by job title..."
            aria-label="Search by job title"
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
        <div
          className="flex h-9 items-center gap-2 rounded-lg border border-border-soft bg-surface px-2.5 py-1.5"
          aria-label={`${state.tokens} tokens left`}
        >
          <span className="flex rounded bg-surface p-0.5">
            <Image src="/icons/app/token.svg" alt="" width={14.4} height={14.4} />
          </span>
          <span className="px-1 text-button tracking-[-0.1px] text-label">
            {state.tokens} Token{state.tokens === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {/* Column gaps account for the list's 16px shadow padding (Figma 61px / 63px). */}
      <div
        className={`flex flex-col gap-10 lg:flex-row lg:items-start ${selectedBid ? "lg:gap-[47px]" : "lg:gap-[45px]"}`}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-10 lg:-ml-4 lg:h-[calc(100dvh-254px)] lg:max-w-[722px] lg:overflow-y-auto lg:px-4 lg:py-[5px]">
          {jobs.length === 0 && (
            <p className="py-16 text-center text-small text-tertiary">No jobs match “{query}”.</p>
          )}
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              selected={job.id === selected.id}
              onSelect={() => setSelectedId(job.id)}
              onView={() => openJob(job.id)}
            />
          ))}
        </div>

        <div className="lg:sticky lg:top-4">
          {selectedBid ? (
            <BidPlacedPanel
              job={selected}
              amount={selectedBid.amount}
              status={companyBidFor(selected.id)?.status}
              onView={() => openJob(selected.id)} />
          ) : (
            <CompanyPanel job={selected} onView={() => openJob(selected.id)} />
          )}
        </div>
      </div>

      {drawerJob && (
        <JobDrawer
          key={drawerJob.id}
          job={drawerJob}
          tokens={state.tokens}
          existingBid={bidFor(drawerJob.id)?.amount}
          onBid={bid}
          readOnly={(companyBidFor(drawerJob.id)?.status ?? "pending") !== "pending"}
          onClose={() => setDrawerId(null)}
        />
      )}

      {success && (
        <BidSuccessModal first={success.first} tokens={state.tokens} onClose={() => setSuccess(null)} />
      )}
    </div>
  );
}
