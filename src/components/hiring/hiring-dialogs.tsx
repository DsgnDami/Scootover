"use client";

import Image from "next/image";
import { useState } from "react";
import { input } from "@/components/company/post-fields";
import { Button, ButtonLink } from "@/components/ui/button";
import { Divider } from "@/components/ui/fields";
import { CloseX, InfoNote, Modal } from "@/components/ui/modal";
import { ScootyHeader } from "@/components/ui/scooty-dialogs";
import type { Candidate } from "@/lib/candidates";
import { longDate } from "@/lib/contracts";
import {
  type EscrowRelease,
  type HiringCandidate,
  type Interview,
  PLATFORM_NAME,
  rejectionDraft,
} from "@/lib/hiring";
import { formatMoney } from "@/lib/job-posts";
import { CandidateTile, HatchedPage, PlatformBadge } from "./bits";
import { DocumentIcon } from "./layered-icon";

/** Scooty dialog with a title, text and whatever comes below them (Figma "Frame 844"). */
function ScootyDialog({
  id,
  title,
  body,
  onClose,
  children,
}: {
  id: string;
  title: string;
  body: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal labelledBy={id} onClose={onClose} dim="mid" className="max-w-[439px] gap-8 p-6 shadow-chat sm:p-10">
      <ScootyHeader onClose={onClose} />
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-6">
          <h2 id={id} className="text-trim text-title text-primary">
            {title}
          </h2>
          <p className="text-trim text-[16px] leading-6 text-tertiary">{body}</p>
        </div>
        {children}
      </div>
    </Modal>
  );
}

const Name = ({ children }: { children: React.ReactNode }) => (
  <span className="font-medium text-primary">{children}</span>
);

/** Figma frame 342 — a recruiter has submitted candidates. */
export function NewCandidatesDialog({ href, onClose }: { href: string; onClose: () => void }) {
  return (
    <ScootyDialog
      id="new-candidates-title"
      title="You’ve got new candidates! 🎉"
      body="Let’s take a look at them and see if they’re a good fit for the job."
      onClose={onClose}
    >
      <div className="flex items-center justify-between">
        <Button variant="outline-sm" onClick={onClose}>
          Dismiss
        </Button>
        <ButtonLink href={href} variant="primary-sm" onClick={onClose}>
          View Candidates
        </ButtonLink>
      </div>
    </ScootyDialog>
  );
}

/** Figma frame 417 — interview request sent. */
export function InterviewRequestedDialog({ name, href, onClose }: { name: string; href: string; onClose: () => void }) {
  return (
    <ScootyDialog
      id="requested-title"
      title="Great job! 🎉"
      body={
        <>
          You’ve sent an interview request to <Name>{name}</Name>
        </>
      }
      onClose={onClose}
    >
      <InfoNote className="border-[rgba(0,202,78,0.15)]!">
        <p className="leading-[1.3]">
          Keep an eye on the Interview Status.
          <br />
          It changes when the candidate confirms, and you can reschedule from there too.
        </p>
      </InfoNote>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline-sm" onClick={onClose}>
          Dismiss
        </Button>
        <ButtonLink href={href} variant="primary-sm">
          View Interview Schedule
        </ButtonLink>
      </div>
    </ScootyDialog>
  );
}

