"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { JobMeta } from "@/components/jobs/job-meta";
import { shortDate } from "@/lib/contracts";
import { useJobs } from "@/lib/use-jobs";
import { type Contract, useWorkspace } from "@/lib/workspace";

type Tab = "active" | "closed";

/** A contract is closed once its candidate has been placed. */
const isClosed = (c: Contract) => c.released.some((p) => p.stage === 5);

/** Figma "Component 22" — one contract in the list. */
function ContractCard({ contract }: { contract: Contract }) {
  const { findJob } = useJobs();
  const job = findJob(contract.jobId);
  if (!job) return null;
  const signed = Boolean(contract.signedAt);

  return (
    <article className="flex min-h-[216px] w-full flex-col justify-center gap-8 rounded-[20px] bg-surface p-6 sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Image src={job.company.logo} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg object-contain" />
          <div className="flex flex-wrap items-start gap-x-[58px] gap-y-3">
            <div className="flex flex-col gap-3">
              <h2 className="text-trim text-title text-primary">{job.shortTitle}</h2>
              <p className="text-trim text-body text-ink">{job.company.name}</p>
            </div>
            <span className="text-trim rounded-[5px] bg-tag px-[7px] py-1.5 text-[12px] leading-5 text-success">{job.category}</span>
          </div>
        </div>
        <p className="text-right text-[14px] leading-6 text-strong">
          {signed ? `Contract started: ${shortDate(contract.signedAt as string)}` : "Awaiting your signature"}
        </p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-[505px] flex-1 flex-wrap items-center justify-between gap-x-8 gap-y-2 text-primary">
          <JobMeta job={job} tone="light" fixedWidths />
        </div>
        <Link
          href={`/contracts/${job.id}`}
          className="flex h-10 items-center rounded-lg p-3 text-body-medium text-white hover:brightness-105"
          style={{ backgroundImage: "linear-gradient(-81.73deg, #74fc39 10.28%, #00a9c7 51.3%)" }}
        >
          {signed ? "See contract activities" : "Review & sign contract"}
        </Link>
      </div>
    </article>
  );
}

/** Figma frame 228 — "Monitor everything with contracts." */
export default function ContractsPage() {
  const { state, ready } = useWorkspace();
  const [tab, setTab] = useState<Tab>("active");
  const contracts = state.contracts.filter((c) => (tab === "closed" ? isClosed(c) : !isClosed(c)));

  return (
    <div className="flex flex-col px-4 py-8 lg:px-10 lg:pt-10">
      <div className="flex flex-col gap-[33px] lg:pl-1.5">
        <h1 className="text-trim text-h2 text-primary">Monitor everything with contracts.</h1>
        <p className="text-trim text-[16px] leading-7 tracking-[-0.1px] text-tertiary">
          Contracts, candidates tracking and management.
        </p>
      </div>

      <div role="tablist" aria-label="Contracts" className="mt-[51px] flex w-full items-center sm:w-fit">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "active"}
          onClick={() => setTab("active")}
          className={`flex w-1/2 items-center gap-2 rounded-l-lg p-2 sm:w-[184px] ${tab === "active" ? "bg-surface" : "bg-[#f2f2f2] py-[15px]"}`}
        >
          {tab === "active" && (
            <span className="flex size-6 items-center justify-center rounded bg-selected p-1">
              <Image src="/icons/app/activity.svg" alt="" width={16} height={16} />
            </span>
          )}
          <span
            className={`w-full px-1 text-[16px] ${tab === "active" ? "text-left leading-5 font-medium tracking-[-0.1px] text-primary" : "leading-[1.3] text-tertiary"}`}
          >
            Active contracts
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "closed"}
          onClick={() => setTab("closed")}
          className={`flex w-1/2 items-center gap-2 rounded-r-lg p-2 sm:w-[184px] ${tab === "closed" ? "bg-surface" : "bg-[#f2f2f2] px-2.5 py-[15px]"}`}
        >
          {tab === "closed" && (
            <span className="flex size-6 items-center justify-center rounded bg-selected p-1">
              <Image src="/icons/app/activity.svg" alt="" width={16} height={16} />
            </span>
          )}
          <span
            className={`w-full px-1 text-[16px] ${tab === "closed" ? "text-left leading-5 font-medium tracking-[-0.1px] text-primary" : "text-center leading-[1.3] text-tertiary"}`}
          >
            Closed contracts
          </span>
        </button>
      </div>

      <div className="mt-[17px] flex max-w-[1171px] flex-col gap-6">
        {ready && contracts.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-[20px] bg-surface p-10 text-center">
            <p className="text-title text-primary">{tab === "active" ? "No active contracts yet" : "No closed contracts yet"}</p>
            {tab === "active" && (
              <p className="text-body text-tertiary">
                Win a bid to start one.{" "}
                <Link href="/jobs" className="text-success underline">
                  Explore jobs
                </Link>
              </p>
            )}
          </div>
        )}
        {contracts.map((c) => (
          <ContractCard key={c.jobId} contract={c} />
        ))}
      </div>
    </div>
  );
}
