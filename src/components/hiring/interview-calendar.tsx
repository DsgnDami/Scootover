"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { canStart, clockTime, currentInterview, type HiringCandidate, interviewWhen, isOpen, isSameDay } from "@/lib/hiring";
import type { JobPost } from "@/lib/job-posts";
import { useDismiss } from "@/lib/use-dismiss";
import { CandidateTile, PlatformLogo } from "./bits";

type View = "month" | "week";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** The Monday on or before this date. */
const monday = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));

/** Days to show, in whole Monday-to-Sunday weeks. */
function daysIn(view: View, anchor: Date) {
  if (view === "week") return Array.from({ length: 7 }, (_, i) => addDays(monday(anchor), i));
  const first = monday(new Date(anchor.getFullYear(), anchor.getMonth(), 1));
  const last = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  const days: Date[] = [];
  for (let d = first; d <= last || days.length % 7; d = addDays(d, 1)) days.push(d);
  return days;
}

/** What the calendar needs about each candidate's interview. */
export interface CalendarEntry {
  post: Pick<JobPost, "id" | "title">;
  c: HiringCandidate;
}

/** Left out for a read-only calendar (the recruiter's view). */
interface EventActions<E extends CalendarEntry> {
  onStart?: (entry: E) => void;
  onReschedule?: (entry: E) => void;
}

