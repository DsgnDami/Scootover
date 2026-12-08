"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ScootyAvatar } from "./scooty-panel";

export interface TourStepConfig {
  /** Sidebar item lifted above the overlay, if any. */
  nav?: string;
  title: string;
  body: string;
  note?: string;
  /** Use the full-width text box; otherwise text wraps at 315px. */
  wide?: boolean;
  /** Popover position on desktop, from the Figma frames. */
  top: number;
  left: number;
  /** Popover width on desktop (407px unless the frame differs). */
  width?: number;
}

export interface TourConfig {
  steps: TourStepConfig[];
  /** Scooty's opening message. */
  intro: (name: string) => string;
  /** Top of the intro popover on desktop. */
  introTop: number;
  /** Label of the last step's button. */
  finishLabel: string;
}

/** The six recruiter tour steps (Figma "MacBook Pro 14" - 261/455/460/461/462/262"). */
const RECRUITER_STEPS: TourStepConfig[] = [
  {
    nav: "jobs",
    title: "Start here",
    body: "Browse open roles and place a bid on any that fits. Each bid spends one token.",
    note: "One token, one bid.",
    top: 87,
    left: 215,
  },
  {
    nav: "bids",
    title: "Track your bids",
    body: "Every bid you place lands here. When a company responds, I’ll let you know, you won’t need to keep checking back.",
    top: 197,
    left: 210.5,
  },
  {
    nav: "contracts",
    title: "All your live work in one place",
    wide: true,
    body: "Every winning bid becomes a contract here, track its terms, candidates and activity from start to close.",
    top: 197,
    left: 215,
  },
  {
    nav: "candidates",
    title: "Your talent pool",
    wide: true,
    body: "Add and manage the people you pitch. Drop in a résumé and I’ll draft the profile for you to check.",
    top: 197,
    left: 215,
  },
  {
    nav: "analytics",
    title: "How you're doing",
    wide: true,
    body: "Your bids, win rate, and earnings over time, in one place.",
    top: 197,
    left: 215,
  },
  {
    title: "This is Scooty",
    body: "Pull me in whenever; to match a candidate, sanity-check a bid, or see where things stand. I’ll stay quiet until you do.",
    top: 466,
    left: 215,
  },
];

export const RECRUITER_TOUR: TourConfig = {
  steps: RECRUITER_STEPS,
  intro: (name) =>
    `Hi ${name} — I'm Scooty. I help you find roles, line up your candidates, and I keep an eye on your bids so you're never left guessing. Want a quick tour, or would you rather look around yourself?`,
  introTop: 286,
  finishLabel: "Got it",
};

/** Dimmed backdrop used by the tour (Figma "Rectangle 28", black 30%). */
export function TourOverlay() {
  return <div aria-hidden className="fixed inset-0 z-40 bg-black/30" />;
}

const popover =
  "fixed z-50 flex flex-col rounded-[20px] bg-surface p-6 shadow-pop max-lg:inset-x-4 max-lg:bottom-4 lg:w-(--tour-width) lg:top-(--tour-top)";

const place = (top: number, width = 407, left?: number) =>
  ({
    "--tour-top": `${top}px`,
    "--tour-width": `${width}px`,
    ...(left === undefined ? {} : { "--tour-left": `${left}px` }),
  }) as React.CSSProperties;

/** Figma "Frame 844" — Scooty introduces itself and offers the tour. */
export function ScootyIntro({
  text,
  top,
  onTour,
  onSkip,
}: {
  text: string;
  top: number;
  onTour: () => void;
  onSkip: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scooty-intro-title"
      className={`${popover} gap-8 lg:left-8`}
      style={place(top)}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <ScootyAvatar size="lg" />
          <div className="flex flex-col gap-2.5 whitespace-nowrap">
            <p id="scooty-intro-title" className="text-trim text-title text-primary">
              Scooty
            </p>
            <p className="text-trim text-small text-disabled">Your assistant on Scootover</p>
          </div>
        </div>
        <button type="button" onClick={onSkip} aria-label="Close" className="size-3 shrink-0">
          <Image src="/icons/app/close-grey.svg" alt="" width={12} height={12} />
        </button>
      </div>
      <div className="flex flex-col gap-10">
        <p className="text-trim text-small max-w-[353px] text-tertiary">{text}</p>
        <div className="flex justify-between gap-4">
          <Button variant="primary-sm" className="w-[168px]" onClick={onTour}>
            Show me around
          </Button>
          <Button variant="outline-sm" className="w-[168px]" onClick={onSkip}>
            I’ll explore myself
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Figma "Frame 1984077641" — one tour step popover. */
export function TourStep({
  steps,
  finishLabel,
  index,
  onNext,
  onSkip,
}: {
  steps: TourStepConfig[];
  finishLabel: string;
  index: number;
  onNext: () => void;
  onSkip: () => void;
}) {
  const step = steps[index];
  const last = index === steps.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-step-title"
      className={`${popover} gap-6 lg:left-(--tour-left)`}
      style={place(step.top, step.width, step.left)}
    >
      <p className="text-trim text-caption text-primary">
        {index + 1}/{steps.length}
      </p>
      <div className="flex flex-col gap-4">
        <h2 id="tour-step-title" className="text-trim text-title text-primary">
          {step.title}
        </h2>
        <p
          className={`text-trim text-[16px] leading-[1.5] text-tertiary ${step.wide ? "" : "max-w-[315px]"}`}
        >
          {step.body}
        </p>
      </div>
      {step.note && (
        <div className="flex items-center gap-2.5 rounded bg-chip p-1">
          <span className="flex rounded bg-surface p-0.5">
            <Image src="/icons/app/token.svg" alt="" width={14.4} height={14.4} />
          </span>
          <span className="text-trim text-small text-tertiary">{step.note}</span>
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1" aria-hidden>
          {steps.map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-[40px] ${i === index ? "w-4 bg-accent" : "w-2 bg-dot"}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-3">
          {!last && (
            <Button variant="outline-sm" onClick={onSkip}>
              Skip
            </Button>
          )}
          <Button variant="primary-sm" onClick={onNext}>
            {last ? finishLabel : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
}
