"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { findTool } from "@/lib/assessments";
import { useState } from "react";
import { useRecruiter } from "@/components/company/recruiter-summary";
import { CandidateTile, FormatLabel, RoundsStepper, TRACK_HATCH } from "@/components/hiring/bits";
import { PortalCard } from "@/components/hiring/portal-card";
import { RateRecruiter } from "@/components/hiring/rate-recruiter";
import {
  JobClosedDialog,
  RejectCandidateDialog,
  ResumeDialog,
  StartInterviewDialog,
} from "@/components/hiring/hiring-dialogs";
import { HiringSteps } from "@/components/hiring/hiring-steps";
import { InterviewCalendar } from "@/components/hiring/interview-calendar";
import { InterviewDialog } from "@/components/hiring/interview-dialog";
import { ActionMenu, type MenuItem } from "@/components/ui/action-menu";
import { Button, ButtonLink } from "@/components/ui/button";
import { ScootyConfirm } from "@/components/ui/scooty-dialogs";
import { useCompany } from "@/lib/company";
import {
  allRoundsDone,
  canStart,
  currentInterview,
  firstName,
  type HiringCandidate,
  type Interview,
  INTERVIEW_STAGE_NAME,
  isOpen,
  interviewWhen,
  plannedRounds,
} from "@/lib/hiring";
import { type HiringEntry, interviewsHref, useCollapsedRail, useHiring } from "@/lib/use-hiring";

type Dialog = { kind: "start" | "reschedule" | "reject" | "resume" | "hire" | "closed"; entry: HiringEntry };

/** Hiring stages for a job: each interview round, then checks and the hire. */
function hiringStages(rounds: number) {
  const names = Array.from({ length: rounds }, (_, i) =>
    i === rounds - 1 && rounds > 1 ? "Final interview" : i === 0 ? "Screening call" : `Round ${i + 1}`,
  );
  return [...names, "Pre-hire checks", "Hired"];
}

/** How many stages are behind the candidate (the next one is also highlighted). */
function stagesPassed(c: HiringCandidate, rounds: number) {
  if (c.hiredAt) return rounds + 1;
  return Math.min(rounds, c.interviews.filter((i) => i.doneAt).length);
}

