"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RecruiterPhoto, useRecruiter } from "@/components/company/recruiter-summary";
import { ActionMenu } from "@/components/ui/action-menu";
import { ButtonLink } from "@/components/ui/button";
import { useCompany } from "@/lib/company";
import { shortDate } from "@/lib/contracts";
import { formatMoney } from "@/lib/job-posts";
import { type Hiring, useHiring } from "@/lib/use-hiring";

const TABS = [
  ["active", "Active Jobs"],
  ["closed", "Closed Jobs"],
] as const;

function Stat({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <p className="flex items-center gap-2.5">
        {icon}
        <span className="text-trim block text-small whitespace-nowrap text-primary">{label}</span>
      </p>
      <p className="text-body-medium break-words text-primary xl:leading-none">{children}</p>
    </div>
  );
}

function ContractRow({ post, bid }: Hiring) {
  const router = useRouter();
  const recruiter = useRecruiter(bid.recruiter);
  const agreement = `/company/jobs/${post.id}/contract`;
  const hasCandidates = bid.candidates.length > 0;

  return (
    <article className="relative grid w-full max-w-[1076px] grid-cols-1 items-end gap-x-6 gap-y-8 rounded-2xl bg-surface p-6 sm:grid-cols-2 sm:p-10 min-[90rem]:min-h-[138px] min-[90rem]:grid-cols-[220px_140px_190px_170px_1fr_20px] min-[90rem]:gap-0">
      <div className="flex flex-col items-start gap-5 self-center pr-8 sm:col-span-full min-[90rem]:col-span-1 min-[90rem]:pr-4">
        <h2 className="text-trim text-title break-words text-primary">{post.title}</h2>
        <span className="rounded-[5px] bg-[#f0fbec] px-[7px] text-[12px] leading-5 text-success">{post.field}</span>
      </div>
      <Stat icon={<Image src="/bids/coin.svg" alt="" width={16} height={16} />} label="Bid Amount">
        {formatMoney(post.currency, bid.amount)}
      </Stat>
      <Stat
        icon={
          <span className="relative flex h-[15.4px] w-4 shrink-0 overflow-hidden rounded-[3px] border-[1.8px] border-highlight [&>span]:absolute [&>span]:inset-0 [&>span]:size-full [&>span]:rounded-none">
            <RecruiterPhoto info={recruiter} />
          </span>
        }
        label="Recruiter"
      >
        {recruiter.name}
      </Stat>
      <Stat icon={<Image src="/hiring/cal-contract.svg" alt="" width={16} height={16} />} label="Contract Started">
        {bid.payment ? shortDate(bid.payment.paidAt) : "Not yet"}
      </Stat>
      <div className="sm:col-span-full min-[90rem]:col-span-1">
        {hasCandidates ? (
          <ButtonLink href={`/company/contracts/${post.id}`} variant="soft-sm" className="whitespace-nowrap">
            View Candidates
            {!bid.candidatesSeen && <Image src="/hiring/dot-orange.svg" alt="New" width={6} height={6} />}
          </ButtonLink>
        ) : bid.payment ? (
          <p className="text-small text-tertiary">Waiting for candidates</p>
        ) : (
          <ButtonLink href={agreement} variant="soft-sm" className="whitespace-nowrap">
            Finish agreement
          </ButtonLink>
        )}
      </div>
      <div className="max-[90rem]:absolute max-[90rem]:top-6 max-[90rem]:right-6">
        <ActionMenu
          label={`Actions for ${post.title}`}
          size={20}
          items={[
            { label: "View agreement", run: () => router.push(agreement) },
            { label: "View bid(s)", run: () => router.push(`/company/jobs/${post.id}/bids`) },
          ]}
        />
      </div>
    </article>
  );
}

/** Figma frame 344 — jobs with an accepted recruiter. A job closes here once someone is hired. */
export default function CompanyContractsPage() {
  const { ready } = useCompany();
  const { hiring } = useHiring();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("active");
  const shown = hiring.filter((h) => !!h.bid.release === (tab === "closed"));

  if (!ready) return null;

  return (
    <div className="flex flex-col px-4 py-12 lg:pr-[60px] lg:pl-[88px] lg:pt-[81px]">
      <h1 className="text-trim text-h2 text-primary">Track your Active Jobs / Candidates</h1>
      <div role="tablist" aria-label="Jobs" className="mt-[46px] flex w-full max-w-[361px]">
        {TABS.map(([key, label], i) => {
          const active = key === tab;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={`flex h-10 flex-1 items-center gap-3 px-2 text-[16px] ${i ? "rounded-r-lg" : "rounded-l-lg"} ${
                active ? "bg-surface font-medium text-primary" : "justify-center bg-[#f2f2f2] text-tertiary"
              }`}
            >
              {active && (
                <span className="flex size-6 items-center justify-center rounded bg-selected">
                  <Image src="/icons/app/activity.svg" alt="" width={16} height={16} />
                </span>
              )}
              {label}
            </button>
          );
        })}
      </div>
      <div className="mt-[17px] flex flex-col gap-4">
        {shown.map((h) => (
          <ContractRow key={h.post.id} {...h} />
        ))}
        {shown.length === 0 && (
          <p className="max-w-[1076px] rounded-2xl bg-surface p-10 text-center text-body text-tertiary">
            {tab === "active"
              ? "No active contracts. One appears here when you accept a recruiter’s bid."
              : "No closed jobs yet. A job moves here once you’ve hired someone."}
          </p>
        )}
      </div>
    </div>
  );
}
