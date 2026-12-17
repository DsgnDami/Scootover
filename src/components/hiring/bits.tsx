import Image from "next/image";
import Link from "next/link";
import { CandidatePhoto } from "@/components/candidates/candidate-photo";
import type { Candidate } from "@/lib/candidates";
import { type InterviewFormat, MAX_ROUNDS, PLATFORM_NAME, type VideoPlatform } from "@/lib/hiring";

type Person = Pick<Candidate, "name" | "photo">;

const PHOTO = {
  16: "size-4 rounded-[3px]",
  20: "size-5 rounded-[3.75px] border-[0.938px] border-white",
  24: "size-6 rounded-[4.5px] border-[1.125px] border-white",
  32: "size-8 rounded-md border-[1.5px] border-white",
  33: "size-[33px] rounded-[6.188px] border-[1.547px] border-white",
  64: "size-16 rounded-xl border-[3px] border-white",
};

/** Square candidate photo with a white edge and soft shadow. */
export function CandidateTile({ c, size }: { c: Person; size: keyof typeof PHOTO }) {
  return (
    <span className={`relative block shrink-0 overflow-hidden bg-[#e0e0e0] shadow-[0px_5px_10px_rgba(0,0,0,0.15)] ${PHOTO[size]}`}>
      <CandidatePhoto c={c} sizes={`${size}px`} />
    </span>
  );
}

/** Dashed tag with the video platform's logo. */
export function PlatformBadge({ platform, large }: { platform: VideoPlatform; large?: boolean }) {
  return (
    <span
      className={`flex shrink-0 items-center border border-dashed border-disabled ${
        large ? "rounded-[5.8px] px-[8.7px] py-[7.3px]" : "rounded px-1.5 py-[5px]"
      }`}
    >
      <PlatformLogo platform={platform} zoomWidth={large ? 46.545 : 32} />
    </span>
  );
}

export function PlatformLogo({ platform, zoomWidth }: { platform: VideoPlatform; zoomWidth: number }) {
  if (platform === "zoom") {
    return <Image src="/hiring/zoom.png" alt={PLATFORM_NAME.zoom} width={zoomWidth} height={zoomWidth * 0.225} />;
  }
  // Same width as Figma's Google Meet logo on the form, scaled to match Zoom in tags.
  const width = zoomWidth * 1.886;
  return <Image src="/hiring/gmeet.svg" alt={PLATFORM_NAME.meet} width={width} height={width * 0.1543} />;
}

/** "▢ Video Call [zoom]" */
export function FormatLabel({
  format,
  platform,
  address,
}: {
  format: InterviewFormat;
  platform?: VideoPlatform;
  address?: string;
}) {
  return (
    <span className="flex flex-col gap-0.5">
      <span className="flex items-center gap-2.5">
        <span className="flex items-center gap-1.5 text-[14px] leading-6 whitespace-nowrap text-[#18181b]">
          {format === "Video Call" && <Image src="/hiring/video-14.svg" alt="" width={14} height={14} />}
          {format}
        </span>
        {platform && <PlatformBadge platform={platform} />}
      </span>
      {format === "In person" && address && (
        <span className="text-[12px] leading-[18px] break-words text-tertiary">{address}</span>
      )}
    </span>
  );
}

/** The part of a progress track that's still to come. */
export const TRACK_HATCH = {
  backgroundImage: "repeating-linear-gradient(114deg, #e4eae4 0 2.35px, transparent 2.35px 4.84px)",
};

/** Dark bar at the top of the scheduling and checks pages. */
export function HiringHeader({
  candidate,
  title,
  detail,
  backHref,
}: {
  candidate: Person;
  title: string;
  detail: string;
  backHref: string;
}) {
  return (
    <header className="flex min-h-[72px] w-full max-w-[721px] items-center gap-4 rounded-[10px] border border-strong bg-ink px-[19px] py-4 shadow-job sm:gap-6">
      <Link href={backHref} aria-label="Back to interviews" className="shrink-0 rounded hover:opacity-80">
        <Image src="/icons/app/arrow-left-white.svg" alt="" width={24} height={24} />
      </Link>
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
        <CandidateTile c={candidate} size={32} />
        <h1 className="text-title text-white">{title}</h1>
        <p className="text-[14px] leading-6 text-disabled">{detail}</p>
      </div>
    </header>
  );
}

/** Dashed button that stands in for someone who can't use ScootOver yet. */
export function DemoButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-fit rounded-lg border border-dashed border-border-dashed px-3 py-1.5 text-left text-caption text-tertiary hover:text-primary"
    >
      Demo: {children}
    </button>
  );
}

export function NotFound({ what, href, back }: { what: string; href: string; back: string }) {
  return (
    <div className="flex flex-col items-start gap-4 p-10">
      <p className="text-title text-primary">{what} not found</p>
      <Link href={href} className="text-success underline">
        {back}
      </Link>
    </div>
  );
}

/** Hatched backdrop from Figma's document previews and upload areas. */
export function HatchedPage({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-clip rounded-2xl border border-[#f3f3f3] bg-[#fbfbfb] p-5 ${className}`}
    >
      {/* Figma overlaps these rows: each is 252.6px tall but repeats every 243.2px. */}
      {[0, 1, 2, 3].map((row) => (
        <Image
          key={row}
          src="/candidates/upload-hatch.svg"
          alt=""
          width={1103.78}
          height={252.58}
          className="absolute left-[-259.5px] max-w-none"
          style={{ top: -22.5 + row * 243.2 }}
        />
      ))}
      <div className="relative flex w-full justify-center">{children}</div>
    </div>
  );
}

/** How many interview rounds the job has. Rounds already booked can't be removed. */
export function RoundsStepper({
  value,
  min = 1,
  onChange,
}: {
  value: number;
  min?: number;
  onChange: (rounds: number) => void;
}) {
  const step =
    "flex size-[30px] items-center justify-center rounded-[7px] border border-border-divider text-[16px] text-ink hover:bg-canvas disabled:opacity-40";
  return (
    <div className="flex items-center gap-3 text-[14px] leading-6 text-tertiary">
      <span>Interview rounds for this job</span>
      <button
        type="button"
        aria-label="Fewer interview rounds"
        disabled={value <= Math.max(1, min)}
        onClick={() => onChange(value - 1)}
        className={step}
      >
        −
      </button>
      <span aria-live="polite" className="w-4 text-center text-body-medium text-strong">
        {value}
      </span>
      <button
        type="button"
        aria-label="More interview rounds"
        disabled={value >= MAX_ROUNDS}
        onClick={() => onChange(value + 1)}
        className={step}
      >
        +
      </button>
    </div>
  );
}

/** Lets Scooty draft the form. The company still reviews it and presses Send. */
export function ScootyFillButton({ onClick, label = "Let Scooty fill this in" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-10 items-center gap-2 rounded-lg bg-selected pr-4 pl-1.5 text-button text-success shadow-input hover:brightness-[0.97]"
    >
      <Image src="/scooty/scooty-head.png" alt="" width={28} height={28} className="size-7 rounded-md object-cover" />
      {label}
    </button>
  );
}

export function ScootyDraftNote() {
  return (
    <p role="status" className="rounded-lg bg-mint-light p-3.5 text-small text-success">
      Scooty filled this in from the last round and the next free slots. Check it over, change anything you like,
      then press Send. Nothing goes out until you do.
    </p>
  );
}
