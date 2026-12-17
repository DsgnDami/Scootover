"use client";

import Image from "next/image";
import { useState } from "react";
import { CandidatePhoto } from "@/components/candidates/candidate-photo";
import { type CandidateProgress, STAGES } from "@/lib/candidates";
import { useWorkspace } from "@/lib/workspace";
import { shortDate } from "@/lib/contracts";
import { interviewWhen } from "@/lib/hiring";

/** Track geometry from Figma "Frame 933": labels span 792px; node centres per step. */
const TRACK_W = 792;
const NODE_X = {
  released: 40,
  interviewRequested: 180,
  interviewRound1: 320,
  interviewRound2: 380,
  conditionalOffer: 487,
  offerAccepted: 628,
  placed: 788,
};

function nodeX(p: CandidateProgress) {
  if (p.rejected) return 0;
  switch (p.stage) {
    case 0:
      return NODE_X.released;
    case 1:
      return NODE_X.interviewRequested;
    case 2:
      return p.interviewRound === 2 ? NODE_X.interviewRound2 : NODE_X.interviewRound1;
    case 3:
      return NODE_X.conditionalOffer;
    case 4:
      return NODE_X.offerAccepted;
    default:
      return NODE_X.placed;
  }
}

/** White callout with an icon tab, pinned above the current node (Figma "Frame 724"). */
function Callout({ icon, children, dark, onClick }: { icon: string; children?: React.ReactNode; dark?: boolean; onClick?: () => void }) {
  const Tag = onClick ? "button" : "div";
  const bg = dark ? "bg-primary" : "bg-surface";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`flex items-center rounded-md drop-shadow-[0px_9px_5px_rgba(98,198,84,0.18)] ${onClick ? "hover:brightness-110" : ""}`}
    >
      <span className={`relative h-8 shrink-0 rounded-md ${bg} ${children ? "-mr-1.5 w-9" : "w-[34px]"}`}>
        <Image src={icon} alt="" width={16} height={16} className="absolute top-2 left-[7px]" />
      </span>
      {children && (
        <span className={`flex h-8 items-center rounded-r-md p-2.5 text-[14px] whitespace-nowrap ${bg} ${dark ? "text-white" : "text-primary"}`}>
          {children}
        </span>
      )}
    </Tag>
  );
}

function StageCallout({ p, onViewOffer }: { p: CandidateProgress; onViewOffer: () => void }) {
  if (p.rejected) return null;
  switch (p.stage) {
    case 1:
      return (
        <Callout icon="/icons/app/calendar.svg">
          <span className="text-trim leading-6">
            Interview requested for:{" "}
            <span className="font-medium">{p.interviewDate ? interviewWhen(p.interviewDate, p.interviewTimeZone) : "TBC"}</span>
          </span>
        </Callout>
      );
    case 2:
      return (
        <Callout icon="/icons/app/video-call.svg">
          <span className="leading-6">{p.interviewLabel ?? (p.interviewRound === 2 ? "Final Interview" : "Interview Stage 1")}</span>
        </Callout>
      );
    case 3:
      return (
        <Callout icon="/icons/app/offer-received.svg" dark onClick={onViewOffer}>
          <span className="flex items-center gap-5 leading-6">
            Offer Received
            <span className="flex items-center gap-1 text-caption text-selected">
              View
              <Image src="/icons/app/arrow-right-green.svg" alt="" width={14} height={14} />
            </span>
          </span>
        </Callout>
      );
    case 4:
      return <Callout icon="/icons/app/checkmark-badge.svg" />;
    case 5:
      return (
        <span className="relative block h-8 w-9 rounded-md bg-surface drop-shadow-[0px_9px_5px_rgba(98,198,84,0.18)]">
          <Image src="/icons/app/seal-check-green.svg" alt="Placed" width={20} height={20} className="absolute top-2 left-[7px]" />
        </span>
      );
    default:
      return null;
  }
}

