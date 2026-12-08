"use client";

import Image from "next/image";
import { useState } from "react";
import { JobDrawer } from "@/components/jobs/job-drawer";
import { Divider } from "@/components/ui/fields";
import { daysSince, shortDate } from "@/lib/contracts";
import type { JobListing } from "@/lib/jobs";
import type { Contract } from "@/lib/workspace";

/** Recruiters have three weeks from signing to place a candidate. */
const TIME_LIMIT_WEEKS = 3;

function Field({ label, children, className = "" }: { label: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex flex-col gap-6 ${className}`}>
      <div className="flex h-2.5 items-center gap-2.5 text-[14px] leading-6 whitespace-nowrap text-tertiary">{label}</div>
      <div className="text-body-medium whitespace-nowrap text-primary">{children}</div>
    </div>
  );
}

/** Figma frame 229 — contract terms at a glance. */
export function ContractOverview({ job, contract }: { job: JobListing; contract: Contract }) {
  const [viewing, setViewing] = useState(false);
  const days = contract.signedAt ? daysSince(contract.signedAt) : 0;
  const category = job.category.split(" ")[0];

  return (
    <div className="flex flex-col gap-[42px]">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-8 lg:max-w-[1155px]">
        <Field label={`Job cat: ${category}`} className="w-[117px]">
          {job.shortTitle}
        </Field>
        <Field label="Contract fee" className="w-[85px]">
          {job.currency}
          {contract.amount}
        </Field>
        <Field
          label={
            <>
              Time tracked
              <Image src="/icons/app/timer-green.svg" alt="" width={12} height={12} />
            </>
          }
          className="w-[167px]"
        >
          {days} day{days === 1 ? "" : "s"} <span className="text-[14px] leading-5 font-normal">({TIME_LIMIT_WEEKS} weeks limit)</span>
        </Field>
        <Field label={`Contract started: ${contract.signedAt ? shortDate(contract.signedAt) : "—"}`} className="w-[231px]">
          <button type="button" onClick={() => setViewing(true)} className="flex items-center gap-2.5 hover:underline">
            <Image src="/icons/app/view.svg" alt="" width={24} height={24} />
            View Job Post
          </button>
        </Field>
      </div>
      <Divider className="max-w-[1141px]" />

      {viewing && (
        <JobDrawer job={job} tokens={0} readOnly onBid={() => false} onClose={() => setViewing(false)} />
      )}
    </div>
  );
}
