"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useRecruiter } from "@/components/company/recruiter-summary";
import { CandidateTile, NotFound } from "@/components/hiring/bits";
import { InterviewRequestedDialog, RejectCandidateDialog, ResumeDialog } from "@/components/hiring/hiring-dialogs";
import { InterviewDialog } from "@/components/hiring/interview-dialog";
import { ActionMenu, type MenuItem } from "@/components/ui/action-menu";
import { Button } from "@/components/ui/button";
import { useCompany } from "@/lib/company";
import { isOpen } from "@/lib/hiring";
import { type Hiring, interviewsHref, useHiring } from "@/lib/use-hiring";

type Dialog = { kind: "resume" | "request" | "requested" | "reject"; id: string };

const COLUMNS = "lg:grid-cols-[226fr_221fr_133fr_162fr_190fr_20px]";

function Candidates({ post, bid }: Hiring) {
  const router = useRouter();
  const { updateCandidate, markCandidatesSeen } = useCompany();
  const recruiter = useRecruiter(bid.recruiter);
  const [dialog, setDialog] = useState<Dialog>();
  const unseen = bid.candidates.length > 0 && !bid.candidatesSeen;

  useEffect(() => {
    if (unseen) markCandidatesSeen(post.id);
  }, [unseen, markCandidatesSeen, post.id]);

  const c = bid.candidates.find((x) => x.candidate.id === dialog?.id);
  const close = () => setDialog(undefined);
  const open = (kind: Dialog["kind"], id: string) => () => setDialog({ kind, id });

  return (
    <div className="flex flex-col px-4 py-12 lg:px-[84px] lg:pt-[79px]">
      <header className="flex w-full max-w-[508px] items-start gap-4 rounded-[10px] border border-strong bg-ink p-5 shadow-job sm:gap-8 sm:p-8">
        <Link href="/company/contracts" aria-label="Back to contracts" className="shrink-0 rounded hover:opacity-80">
          <Image src="/icons/app/arrow-left-white.svg" alt="" width={24} height={24} />
        </Link>
        <div className="flex min-w-0 flex-col gap-5">
          <h1 className="text-trim text-title break-words text-white">{post.title}</h1>
          <p className="text-trim text-[16px] leading-6 tracking-[-0.1px] text-disabled">
            These are the top candidates submitted by <span className="font-semibold">{recruiter.name}</span>
          </p>
        </div>
      </header>

      <div
        className={`mt-8 hidden h-[34px] w-full max-w-[1034px] items-center rounded-md bg-[#f4f4f4] px-[27px] text-[14px] text-muted lg:grid ${COLUMNS}`}
      >
        <span>Candidate</span>
        <span>Job title</span>
        <span>Experience</span>
        <span>Location</span>
      </div>

      <ul className="mt-2 flex w-full max-w-[1034px] flex-col gap-3 max-lg:mt-6 lg:px-[3px]">
        {bid.candidates.map((x) => {
          const { candidate, interviews } = x;
          const { id } = candidate;
          const menu: MenuItem[] = [
            ...(interviews.length
              ? [{ label: "View interview schedule", run: () => router.push(interviewsHref(post.id, id)) }]
              : isOpen(x)
                ? [{ label: "Request Interview", run: open("request", id) }]
                : []),
            ...(isOpen(x) ? [{ label: "Reject Candidate", run: open("reject", id) }] : []),
            { label: "View Resume", run: open("resume", id) },
          ];
          return (
            <li
              key={id}
              className={`relative grid grid-cols-1 items-center gap-4 rounded-xl bg-surface p-6 text-[14px] leading-6 text-label drop-shadow-[0px_22px_10px_rgba(121,215,91,0.04)] lg:gap-0 ${COLUMNS}`}
            >
              <span className="flex min-w-0 items-center gap-3 pr-8 lg:pr-2">
                <CandidateTile c={candidate} size={33} />
                <span className="flex min-w-0 flex-col">
                  <span className="text-body-medium break-words text-label">{candidate.name}</span>
                  {!isOpen(x) && (
                    <span className="text-[12px] leading-[18px] text-tertiary">
                      {x.hiredAt ? "Hired" : "Not moving forward"}
                    </span>
                  )}
                </span>
              </span>
              <span className="min-w-0 break-words lg:pr-2">{candidate.title}</span>
              <span>{candidate.experience.replace(/\s*Exp\.?$/i, "")}</span>
              <span className="min-w-0 break-words lg:pr-2">{candidate.location}</span>
              <span>
                <Button variant="soft-sm" onClick={open("resume", id)}>
                  View Resume
                </Button>
              </span>
              <span className="max-lg:absolute max-lg:top-6 max-lg:right-6">
                <ActionMenu label={`Actions for ${candidate.name}`} size={20} items={menu} />
              </span>
            </li>
          );
        })}
        {bid.candidates.length === 0 && (
          <li className="rounded-2xl bg-surface p-10 text-center text-body text-tertiary">
            {bid.payment
              ? `${recruiter.name} hasn’t submitted any candidates yet.`
              : `${recruiter.name} can submit candidates once you’ve both signed the agreement and you’ve paid into escrow.`}
          </li>
        )}
      </ul>

      {c && dialog?.kind === "resume" && (
        <ResumeDialog
          c={c}
          onRequest={isOpen(c) && !c.interviews.length ? open("request", c.candidate.id) : undefined}
          onReject={isOpen(c) ? open("reject", c.candidate.id) : undefined}
          onClose={close}
        />
      )}
      {c && dialog?.kind === "request" && (
        <InterviewDialog
          candidate={c.candidate}
          onSubmit={(details) => {
            updateCandidate(post.id, c.candidate.id, (x) =>
              x.interviews.length
                ? x
                : { ...x, interviews: [{ ...details, stage: "screening", requestedAt: new Date().toISOString() }] },
            );
            setDialog({ kind: "requested", id: c.candidate.id });
          }}
          onClose={close}
        />
      )}
      {c && dialog?.kind === "requested" && (
        <InterviewRequestedDialog
          name={c.candidate.name}
          href={interviewsHref(post.id, c.candidate.id)}
          onClose={close}
        />
      )}
      {c && dialog?.kind === "reject" && (
        <RejectCandidateDialog
          c={c}
          jobTitle={post.title}
          onConfirm={(message) => {
            updateCandidate(post.id, c.candidate.id, (x) => ({
              ...x,
              rejected: { at: new Date().toISOString(), message },
            }));
            close();
          }}
          onClose={close}
        />
      )}
    </div>
  );
}

/** Figma frames 345 and 415–417 — a recruiter's candidates for one job. */
export default function ContractCandidatesPage() {
  const { postId } = useParams<{ postId: string }>();
  const { ready } = useCompany();
  const { hiring } = useHiring();
  const entry = hiring.find((h) => h.post.id === postId);

  if (!ready) return null;
  if (!entry) return <NotFound what="Contract" href="/company/contracts" back="Back to contracts" />;
  return <Candidates {...entry} />;
}
