"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppShell } from "@/components/app/app-shell";
import { CandidatePicker, ReleaseEmptyState, ReleasedModal } from "@/components/contracts/candidate-picker";
import { ContractHeader } from "@/components/contracts/contract-header";
import { ContractOverview } from "@/components/contracts/contract-overview";
import { ContractSigning } from "@/components/contracts/contract-signing";
import { type ContractTab, ContractTabs } from "@/components/contracts/contract-tabs";
import { OfferDrawer } from "@/components/contracts/offer-drawer";
import { Pipeline } from "@/components/contracts/pipeline";
import { PlacementModal } from "@/components/contracts/placement-modal";
import { ScootyUpdates } from "@/components/contracts/scooty-updates";
import { InterviewCalendar } from "@/components/hiring/interview-calendar";
import { useCompany } from "@/lib/company";
import { useJobs } from "@/lib/use-jobs";
import { useWorkspace } from "@/lib/workspace";
import { SHOW_DEMO_CONTROLS } from "@/lib/demo";

/** Contract for one won bid: sign it, then release and track candidates. */
export default function ContractPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const { findJob } = useJobs();
  const { ready: jobsReady } = useCompany();
  const { companyBidFor, canRelease, ready, contractFor, releaseCandidates, simulateCompanyUpdate, updateContract, candidates } = useWorkspace();
  const findCandidate = (id: string) => candidates.find((c) => c.id === id);
  const { setRailCollapsed } = useAppShell();
  const [tab, setTab] = useState<ContractTab>("overview");
  const [picking, setPicking] = useState(false);
  const [justReleased, setJustReleased] = useState(0);
  const [offerFor, setOfferFor] = useState<string>();

  const job = findJob(jobId);
  const contract = contractFor(jobId);
  const released = contract?.released ?? [];
  const tracking = Boolean(contract?.signedAt) && tab === "track" && released.length > 0;

  // Wide pipeline view uses the icon-only sidebar rail (Figma frames 356–450).
  useEffect(() => {
    setRailCollapsed(tracking);
    return () => setRailCollapsed(false);
  }, [tracking, setRailCollapsed]);

  if (!ready || !jobsReady) return null;
  if (!job || !contract) {
    return (
      <div className="flex flex-col items-start gap-4 p-10">
        <p className="text-title text-primary">Contract not found</p>
        <Link href="/contracts" className="text-success underline">
          Back to contracts
        </Link>
      </div>
    );
  }

  if (!contract.signedAt) {
    return <ContractSigning job={job} contract={contract} onSigned={() => setTab("overview")} />;
  }

  const companyBid = companyBidFor(jobId);
  const calendarEntries = (companyBid?.candidates ?? [])
    .filter((c) => c.interviews.length)
    .map((c) => ({ post: { id: job.id, title: job.title }, c }));
  const offered = released.find((p) => !p.rejected && p.stage >= 3);
  const offerCandidate = findCandidate(offerFor ?? "");
  const placed = released.find((p) => p.stage === 5);
  const placedCandidate = findCandidate(placed?.candidateId ?? "");

  return (
    <div
      className={`flex flex-col px-4 py-8 ${
        tracking ? "gap-11 lg:pt-[85px] lg:pr-[59px] lg:pl-[87px]" : "gap-16 lg:px-10 lg:pt-10"
      }`}
    >
      <ContractHeader job={job} backHref="/contracts" compact={tracking} />

      {companyBid?.payment && !companyBid.release && (
        <p role="status" className="flex w-fit max-w-[1201px] flex-wrap items-center gap-2 rounded-lg bg-mint-light px-4 py-3 text-small text-success">
          <span className="font-medium">
            {job.currency}
            {companyBid.amount.toLocaleString("en-IE")} is in escrow.
          </span>
          {job.company.name} paid on{" "}
          {new Date(companyBid.payment.paidAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}. It’s
          released to you when your candidate is hired.
        </p>
      )}
      {companyBid && !companyBid.payment && companyBid.companySigned && (
        <p className="w-fit rounded-lg bg-canvas px-4 py-3 text-small text-tertiary">
          Waiting for {job.company.name} to pay your fee into escrow. We’ll tell you as soon as it’s there.
        </p>
      )}
      <ScootyUpdates jobId={job.id} />

      <div className={`flex flex-col ${tracking ? "gap-[26px]" : "gap-[30px]"}`}>
        <div className="flex max-w-[1201px] flex-wrap items-end justify-between gap-4">
          <ContractTabs tab={tab} onChange={setTab} />
          {tracking && offered && (
            <button
              type="button"
              onClick={() => setOfferFor(offered.candidateId)}
              className="text-button text-success hover:underline"
            >
              Employment Contract
            </button>
          )}
        </div>

        {tab === "overview" && <ContractOverview job={job} contract={contract} />}

        {tab === "track" && !canRelease(jobId) && (
          <div className="flex max-w-[694px] flex-col gap-3 rounded-2xl bg-surface p-6 sm:p-10">
            <h2 className="text-title text-primary">Your agreement isn’t active yet</h2>
            <p className="text-body text-tertiary">
              {companyBidFor(jobId)?.companySigned
                ? `${job.company.name} still needs to pay your fee into escrow.`
                : `${job.company.name} still needs to sign, then pay your fee into escrow.`}{" "}
              You can release candidates as soon as that’s done.
            </p>
          </div>
        )}

        {tab === "track" && canRelease(jobId) && released.length === 0 && !picking && <ReleaseEmptyState onStart={() => setPicking(true)} />}

        {tab === "track" && canRelease(jobId) && released.length === 0 && picking && (
          <CandidatePicker
            onRelease={(ids) => {
              releaseCandidates(job.id, ids);
              setJustReleased(ids.length);
              setPicking(false);
            }}
          />
        )}

        {tracking && (
          <>
            <Pipeline
              progress={released}
              onViewOffer={() => offered && setOfferFor(offered.candidateId)}
            />
            {calendarEntries.length > 0 && (
              <InterviewCalendar entries={calendarEntries} title="Interview calendar (view only)" showDone />
            )}
            {companyBidFor(jobId)
              ?.candidates.filter((c) => c.contract?.recruiterNotified)
              .map((c) => (
                <p key={c.candidate.id} className="w-fit rounded-lg bg-mint-light p-3.5 text-small text-success">
                  {job.company.name} has sent {c.candidate.name} an employment contract.
                </p>
              ))}
            {SHOW_DEMO_CONTROLS && !placed && !companyBidFor(jobId) && (
              <button
                type="button"
                onClick={() => simulateCompanyUpdate(job.id)}
                className="w-fit rounded-lg border border-dashed border-border-dashed px-3 py-1.5 text-caption text-tertiary hover:text-primary"
              >
                Demo: simulate {job.company.name}’s next update
              </button>
            )}
          </>
        )}
      </div>

      {justReleased > 0 && (
        <ReleasedModal
          count={justReleased}
          company={job.company.name}
          onClose={() => setJustReleased(0)}
          onTrack={() => {
            setJustReleased(0);
            setTab("track");
          }}
        />
      )}

      {offerCandidate && (
        <OfferDrawer
          job={job}
          candidate={offerCandidate}
          letter={companyBidFor(jobId)?.candidates.find((c) => c.candidate.id === offerFor)?.offer}
          sentAt={released.find((p) => p.candidateId === offerFor)?.dates[3]}
          onClose={() => setOfferFor(undefined)}
        />
      )}

      {contract.payment && !contract.payment.seen && placedCandidate && (
        <PlacementModal
          job={job}
          candidateName={placedCandidate.name}
          amount={contract.amount}
          payment={contract.payment}
          onClose={() => updateContract(job.id, { payment: { ...contract.payment!, seen: true } })}
        />
      )}
    </div>
  );
}
