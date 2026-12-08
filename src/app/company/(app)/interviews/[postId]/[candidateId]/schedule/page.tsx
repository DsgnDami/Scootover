"use client";

import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Field, input, invalid } from "@/components/company/post-fields";
import { HiringHeader, NotFound } from "@/components/hiring/bits";
import { Button } from "@/components/ui/button";
import { useCompany } from "@/lib/company";
import {
  currentInterview,
  FORMATS,
  fromLocalInput,
  INTERVIEW_STAGE_NAME,
  type InterviewFormat,
  type InterviewStage,
  isOpen,
  linkPlatform,
  localTimeZone,
  suggestedSlots,
  time24,
  weekdayDate,
} from "@/lib/hiring";
import { type HiringEntry, interviewsHref, useCollapsedRail, useHiring } from "@/lib/use-hiring";

const HOUR = 3_600_000;

const STAGES: { value: InterviewStage; label: string }[] = [
  { value: "final", label: "Final interview" },
  { value: "technical", label: "Extra technical round" },
];

const chosen = "border-accent bg-surface shadow-[0px_22px_20px_-12px_rgba(121,215,91,0.2)]";
const notChosen = "border-canvas bg-canvas hover:border-border-divider";

function Interviewers({ names, onChange }: { names: string[]; onChange: (names: string[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const add = () => {
    const name = text.trim();
    if (name && !names.some((n) => n.toLowerCase() === name.toLowerCase())) onChange([...names, name]);
    setText("");
    setAdding(false);
  };

  return (
    <div className="flex flex-wrap gap-3">
      {names.map((name) => (
        <span
          key={name}
          className="flex min-h-9 max-w-full items-center gap-2 rounded-[41px] bg-[#f2f3f2] px-4 text-[14px] leading-6 text-ink"
        >
          <span className="min-w-0 break-words">{name}</span>
          <button
            type="button"
            aria-label={`Remove ${name}`}
            onClick={() => onChange(names.filter((n) => n !== name))}
            className="shrink-0 hover:opacity-70"
          >
            <Image src="/hiring/chip-x.svg" alt="" width={12} height={12} />
          </button>
        </span>
      ))}
      {adding ? (
        <input
          autoFocus
          value={text}
          maxLength={60}
          aria-label="Interviewer’s name"
          placeholder="Name, then Enter"
          onChange={(e) => setText(e.target.value)}
          onBlur={add}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault(); // don't send the invite
              add();
            } else if (e.key === "Escape") {
              setText("");
              setAdding(false);
            }
          }}
          className="h-9 w-48 rounded-[41px] border border-accent bg-surface px-4 text-small text-primary outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="flex h-9 items-center gap-2 rounded-[41px] bg-selected px-4 text-[14px] leading-6 text-success hover:brightness-[0.97]"
        >
          Add Interviewer
          <Image src="/hiring/chip-plus.svg" alt="" width={12} height={12} />
        </button>
      )}
    </div>
  );
}