/** One interview on the calendar. Click it for details. */
function CalendarEvent<E extends CalendarEntry>({
  entry,
  alignRight,
  onStart,
  onReschedule,
}: { entry: E; alignRight: boolean } & EventActions<E>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, useCallback(() => setOpen(false), []));
  const { candidate } = entry.c;
  const interview = currentInterview(entry.c);
  if (!interview) return null;
  const startable = !!onStart && canStart(interview);
  const colour = interview.doneAt
    ? "bg-[#a1a1aa]"
    : startable || (!onStart && interview.acceptedAt)
      ? "bg-[#4f46ba]"
      : "bg-[#f9896b]";

  return (
    <div ref={ref} className="relative min-w-0 flex-1">
      <div className={`rounded p-2 ${colour}`}>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full min-w-0 gap-2 text-left"
        >
          <CandidateTile c={candidate} size={16} />
          <span className="flex min-w-0 flex-col text-[12px] leading-4 text-white">
            <span className="truncate">{candidate.name}</span>
            <span className="text-[#f3f3f3]">{clockTime(interview.at)}</span>
          </span>
        </button>
        {startable && (
          <button
            type="button"
            onClick={() => onStart?.(entry)}
            className="mt-1 flex w-full items-center justify-center gap-0.5 rounded bg-surface px-0.5 py-px text-[12px] leading-[18px] whitespace-nowrap text-ink hover:brightness-95"
          >
            Start Interview
            <Image src="/hiring/arrow-12.svg" alt="" width={12} height={12} />
          </button>
        )}
      </div>
      {open && (
        <div
          className={`absolute top-full z-20 mt-1 flex w-40 flex-col items-start gap-4 rounded-lg bg-surface p-3 shadow-[0px_9px_10px_rgba(98,198,84,0.18)] ${
            alignRight ? "right-0" : "left-0"
          }`}
        >
          <div className="flex w-full flex-col gap-0.5">
            <p className="text-button break-words text-ink">{candidate.name}</p>
            <p className="text-[12px] leading-[18px] break-words text-tertiary">{entry.post.title}</p>
          </div>
          <div className="flex flex-col gap-1 text-[12px] leading-[18px] text-ink">
            <p>{interviewWhen(interview.at, interview.timeZone)}</p>
            <p className="text-tertiary">
              {interview.doneAt
                ? "Done"
                : interview.startedAt
                  ? "In progress"
                  : interview.rescheduleRequest
                    ? "Candidate asked for another time"
                    : interview.acceptedAt
                      ? "Confirmed"
                      : "Awaiting the candidate’s reply"}
              {interview.rescheduledAt && !interview.doneAt ? " · moved" : ""}
            </p>
            <p className="flex items-center gap-2">
              {interview.format === "Video Call" && <Image src="/hiring/video-12.svg" alt="" width={12} height={12} />}
              {interview.format}
            </p>
            {interview.platform && <PlatformLogo platform={interview.platform} zoomWidth={32} />}
            {interview.format === "In person" && interview.address && <p className="break-words">{interview.address}</p>}
          </div>
          {onReschedule && !interview.startedAt && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onReschedule?.(entry);
              }}
              className="flex h-[23px] items-center rounded bg-selected px-3.5 text-button text-success shadow-input hover:brightness-[0.97]"
            >
              Reschedule
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Figma frame 437 — every upcoming interview, by month or week. */
export function InterviewCalendar<E extends CalendarEntry>({
  entries,
  title = "Interview Calendar",
  showDone = false,
  ...actions
}: { entries: E[]; title?: string; /** Also show finished interviews, greyed out. */ showDone?: boolean } & EventActions<E>) {
  const [view, setView] = useState<View>("month");
  const [anchor, setAnchor] = useState(() => new Date());
  const days = daysIn(view, anchor);
  const today = new Date();

  const move = (by: 1 | -1) =>
    setAnchor((a) => (view === "week" ? addDays(a, 7 * by) : new Date(a.getFullYear(), a.getMonth() + by, 1)));

  const upcoming = entries.filter((e) => {
    const interview = currentInterview(e.c);
    return interview && (showDone ? !e.c.rejected : isOpen(e.c) && !interview.doneAt);
  });
  const eventsOn = (day: Date) =>
    upcoming
      .filter((e) => isSameDay(new Date(currentInterview(e.c)!.at), day))
      .sort((a, b) => currentInterview(a.c)!.at.localeCompare(currentInterview(b.c)!.at));

  const period =
    view === "month"
      ? anchor.toLocaleDateString("en-IE", { month: "long", year: "numeric" })
      : `Week of ${days[0].toLocaleDateString("en-IE", { day: "numeric", month: "short", year: "numeric" })}`;

  return (
    <section className="w-full max-w-[1048px] rounded-2xl bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-body text-primary">{title}</h2>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-button text-primary">
            <button type="button" aria-label="Previous" onClick={() => move(-1)} className="rounded p-1 hover:bg-canvas">
              <Image src="/hiring/chev-week.svg" alt="" width={14} height={14} className="rotate-90" />
            </button>
            <span aria-live="polite">{period}</span>
            <button type="button" aria-label="Next" onClick={() => move(1)} className="rounded p-1 hover:bg-canvas">
              <Image src="/hiring/chev-week.svg" alt="" width={14} height={14} className="-rotate-90" />
            </button>
          </div>
          <span className="relative">
            <select
              aria-label="Calendar view"
              value={view}
              onChange={(e) => setView(e.target.value as View)}
              className="h-9 appearance-none rounded-lg border border-border-accent bg-surface pr-9 pl-3 text-button text-success outline-none focus:border-accent"
            >
              <option value="month">By Month</option>
              <option value="week">By Weeks</option>
            </select>
            <Image
              src="/hiring/chev-week.svg"
              alt=""
              width={14}
              height={14}
              className="pointer-events-none absolute top-[11px] right-3.5"
            />
          </span>
        </div>
      </div>

      {/* Scrolls sideways on small screens; the padding leaves room for an open event. */}
      <div className="max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 max-lg:pb-40">
        <div className="mt-6 max-lg:w-[760px]">
          <div className="grid grid-cols-7 text-center text-[12px] leading-[18px] text-disabled">
            {WEEKDAYS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-7 border-t border-l border-border-faint">
            {days.map((day, i) => {
              const outside = view === "month" && day.getMonth() !== anchor.getMonth();
              const isToday = isSameDay(day, today);
              return (
                <div
                  key={day.toDateString()}
                  className={`flex min-w-0 gap-1 border-r border-b border-border-faint p-[7px] ${
                    view === "week" ? "min-h-[160px]" : "min-h-[69px]"
                  }`}
                >
                  <span
                    className={`w-4 shrink-0 text-[12px] leading-[18px] ${
                      isToday ? "font-medium text-accent" : outside ? "text-disabled" : "text-ink"
                    }`}
                    aria-current={isToday ? "date" : undefined}
                  >
                    {day.getDate()}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    {eventsOn(day).map((entry) => (
                      <CalendarEvent
                        key={entry.post.id + entry.c.candidate.id}
                        entry={entry}
                        alignRight={i % 7 > 4}
                        {...actions}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