/** Figma "Frame 969" — one released candidate and their progress through hiring. */
function PipelineRow({ p, onViewOffer }: { p: CandidateProgress; onViewOffer: () => void }) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const { candidates } = useWorkspace();
  const c = candidates.find((x) => x.id === p.candidateId);
  if (!c) return null;
  const x = nodeX(p);
  const reached = (i: number) => !p.rejected && i <= p.stage;

  return (
    <li className="relative h-[146px] w-[1201px] rounded-2xl bg-surface">
      {/* Candidate card */}
      <div className="absolute top-2 left-0 flex rounded-2xl bg-surface p-6 drop-shadow-[0px_22px_10px_rgba(121,215,91,0.04)]">
        <div className="flex items-start gap-4">
          <span className="relative size-16 shrink-0 overflow-hidden rounded-xl border-[3px] border-white bg-[#e0e0e0] shadow-[0px_10px_20px_rgba(0,0,0,0.15)]">
            <CandidatePhoto c={c} sizes="64px" />
          </span>
          <div className="flex w-[122px] flex-col gap-7">
            <div className="flex flex-col gap-4">
              <h3 className="text-trim text-title text-label">{c.name}</h3>
              <p className="text-trim text-small text-tertiary">{c.title}</p>
            </div>
            <span
              title="Candidate profiles are coming soon"
              className="flex h-[22px] w-fit items-center gap-2 text-[14px] leading-6 text-success"
            >
              View profile
              <Image src="/icons/app/circle-arrow-right.svg" alt="" width={12} height={12} />
            </span>
          </div>
        </div>
      </div>

      {/* Feedback for a candidate the company turned down */}
      {p.rejected && (
        <div className="absolute top-[11px] left-[309px] z-10">
          <button
            type="button"
            aria-expanded={feedbackOpen}
            onClick={() => setFeedbackOpen((o) => !o)}
            className="flex items-center rounded-md drop-shadow-[0px_9px_5px_rgba(98,198,84,0.18)]"
          >
            <span className="relative -mr-1.5 h-8 w-9 rounded-md bg-surface">
              <Image src="/icons/app/comment.svg" alt="" width={16} height={16} className="absolute top-2 left-[7px]" />
            </span>
            <span className="flex h-8 items-center gap-[11px] rounded-r-md bg-surface p-2.5 text-[14px] leading-6 text-primary">
              See Feedback
              <Image
                src="/icons/app/arrow-down.svg"
                alt=""
                width={12}
                height={12}
                className={feedbackOpen ? "" : "rotate-180 -scale-y-100"}
              />
            </span>
          </button>
          {feedbackOpen && (
            <p className="mt-2 max-h-[112px] w-[520px] overflow-y-auto rounded-lg bg-surface p-3 text-[14px] whitespace-pre-line leading-5 text-tertiary shadow-pop">
              {p.feedback ?? "No feedback was shared."}
            </p>
          )}
        </div>
      )}

      {/* Progress */}
      <div className="absolute top-[59px] left-[291px] h-[57px] w-[889px]">
        <p className="text-[14px] leading-6 text-tertiary">Progress:</p>
        <div className="absolute top-0 left-[85px]" style={{ width: TRACK_W }}>
          {/* Hatched remaining track */}
          <div
            aria-hidden
            className="absolute top-[0.5px] right-0 left-[30px] h-1.5 rounded-[3px]"
            style={{ backgroundImage: "repeating-linear-gradient(114deg, #e4eae4 0 2.35px, transparent 2.35px 4.84px)" }}
          />
          {/* Completed part */}
          {!p.rejected && (
            <div
              aria-hidden
              className="absolute top-0 left-0 h-[7px] rounded-l-[3px] bg-brand-gradient shadow-[0px_0px_20px_0px_rgba(0,0,0,0.06)]"
              style={{ width: x }}
            />
          )}
          {/* Current node */}
          <span aria-hidden className="absolute top-[-4px] size-3.5 -translate-x-1/2" style={{ left: x }}>
            {p.rejected ? (
              <span className="flex size-full items-center justify-center rounded-full border border-[#e1e1e1] bg-surface">
                <span className="size-2 rounded-full bg-primary" />
              </span>
            ) : (
              <span className="absolute inset-[-71.43%_-142.86%_-214.29%_-142.86%]">
                <Image src="/candidates/progress-node.svg" alt="" fill />
              </span>
            )}
          </span>
          {/* Callout above the node */}
          <span
            className="absolute top-[-45px] -translate-x-1/2"
            style={{ left: Math.min(x, TRACK_W - 20) }}
          >
            <StageCallout p={p} onViewOffer={onViewOffer} />
          </span>

          {/* Stage labels + dates */}
          <ol className="absolute top-[27px] flex w-full justify-between text-[14px] leading-5 font-medium whitespace-nowrap">
            {STAGES.map((label, i) => {
              const done = reached(i);
              const date = done ? p.dates[i as keyof typeof p.dates] : undefined;
              const name = i === 0 && p.rejected ? "Rejected" : label;
              return (
                <li
                  key={label}
                  className={`flex flex-col ${i === 0 ? "items-start" : i === STAGES.length - 1 ? "items-end" : "items-center"} ${
                    i === 0 && p.rejected ? "text-primary" : done ? "text-success" : "text-[#b8ccb8]"
                  }`}
                >
                  <span>{name}</span>
                  {(date || (i === 0 && p.rejected && p.dates[0])) && (
                    <span className="text-[12px] leading-[18px] font-normal">
                      {shortDate((date ?? p.dates[0]) as string)}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </li>
  );
}

/** Figma frames 356–396 — released candidates and where each one stands. */
export function Pipeline({ progress, onViewOffer }: { progress: CandidateProgress[]; onViewOffer: () => void }) {
  return (
    <div className="overflow-x-auto pb-10">
      <ul className="flex w-[1201px] flex-col gap-8">
        {progress.map((p) => (
          <PipelineRow key={p.candidateId} p={p} onViewOffer={onViewOffer} />
        ))}
      </ul>
    </div>
  );
}