function ScheduleForm({ entry: { post, c }, onSent }: { entry: HiringEntry; onSent: () => void }) {
  const router = useRouter();
  const { state, updateCandidate } = useCompany();
  const { candidate, interviews } = c;
  const previous = currentInterview(c);
  const backHref = interviewsHref(post.id, candidate.id);
  const [slots] = useState(suggestedSlots);
  const [stage, setStage] = useState<InterviewStage>("final");
  const [names, setNames] = useState(previous?.interviewers ?? ["Hiring Manager"]);
  const [format, setFormat] = useState<InterviewFormat>("Video Call");
  const [link, setLink] = useState(previous?.link ?? "");
  const [slot, setSlot] = useState<string | undefined>(slots[0]);
  const [custom, setCustom] = useState("");
  const [errors, setErrors] = useState<{ names?: string; link?: string; time?: string }>({});

  const city = state.profile.location?.city;
  const formatLabel = (f: InterviewFormat) => (f === "In person" && city ? `In person · ${city} office` : f);
  const at = slot ?? fromLocalInput(custom, localTimeZone());
  const rounds = interviews.filter((i) => i.doneAt).length;

  const send = () => {
    const isVideo = format === "Video Call";
    const platform = linkPlatform(link);
    const next = {
      ...(!names.length && { names: "Add at least one interviewer" }),
      ...(isVideo && !platform && { link: "Enter a Zoom or Google Meet link starting with https://" }),
      ...(!at
        ? { time: "Choose a time" }
        : Date.parse(at) <= Date.now() && { time: "Choose a time in the future" }),
    };
    setErrors(next);
    if (!at || Object.keys(next).length) return;
    onSent();
    updateCandidate(post.id, candidate.id, (x) =>
      // Ignore a second click: only book once the last interview is done.
      currentInterview(x)?.doneAt
        ? {
            ...x,
            kept: false,
            interviews: [
              ...x.interviews,
              {
                stage,
                format,
                at,
                timeZone: localTimeZone(),
                email: previous?.email ?? candidate.email,
                interviewers: names,
                ...(isVideo && { platform, link: link.trim() }),
                requestedAt: new Date().toISOString(),
              },
            ],
          }
        : x,
    );
    router.push(backHref);
  };

  const summary = [
    ["Stage", INTERVIEW_STAGE_NAME[stage]],
    ["Time", at ? `${weekdayDate(at)}, ${time24(at)}` : "Not chosen"],
    [names.length > 1 ? "Interviewers" : "Interviewer", names.join(", ") || "Not chosen"],
    ["Interview format", formatLabel(format)],
  ];

  return (
    <div className="flex flex-col gap-10 px-4 py-8 lg:px-[59px] lg:pt-[55px]">
      <HiringHeader
        candidate={candidate}
        title="Schedule next stage"
        detail={`${candidate.name} · ${post.title} · Round ${rounds} passed`}
        backHref={backHref}
      />
      <div className="flex flex-col gap-[26px] min-[90rem]:flex-row min-[90rem]:items-start">
        <div className="flex w-full max-w-[876px] flex-col gap-10 rounded-2xl bg-surface p-5 sm:gap-[54px] sm:p-[54px]">
          <fieldset>
            <legend className="mb-5 text-body-medium text-strong">1 · Which stage?</legend>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              {STAGES.map(({ value, label }) => {
                const on = stage === value;
                return (
                  <label
                    key={value}
                    className={`flex min-h-[75px] flex-1 cursor-pointer items-center justify-between gap-3 rounded-2xl border p-6 has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                      on ? `${chosen} text-body-medium text-strong` : `${notChosen} text-body text-tertiary`
                    }`}
                  >
                    <input
                      type="radio"
                      name="stage"
                      checked={on}
                      onChange={() => setStage(value)}
                      className="sr-only"
                    />
                    {label}
                    <Image src={`/hiring/stage-${on ? "on" : "off"}.svg`} alt="" width={27} height={27} />
                  </label>
                );
              })}
            </div>
          </fieldset>

          <section className="flex flex-col gap-5">
            <h2 className="text-body-medium text-strong">2 · Who is interviewing?</h2>
            <Interviewers names={names} onChange={setNames} />
            {errors.names && <p className="text-caption text-red-600">{errors.names}</p>}
          </section>

          <fieldset className="flex flex-col gap-6">
            <legend className="mb-5 text-body-medium text-strong">3 · Interview format</legend>
            <div className="flex flex-wrap gap-2">
              {FORMATS.map((f) => {
                const on = format === f;
                return (
                  <label
                    key={f}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-[17px] text-[14px] leading-5 has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                      on ? "border-border-control bg-surface font-medium text-strong" : "border-canvas bg-canvas text-tertiary"
                    }`}
                  >
                    <input
                      type="radio"
                      name="format"
                      checked={on}
                      onChange={() => setFormat(f)}
                      className="sr-only"
                    />
                    <Image src="/hiring/format.svg" alt="" width={16} height={16} />
                    {formatLabel(f)}
                  </label>
                );
              })}
            </div>
            {format === "Video Call" && (
              <div className="max-w-[613px]">
                <Field id="link" label="Meeting link" error={errors.link}>
                  <input
                    id="link"
                    type="url"
                    value={link}
                    placeholder="Enter your Zoom or Google Meet link"
                    onChange={(e) => setLink(e.target.value)}
                    className={`${input} h-12 text-body`}
                    {...invalid("link", errors.link)}
                  />
                </Field>
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              {slots.map((s) => {
                const on = slot === s;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSlot(s)}
                    className={`flex min-h-[89px] flex-col justify-center gap-2 rounded-2xl border px-4 text-left sm:px-[23px] ${on ? chosen : notChosen}`}
                  >
                    <span className="text-[14px] leading-5 text-tertiary">{weekdayDate(s)}</span>
                    <span className="text-body-medium text-strong">
                      {time24(s)} – {time24(new Date(Date.parse(s) + HOUR).toISOString())}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={!slot}
                onClick={() => setSlot(undefined)}
                className={`flex min-h-[89px] flex-col items-center justify-center gap-2 rounded-2xl border px-4 text-[14px] leading-6 text-tertiary sm:px-[23px] ${slot ? notChosen : chosen}`}
              >
                <Image src="/hiring/chip-plus.svg" alt="" width={12} height={12} />
                Pick another time
              </button>
            </div>
            {!slot && (
              <input
                type="datetime-local"
                aria-label="Date and time"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                className={`${input} h-12 max-w-[320px] min-w-0 text-body`}
              />
            )}
            {errors.time && <p className="text-caption text-red-600">{errors.time}</p>}
          </fieldset>
        </div>

        <aside className="flex w-full max-w-[342px] shrink-0 flex-col gap-8 rounded-2xl border border-dashed border-border-dashed bg-surface p-6 shadow-faint sm:p-8">
          <h2 className="text-body-medium text-strong">Summary</h2>
          <dl className="grid grid-cols-[110px_1fr] gap-x-6 gap-y-5 text-[14px] leading-[22px] text-ink">
            {summary.map(([label, value]) => (
              <div key={label} className="contents">
                <dt>{label}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <Button onClick={send}>Send Invite</Button>
        </aside>
      </div>
    </div>
  );
}

/** Figma frame 474 — book the next interview after one is done. */
export default function ScheduleNextStagePage() {
  const { postId, candidateId } = useParams<{ postId: string; candidateId: string }>();
  const { ready } = useCompany();
  const { findEntry } = useHiring();
  const [sent, setSent] = useState(false);
  useCollapsedRail();
  const entry = findEntry(postId, candidateId);

  if (!ready) return null;
  const last = entry && currentInterview(entry.c);
  // Sending also fails these checks, so keep showing the form until Interviews opens.
  if (!entry || (!sent && (!isOpen(entry.c) || !last?.doneAt || last.stage === "final" || entry.c.checks))) {
    return <NotFound what="Interview to schedule" href="/company/interviews" back="Back to interviews" />;
  }
  return <ScheduleForm entry={entry} onSent={() => setSent(true)} />;
}
