"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { JobMeta } from "@/components/jobs/job-meta";
import { shortDate } from "@/lib/contracts";
import type { JobListing } from "@/lib/jobs";
import { useJobs } from "@/lib/use-jobs";
import { type Bid, useWorkspace } from "@/lib/workspace";

type Status = "pending" | "accepted" | "hired" | "rejected";
type Filter = "all" | "pending" | "accepted" | "rejected";

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All bids" },
  { key: "pending", label: "Awaiting decision" },
  { key: "accepted", label: "Won" },
  { key: "rejected", label: "Not selected" },
];

const STATUS: Record<Status, { label: string; className: string }> = {
  pending: { label: "Awaiting decision", className: "bg-chip text-tertiary" },
  accepted: { label: "Won", className: "bg-tag text-success" },
  hired: { label: "Placed", className: "bg-selected text-success" },
  rejected: { label: "Not selected", className: "bg-red-50 text-[#5d0002]" },
};

interface Row {
  bid: Bid;
  job: JobListing;
  status: Status;
  /** Still listed on Explore Jobs, so "View job" can open it. */
  open: boolean;
}

const matches = (filter: Filter, status: Status) =>
  filter === "all" || filter === status || (filter === "accepted" && status === "hired");

function BidCard({ row }: { row: Row }) {
  const { bid, job, status, open } = row;
  const won = status === "accepted" || status === "hired";

  return (
    <article className="flex w-full flex-col gap-8 rounded-[20px] bg-surface p-6 sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Image src={job.company.logo} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg object-contain" />
          <div className="flex flex-col gap-3">
            <h2 className="text-trim text-title text-primary">{job.shortTitle}</h2>
            <p className="text-trim text-body text-ink">{job.company.name}</p>
          </div>
        </div>
        <span className={`text-trim rounded-[5px] px-[7px] py-1.5 text-[12px] leading-5 ${STATUS[status].className}`}>
          {STATUS[status].label}
        </span>
      </div>

      <div className="flex max-w-[505px] flex-wrap items-center justify-between gap-x-8 gap-y-2 text-primary">
        <JobMeta job={job} tone="light" fixedWidths />
      </div>

      <div className="flex flex-wrap items-end justify-between gap-6 border-t border-border-faint pt-6">
        <dl className="flex flex-wrap gap-x-10 gap-y-3">
          <div className="flex flex-col gap-2">
            <dt className="text-trim text-[14px] leading-6 text-tertiary">Your bid</dt>
            <dd className="text-trim text-body-medium text-primary">
              {job.currency}
              {bid.amount.toLocaleString("en-IE")}
            </dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className="text-trim text-[14px] leading-6 text-tertiary">Placed</dt>
            <dd className="text-trim text-body-medium text-primary">{shortDate(bid.placedAt)}</dd>
          </div>
        </dl>
        {won ? (
          <Link
            href={`/contracts/${job.id}`}
            className="flex h-10 items-center rounded-lg p-3 text-body-medium text-white hover:brightness-105"
            style={{ backgroundImage: "linear-gradient(-81.73deg, #74fc39 10.28%, #00a9c7 51.3%)" }}
          >
            Go to contract
          </Link>
        ) : open ? (
          <Link
            href={`/jobs?job=${encodeURIComponent(job.id)}`}
            className="flex h-10 items-center rounded-lg border border-border-accent px-4 text-body-medium text-success hover:bg-mint"
          >
            View job
          </Link>
        ) : (
          <p className="text-[14px] leading-6 text-tertiary">This job is no longer listed.</p>
        )}
      </div>
    </article>
  );
}

/** Every bid the recruiter has placed, with the company's decision. */
export default function BidsPage() {
  const { state, ready, contractFor, companyBidFor } = useWorkspace();
  const { jobs, findJob } = useJobs();
  const [filter, setFilter] = useState<Filter>("all");

  const rows = useMemo(() => {
    const list: Row[] = [];
    for (const bid of state.bids) {
      const job = findJob(bid.jobId);
      if (!job) continue;
      const contract = contractFor(bid.jobId);
      const companyBid = companyBidFor(bid.jobId);
      // Sample jobs accept straight away; company posts carry the company's decision.
      let status: Status = companyBid ? (companyBid.status as Status) : contract ? "accepted" : "pending";
      if (status === "accepted" && (contract?.payment || companyBid?.release)) status = "hired";
      list.push({ bid, job, status, open: jobs.some((j) => j.id === job.id) });
    }
    return list.sort((a, b) => b.bid.placedAt.localeCompare(a.bid.placedAt));
  }, [state.bids, jobs, findJob, contractFor, companyBidFor]);

  const shown = rows.filter((r) => matches(filter, r.status));
  const count = (f: Filter) => rows.filter((r) => matches(f, r.status)).length;

  return (
    <div className="flex flex-col px-4 py-8 lg:px-10 lg:pt-10">
      <div className="flex flex-col gap-[33px] lg:pl-1.5">
        <h1 className="text-trim text-h2 text-primary">Keep track of every bid.</h1>
        <p className="text-trim text-[16px] leading-7 tracking-[-0.1px] text-tertiary">
          See where each bid stands and pick up won ones in Contracts.
        </p>
      </div>

      <div className="mt-[51px] flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label="Filter bids" className="flex max-w-full flex-wrap gap-1 rounded-lg bg-[#f2f2f2] p-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-[14px] leading-5 ${
                filter === f.key ? "bg-surface font-medium text-primary shadow-control" : "text-tertiary hover:text-primary"
              }`}
            >
              {f.label}
              <span className="rounded bg-chip px-1.5 text-[12px] leading-5 text-tertiary">{ready ? count(f.key) : "–"}</span>
            </button>
          ))}
        </div>
        <p className="flex items-center gap-2 text-[14px] leading-6 text-tertiary">
          <Image src="/icons/app/token.svg" alt="" width={16} height={16} />
          {state.tokens} {state.tokens === 1 ? "token" : "tokens"} left
        </p>
      </div>

      <div className="mt-[17px] flex max-w-[1171px] flex-col gap-6">
        {ready && shown.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-[20px] bg-surface p-10 text-center">
            <p className="text-title text-primary">{rows.length === 0 ? "No bids yet" : "Nothing here"}</p>
            <p className="text-body text-tertiary">
              {rows.length === 0 ? "Find a role that fits and place your first bid. " : "No bids match this filter. "}
              <Link href="/jobs" className="text-success underline">
                Explore jobs
              </Link>
            </p>
          </div>
        )}
        {shown.map((r) => (
          <BidCard key={r.bid.jobId} row={r} />
        ))}
      </div>
    </div>
  );
}