/** Figma frame 472 — where the candidate is in this job's hiring stages. */
function HiringStages({ c, rounds }: { c: HiringCandidate; rounds: number }) {
  const labels = hiringStages(rounds);
  const passed = stagesPassed(c, rounds);
  return (
    <div className="flex flex-col gap-3 border-t border-[#f6f6f6] p-6 lg:pr-12">
      <h2 className="text-trim text-button text-disabled">Hiring stages for this job</h2>
      <div className="max-w-[865px] pb-4">
        <div aria-hidden className="relative h-[7px]">
          <div className="absolute inset-x-0 top-px h-1.5 rounded-[3px]" style={TRACK_HATCH} />
          <div
            className="absolute inset-y-0 left-0 rounded-[3px] bg-brand-gradient"
            style={{ width: `${Math.max(2, (passed / (labels.length - 1)) * 100)}%` }}
          />
        </div>
        <ol className="mt-4 flex flex-wrap justify-between gap-x-4 gap-y-1 text-button">
          {labels.map((label, i) => (
            <li key={label} className={i <= passed ? "text-success" : "text-[#b8ccb8]"}>
              {label}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Status({
  c,
  interview,
  onStart,
  onDone,
}: {
  c: HiringCandidate;
  interview: Interview;
  onStart: () => void;
  onDone: () => void;
}) {
  const done = (label: string) => (
    <span className="flex items-center gap-2 text-button text-success">
      {label}
      <Image src="/hiring/badge-14.svg" alt="" width={14} height={14} />
    </span>
  );
  if (c.hiredAt) return done("Hired");
  if (c.rejected) return <span className="text-button text-tertiary">Not moving forward</span>;
  if (interview.doneAt) return done("Interview done");
  if (interview.startedAt) {
    return (
      <span className="flex flex-col items-start gap-1">
        <span className="text-[14px] leading-5 text-tertiary">Interview in progress</span>
        <button type="button" onClick={onDone} className="text-button text-success hover:underline">
          Mark as done
        </button>
      </span>
    );
  }
  if (canStart(interview)) {
    return (
      <button
        type="button"
        onClick={onStart}
        className="flex items-center gap-2.5 text-button whitespace-nowrap text-success hover:underline"
      >
        <span className="relative size-[18px] shrink-0">
          <Image
            src="/icons/app/offer-received.svg"
            alt=""
            width={22}
            height={22}
            className="absolute -top-0.5 -left-0.5 max-w-none"
          />
        </span>
        <span className="flex items-center gap-1">
          Click to Start Interview
          <Image src="/icons/app/arrow-right-green.svg" alt="" width={14} height={14} className="-rotate-45" />
        </span>
      </button>
    );
  }
  return (
    <span className="text-[14px] leading-5 text-tertiary">
      {interview.acceptedAt ? "Interview Scheduled" : "Interview Requested"}
      <br />
      {interviewWhen(interview.at, interview.timeZone)}
    </span>
  );
}

function OutcomeCard({
  icon,
  title,
  body,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-col items-start gap-6 rounded-2xl bg-surface p-6 sm:min-h-[260px] lg:max-w-[288px]">
      <span className="relative block size-12">{icon}</span>
      <div className="flex flex-1 flex-col gap-2 sm:pt-1">
        <h3 className="text-body-medium text-strong">{title}</h3>
        <p className="text-[14px] leading-6 text-tertiary">{body}</p>
      </div>
      {children}
    </div>
  );
}

/** Figma frames 472, 473 and 475 — what to do after an interview. */
function Outcome({ entry, onKeep, onReject }: { entry: HiringEntry; onKeep: () => void; onReject: () => void }) {
  const { post, bid, c } = entry;
  const base = `/company/interviews/${post.id}/${c.candidate.id}`;
  const final = allRoundsDone(c, bid.interviewRounds);
  const nextRound = c.interviews.length + 1;
  const arrow = <Image src="/hiring/arrow-16.svg" alt="" width={16} height={16} />;
  const handshake = <Image src="/hiring/out-next.svg" alt="" width={48} height={48} />;

  return (
    <section className="flex w-full max-w-[946px] flex-col gap-6 rounded-3xl bg-[#f4f4f4] px-4 pt-8 pb-5 sm:px-5">
      <h2 className="text-trim pl-2 text-body-medium text-strong">
        {final ? "All interview rounds done. Ready to hire?" : "How did the Interview go?"}
      </h2>
      <div className="flex flex-col gap-4 lg:flex-row">
        {final ? (
          <OutcomeCard
            icon={handshake}
            title={`Hire ${firstName(c.candidate.name)}`}
            body="Run the pre-hire checks (ID, right to work, references) and draft a conditional offer."
          >
            <ButtonLink href={`${base}/checks`} variant="soft-sm">
              Start pre-hire checks & offer
              {arrow}
            </ButtonLink>
          </OutcomeCard>
        ) : (
          <>
            <OutcomeCard
              icon={handshake}
              title="Move to next stage"
              // Figma says Scooty finds a time for everyone; that needs connected calendars.
              body={`They did well. Book round ${nextRound} of ${plannedRounds(c, bid.interviewRounds)}. Scooty can fill in the invite for you.`}
            >
              <ButtonLink href={`${base}/schedule`} variant="soft-sm">
                Schedule next interview
                {arrow}
              </ButtonLink>
            </OutcomeCard>
            <OutcomeCard
              icon={
                <Image
                  src="/hiring/out-unsure.svg"
                  alt=""
                  width={32.093}
                  height={27.599}
                  className="absolute top-[10px] left-2"
                />
              }
              title="Not sure yet"
              body="Hold them while you compare, or book a short follow-up call to clear up doubts."
            >
              <Button variant="outline-sm" aria-pressed={!!c.kept} onClick={onKeep} className={c.kept ? "bg-mint-light" : ""}>
                {c.kept ? "Kept in View" : "Keep in View"}
                {c.kept && <Image src="/hiring/badge-14.svg" alt="" width={14} height={14} />}
              </Button>
            </OutcomeCard>
            <OutcomeCard
              icon={
                <Image
                  src="/hiring/out-end.svg"
                  alt=""
                  width={40.625}
                  height={23.4375}
                  className="absolute top-[11.3px] left-[3.7px] max-w-none"
                />
              }
              title="Not moving forward"
              body="Didn’t meet expectations. Scooty drafts a kind rejection for you to review."
            >
              <Button
                variant="outline-sm"
                onClick={onReject}
                className="border-[rgba(202,0,3,0.19)]! text-ink! hover:bg-red-50!"
              >
                End process
              </Button>
            </OutcomeCard>
          </>
        )}
      </div>
    </section>
  );
}

/** The selected candidate's interview and what comes next. */
function CandidateInterview({ entry, onOpen }: { entry: HiringEntry; onOpen: (kind: Dialog["kind"]) => void }) {
  const { updateCandidate, setInterviewRounds } = useCompany();
  const { post, bid, c } = entry;
  const recruiter = useRecruiter(bid.recruiter);
  const rounds = plannedRounds(c, bid.interviewRounds);
  const { name } = c.candidate;
  const interview = currentInterview(c);
  if (!interview) return null;

  const update = (fn: (c: HiringCandidate) => HiringCandidate) => updateCandidate(post.id, c.candidate.id, fn);
  const updateInterview = (patch: Partial<Interview>) =>
    update((x) => ({ ...x, interviews: x.interviews.map((i, n) => (n === x.interviews.length - 1 ? { ...i, ...patch } : i)) }));
  const toggleKept = () => update((x) => ({ ...x, kept: !x.kept }));
  const now = () => new Date().toISOString();

  const open = isOpen(c);
  const showStages = c.interviews.some((i) => i.doneAt);
  const columns = showStages
    ? "lg:grid-cols-[213fr_213fr_213fr_214fr_93fr] max-w-[946px]"
    : "lg:grid-cols-[212fr_172fr_178fr_235fr_89fr] max-w-[886px]";

  const menu: MenuItem[] = [
    ...(open && !interview.startedAt ? [{ label: "Reschedule", run: () => onOpen("reschedule") }] : []),
    ...(open && interview.acceptedAt && !interview.startedAt && !canStart(interview)
      ? [{ label: "Start early", run: () => onOpen("start") }]
      : []),
    { label: "View Resume", run: () => onOpen("resume") },
    ...(open && !c.checks
      ? [{ label: c.kept ? "Stop keeping in view" : "Keep in View", run: toggleKept }]
      : []),
    ...(open ? [{ label: "End process", run: () => onOpen("reject") }] : []),
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className={`w-full rounded-2xl bg-surface ${columns.split(" ")[1]}`}>
          {!showStages && (
            <div
              className={`hidden border-b border-canvas text-[13px] leading-5 text-[#a5a5ad] lg:grid ${columns.split(" ")[0]} [&>span]:px-6 [&>span]:py-2.5`}
            >
              <span>Candidate</span>
              <span>Role</span>
              <span>Interview Type</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
          )}
          <div
            className={`relative grid grid-cols-1 items-center gap-4 p-6 lg:min-h-20 lg:gap-0 lg:px-0 lg:py-4 [&>div]:min-w-0 lg:[&>div]:px-6 ${columns.split(" ")[0]}`}
          >
            <div className="flex items-center gap-2.5 pr-8 lg:pr-0!">
              <CandidateTile c={c.candidate} size={32} />
              <span className="min-w-0 text-[16px] leading-[1.3] break-words text-[#18181b]">{name}</span>
            </div>
            <div className="text-[14px] leading-5 break-words text-ink">{post.title}</div>
            <div className="lg:pr-0!">
              <FormatLabel format={interview.format} platform={interview.platform} address={interview.address} />
            </div>
            <div className="lg:pr-0!">
              <Status
                c={c}
                interview={interview}
                onStart={() => onOpen("start")}
                onDone={() => updateInterview({ doneAt: now() })}
              />
              {c.interviews.length > 1 && !interview.doneAt && (
                <p className="text-[12px] leading-[18px] text-muted">
                  {INTERVIEW_STAGE_NAME[interview.stage]}
                  {findTool(interview.assessment) && ` · ${findTool(interview.assessment)?.name}`}
                </p>
              )}
            </div>
            <div className="max-lg:absolute max-lg:top-7 max-lg:right-6">
              <ActionMenu label={`Actions for ${name}`} size={20} items={menu} />
            </div>
          </div>
          {showStages && <HiringStages c={c} rounds={rounds} />}
        </div>
        {open && !c.checks && (
          <RoundsStepper
            value={rounds}
            min={c.interviews.length}
            onChange={(n) => setInterviewRounds(post.id, n)}
          />
        )}
        {open && interview.rescheduleRequest && !interview.startedAt && (
          <div className="flex w-full max-w-[946px] flex-wrap items-center justify-between gap-4 rounded-2xl bg-mint-light p-5">
            <div className="flex max-w-[600px] flex-col gap-1 text-[14px] leading-6 text-success">
              <p className="font-medium">
                {name} asked to move this to {interviewWhen(interview.rescheduleRequest.proposedAt, interview.timeZone)}
              </p>
              {interview.rescheduleRequest.note && <p>“{interview.rescheduleRequest.note}”</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary-sm"
                className="w-auto px-4"
                onClick={() =>
                  updateInterview({
                    at: interview.rescheduleRequest!.proposedAt,
                    rescheduledAt: now(),
                    // They suggested it, so it's already agreed.
                    acceptedAt: now(),
                    rescheduleRequest: undefined,
                  })
                }
              >
                Accept new time
              </Button>
              <Button variant="outline-sm" className="w-auto px-4" onClick={() => onOpen("reschedule")}>
                Suggest another time
              </Button>
            </div>
          </div>
        )}
      </div>
      {!c.rejected && <PortalCard postId={post.id} c={c} />}

      {open && interview.doneAt && !c.checks && (
        <Outcome entry={entry} onKeep={toggleKept} onReject={() => onOpen("reject")} />
      )}
      {c.checks && !c.rejected && (
        <HiringSteps key={c.candidate.id} entry={entry} onHire={() => onOpen("hire")} />
      )}
      {c.hiredAt && bid.release && <RateRecruiter postId={post.id} recruiter={recruiter.name} rating={bid.rating} />}
    </div>
  );
}

/** Figma frames 410–475 — run interviews, then take a candidate through to being hired. */
export default function InterviewsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { ready, updateCandidate, hireCandidate } = useCompany();
  const { entries: all, findEntry } = useHiring();
  const [showCalendar, setShowCalendar] = useState(false);
  const [dialog, setDialog] = useState<Dialog>();
  useCollapsedRail();

  const entries = all.filter((e) => e.c.interviews.length);
  const asked = params.get("job");
  // Once someone's hired the job leaves the list, unless it's the one being viewed.
  const posts = [...new Set(entries.filter((e) => !e.bid.release || e.post.id === asked).map((e) => e.post))];
  const post = posts.find((p) => p.id === asked) ?? posts[0];
  const candidates = entries.filter((e) => e.post === post);
  const selected =
    candidates.find((e) => e.c.candidate.id === params.get("candidate")) ??
    candidates.find((e) => isOpen(e.c)) ??
    candidates[0];

  // Dialogs show the latest data, not a copy from when they opened.
  const target = dialog && findEntry(dialog.entry.post.id, dialog.entry.c.candidate.id);
  const recruiter = useRecruiter(target?.bid.recruiter ?? "");

  if (!ready) return null;

  const select = (e: HiringEntry) => router.replace(interviewsHref(e.post.id, e.c.candidate.id), { scroll: false });
  const close = () => setDialog(undefined);
  const interview = target && currentInterview(target.c);

  const patchTarget = (fn: (c: HiringCandidate) => HiringCandidate) => {
    if (target) updateCandidate(target.post.id, target.c.candidate.id, fn);
  };
  const patchInterview = (patch: Partial<Interview>) =>
    patchTarget((x) => ({
      ...x,
      interviews: x.interviews.map((i, n) => (n === x.interviews.length - 1 ? { ...i, ...patch } : i)),
    }));

  return (
    <div className="flex flex-col px-4 py-12 lg:pt-[85px] lg:pr-0 lg:pl-[85px]">
      <div className="flex flex-wrap items-end justify-between gap-6 lg:items-start lg:pr-[78px]">
        <div className="flex flex-col gap-4">
          <h1 className="text-trim text-h2 text-primary">Interviews</h1>
          <p className="text-trim text-[16px] leading-7 tracking-[-0.1px] text-tertiary">
            View and manage all candidate interviews and assessments
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={showCalendar}
          onClick={() => setShowCalendar((on) => !on)}
          className="flex h-9 items-center gap-2 rounded-lg bg-ink px-3.5 text-button text-white hover:brightness-125 lg:mt-[26px]"
        >
          <Image src="/hiring/calendar-white.svg" alt="" width={16} height={16} />
          Interviews Calendar
          <Image
            src="/hiring/toggle-cal.svg"
            alt=""
            width={24}
            height={24}
            // Figma only has the off switch, so it's flipped and brightened when on.
            className={showCalendar ? "rotate-180 brightness-200" : ""}
          />
        </button>
      </div>

      {!selected ? (
        <p className="mt-12 max-w-[946px] rounded-2xl bg-surface p-10 text-center text-body text-tertiary">
          No interviews yet. Request one from a candidate’s résumé and it’ll appear here.
        </p>
      ) : (
        <div className="mt-12 flex flex-col gap-8 lg:mt-[38px] min-[90rem]:flex-row">
          <nav
            aria-label="Active jobs"
            className="flex shrink-0 flex-col gap-4 min-[90rem]:min-h-[705px] min-[90rem]:w-[182px] min-[90rem]:border-r min-[90rem]:border-page"
          >
            <h2 className="border-b border-[#efefef] px-3 py-2 text-[12px] leading-[18px] text-tertiary">Active Jobs</h2>
            <ul className="flex flex-wrap gap-4 min-[90rem]:flex-col min-[90rem]:pr-4">
              {posts.map((p) => {
                const active = p === post;
                return (
                  <li key={p.id} className="max-w-full">
                    <button
                      type="button"
                      aria-current={active || undefined}
                      onClick={() => {
                        const first = entries.find((e) => e.post === p);
                        if (first) select(first);
                      }}
                      className={`w-full rounded-md p-[7px] px-3 text-left text-button break-words ${
                        active ? "bg-selected text-primary" : "text-disabled hover:text-primary"
                      }`}
                    >
                      {p.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex min-w-0 flex-1 flex-col gap-8">
            <div className="max-w-full overflow-x-auto">
              <div role="tablist" aria-label="Candidates" className="flex w-fit overflow-clip rounded-lg">
                {candidates.map((e) => {
                  const active = e === selected;
                  return (
                    <button
                      key={e.c.candidate.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => select(e)}
                      className={`flex h-9 w-[181px] shrink-0 items-center justify-center gap-3 px-3 text-[14px] ${
                        active ? "bg-surface font-medium text-label" : "bg-[#f2f2f2] text-tertiary"
                      }`}
                    >
                      <CandidateTile c={e.c.candidate} size={20} />
                      <span className="truncate">{e.c.candidate.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <CandidateInterview
              key={selected.post.id + selected.c.candidate.id}
              entry={selected}
              onOpen={(kind) => setDialog({ kind, entry: selected })}
            />
            {showCalendar && (
              <InterviewCalendar
                entries={entries}
                onStart={(entry) => setDialog({ kind: "start", entry })}
                onReschedule={(entry) => setDialog({ kind: "reschedule", entry })}
              />
            )}
          </div>
        </div>
      )}

      {target && dialog.kind === "resume" && <ResumeDialog c={target.c} onClose={close} />}
      {target && interview && dialog.kind === "start" && (
        <StartInterviewDialog
          candidate={target.c.candidate}
          interview={interview}
          onStart={() => {
            patchInterview({ startedAt: new Date().toISOString() });
            select(target);
            close();
          }}
          onClose={close}
        />
      )}
      {target && interview && dialog.kind === "reschedule" && (
        <InterviewDialog
          candidate={target.c.candidate}
          initial={interview}
          notBefore={target.c.interviews.at(-2)?.at}
          onSubmit={(details) => {
            // A new time needs confirming again. Clear old video details in case the format changed.
            patchInterview({
              platform: undefined,
              link: undefined,
              address: undefined,
              ...details,
              rescheduledAt: new Date().toISOString(),
              rescheduleRequest: undefined,
              acceptedAt: undefined,
            });
            select(target);
            close();
          }}
          onClose={close}
        />
      )}
      {target && dialog.kind === "reject" && (
        <RejectCandidateDialog
          c={target.c}
          jobTitle={target.post.title}
          onConfirm={(message) => {
            patchTarget((x) => ({ ...x, rejected: { at: new Date().toISOString(), message } }));
            close();
          }}
          onClose={close}
        />
      )}
      {target && dialog.kind === "hire" && (
        <ScootyConfirm
          title={`Hire ${target.c.candidate.name} and close this job?`}
          body={`This releases the fee to ${recruiter.name} and turns down any other candidates for this job. It can’t be undone.`}
          confirmLabel="Hire & Close Job"
          onConfirm={() => {
            select(target); // keeps the job on screen once it's closed
            hireCandidate(target.post.id, target.c.candidate.id);
            setDialog({ kind: "closed", entry: target });
          }}
          onClose={close}
        />
      )}
      {target?.bid.release && dialog?.kind === "closed" && (
        <JobClosedDialog
          candidate={target.c.candidate.name}
          jobTitle={target.post.title}
          recruiter={recruiter.name}
          amount={target.bid.amount}
          currency={target.post.currency}
          release={target.bid.release}
          // Stay here so the company can rate the recruiter, which shows below the hire.
          onClose={close}
        />
      )}
    </div>
  );
}