/** Figma frame 428 — about to start an interview. Video calls open in a new tab. */
export function StartInterviewDialog({
  candidate,
  interview,
  onStart,
  onClose,
}: {
  candidate: Candidate;
  interview: Interview;
  onStart: () => void;
  onClose: () => void;
}) {
  const { platform, link, format } = interview;
  const proceed = () => {
    if (link) window.open(link, "_blank", "noopener,noreferrer");
    onStart();
  };
  return (
    <Modal
      labelledBy="start-title"
      onClose={onClose}
      dim="dark"
      className="max-w-[610px] gap-8 p-6 shadow-brand-soft sm:px-12 sm:pt-16 sm:pb-12"
    >
      <span className="absolute top-8 right-[37px]">
        <CloseX onClick={onClose} />
      </span>
      <div className="flex flex-col gap-4 pr-8 sm:pr-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h2 id="start-title" className="text-title text-strong">
            You’re About to Start the Interview with
          </h2>
          <span className="flex items-center gap-2.5 text-body text-value">
            <CandidateTile c={candidate} size={24} />
            {candidate.name}
          </span>
        </div>
        <Divider />
      </div>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-10">
          <div className="flex flex-wrap items-start gap-4">
            {platform && <PlatformBadge platform={platform} large />}
            <p className="max-w-[414px] text-body text-tertiary">
              {platform ? (
                <>
                  This interview will take place on {PLATFORM_NAME[platform]}.
                  <br />
                  You’ll be redirected outside Scootover to join the meeting.
                </>
              ) : format === "Phone" ? (
                `This is a phone interview. The candidate’s number is ${candidate.phone || "not available"}.`
              ) : (
                "This interview will take place in person."
              )}
            </p>
          </div>
          <InfoNote>
            <p className="leading-5 font-medium">
              Don’t worry, we’ll update the candidate’s status once you click Proceed.
            </p>
          </InfoNote>
        </div>
        <div className="flex flex-wrap justify-end gap-2.5">
          <Button variant="outline-md" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary-md" onClick={proceed}>
            {platform ? `Proceed to ${PLATFORM_NAME[platform]}` : "Proceed"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/** Turn a candidate down with a message the recruiter can read. */
export function RejectCandidateDialog({
  c,
  jobTitle,
  onConfirm,
  onClose,
}: {
  c: HiringCandidate;
  jobTitle: string;
  onConfirm: (message: string) => void;
  onClose: () => void;
}) {
  const { name } = c.candidate;
  const interviewed = c.interviews.some((i) => i.startedAt);
  const [message, setMessage] = useState(rejectionDraft(name, jobTitle, interviewed));
  return (
    <ScootyDialog
      id="reject-title"
      title={`End the process for ${name}?`}
      body="This can’t be undone. Here’s a kind message you can edit. Their recruiter will see it as your feedback."
      onClose={onClose}
    >
      <textarea
        aria-label="Message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className={`${input} block h-[190px] resize-y py-3 text-small`}
      />
      <div className="flex items-center justify-between">
        <Button variant="outline-sm" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary-sm" disabled={!message.trim()} onClick={() => onConfirm(message.trim())}>
          End process
        </Button>
      </div>
    </ScootyDialog>
  );
}

/** Figma frame 448 — job closed and the fee released. */
export function JobClosedDialog({
  candidate,
  jobTitle,
  recruiter,
  amount,
  currency,
  release,
  onClose,
}: {
  candidate: string;
  jobTitle: string;
  recruiter: string;
  amount: number;
  currency: string;
  release: EscrowRelease;
  onClose: () => void;
}) {
  return (
    <ScootyDialog
      id="closed-title"
      title="Job Closed Successfully 🎉"
      body={
        <>
          You’ve officially closed the hiring for
          <br />
          <Name>
            {candidate} – {jobTitle}.
          </Name>
        </>
      }
      onClose={onClose}
    >
      <InfoNote className="border-[rgba(0,202,78,0.15)]!">
        <p className="leading-[1.3]">
          The payment held in escrow has now been released to the recruiter who submitted this candidate.
        </p>
        {/* Figma says Scooty has notified the recruiter; there are no notifications or real payments yet. */}
        <p className="mt-3.5 leading-[1.3]">
          The recruiter will see it on their contract. This is a demo, so no real money has moved.
        </p>
      </InfoNote>
      <div className="rounded-lg border border-[rgba(0,202,78,0.15)] bg-surface p-3.5 text-success">
        <h3 className="text-body-medium">Escrow Transfer Summary</h3>
        <dl className="mt-2 flex flex-col gap-0.5 text-[14px] leading-[22px]">
          {[
            ["Recruiter", recruiter],
            ["Amount Released", formatMoney(currency, amount)],
            ["Date", longDate(release.paidAt)],
            ["Transaction ID", release.reference],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap gap-1">
              <dt>{label}:</dt>
              <dd className="break-all">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex justify-end">
        <Button variant="primary-sm" onClick={onClose}>
          Done
        </Button>
      </div>
    </ScootyDialog>
  );
}

/** Figma frame 415 — a candidate's résumé, with the decision buttons. */
export function ResumeDialog({
  c,
  onRequest,
  onReject,
  onClose,
}: {
  c: HiringCandidate;
  /** Left out when the action no longer applies. */
  onRequest?: () => void;
  onReject?: () => void;
  onClose: () => void;
}) {
  const { candidate } = c;
  // Figma only includes a sample résumé for this candidate, and it isn't shown if the recruiter uploaded another.
  const hasSample = candidate.id === "brandon-clark" && !candidate.resumeName;

  return (
    <Modal
      labelledBy="resume-title"
      onClose={onClose}
      dim="dark"
      className="max-h-[calc(100dvh-2rem)] max-w-[620px] overflow-y-auto rounded-2xl! px-4 pb-6 sm:px-6"
    >
      <div className="sticky top-0 z-10 -mx-4 flex min-h-[72px] flex-wrap items-center gap-x-6 gap-y-3 border-b border-border-faint bg-surface px-4 py-[17px] pr-14 sm:-mx-6 sm:px-6 sm:pr-14">
        <h2 id="resume-title" className="flex flex-1 items-center gap-2 text-title text-ink">
          <DocumentIcon />
          Resume
        </h2>
        {onRequest && (
          <Button
            variant="primary-sm"
            // Full-width gradient, unlike other primary buttons.
            style={{ backgroundImage: "linear-gradient(to left, var(--color-brand-green), var(--color-brand-teal))" }}
            onClick={onRequest}
          >
            Request Interview
            <Image src="/hiring/calendar-white-sm.svg" alt="" width={14} height={14} />
          </Button>
        )}
        {onReject && (
          <Button variant="soft-sm" onClick={onReject}>
            Reject Candidate
          </Button>
        )}
        <button type="button" onClick={onClose} aria-label="Close" className="absolute top-6 right-6">
          <Image src="/hiring/close-20.svg" alt="" width={20} height={20} />
        </button>
      </div>
      <HatchedPage className="mt-8 sm:min-h-[789px]">
        {hasSample ? (
          <Image
            src="/hiring/resume-brandon.png"
            alt={`${candidate.name}’s résumé`}
            width={531.6}
            height={701}
            className="h-auto w-full max-w-[531.6px] shadow-card"
          />
        ) : (
          <div className="flex w-full max-w-[400px] flex-col gap-6 bg-surface p-8 shadow-card">
            <div className="flex items-center gap-4">
              <CandidateTile c={candidate} size={64} />
              <div className="min-w-0">
                <p className="text-title break-words text-primary">{candidate.name}</p>
                <p className="text-small text-tertiary">{candidate.title}</p>
              </div>
            </div>
            <p className="text-small text-tertiary">
              {[candidate.experience, candidate.location].filter(Boolean).join(" · ")}
            </p>
            <p className="text-small break-words text-tertiary">
              {candidate.resumeName
                ? `${candidate.resumeName} can’t be previewed yet.`
                : "The recruiter hasn’t added a résumé for this candidate."}
            </p>
          </div>
        )}
      </HatchedPage>
    </Modal>
  );
}
