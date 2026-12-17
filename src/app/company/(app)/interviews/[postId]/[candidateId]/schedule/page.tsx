"use client";

import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Field, input, invalid } from "@/components/company/post-fields";
import { ToolPicker } from "@/components/hiring/assessment-tools";
import { HiringHeader, NotFound } from "@/components/hiring/bits";
import { InterviewPlace, useInterviewPlace } from "@/components/hiring/interview-place";
import { Button } from "@/components/ui/button";
import { findTool, marketplaceHref, suggestedTools } from "@/lib/assessments";
import { useCompany } from "@/lib/company";
import {
  currentInterview,
  FORMATS,
  fromLocalInput,
  INTERVIEW_STAGE_NAME,
  type Interviewer,
  type InterviewFormat,
  isEmail,
  type InterviewStage,
  isOpen,
  linkPlatform,
  localTimeZone,
  interviewWhen,
  plannedRounds,
  scootyMeetLink,
  suggestedSlots,
  time24,
  toInterviewers,
  weekdayDate,
} from "@/lib/hiring";
import { RoundsStepper, ScootyDraftNote, ScootyFillButton } from "@/components/hiring/bits";
import { type HiringEntry, interviewsHref, useCollapsedRail, useHiring } from "@/lib/use-hiring";

const HOUR = 3_600_000;

const STAGES: { value: InterviewStage; label: string }[] = [
  { value: "final", label: "Final interview" },
  { value: "technical", label: "Extra technical round" },
];

const chosen = "border-accent bg-surface shadow-[0px_22px_20px_-12px_rgba(121,215,91,0.2)]";
const notChosen = "border-canvas bg-canvas hover:border-border-divider";

function Interviewers({ people, onChange }: { people: Interviewer[]; onChange: (people: Interviewer[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const close = () => {
    setName("");
    setEmail("");
    setErrors({});
    setAdding(false);
  };
  const add = () => {
    const n = name.trim();
    const e = email.trim();
    const next = {
      ...(!n && { name: "Enter their name" }),
      ...(!isEmail(e)
        ? { email: "Enter a valid email address" }
        : people.some((p) => p.email?.toLowerCase() === e.toLowerCase()) && { email: "They’re already invited" }),
    };
    setErrors(next);
    if (Object.keys(next).length) return;
    onChange([...people, { name: n, email: e }]);
    close();
  };
  // Enter adds the interviewer instead of sending the invite.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      add();
    } else if (e.key === "Escape") close();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        {people.map((p) => (
          <span
            key={p.email ?? p.name}
            className="flex min-h-9 max-w-full items-center gap-2 rounded-[41px] bg-[#f2f3f2] px-4 py-1.5 text-[14px] leading-6 text-ink"
          >
            <span className="min-w-0 break-words">
              {p.name}
              {p.email && <span className="text-tertiary"> · {p.email}</span>}
            </span>
            <button
              type="button"
              aria-label={`Remove ${p.name}`}
              onClick={() => onChange(people.filter((x) => x !== p))}
              className="shrink-0 hover:opacity-70"
            >
              <Image src="/hiring/chip-x.svg" alt="" width={12} height={12} />
            </button>
          </span>
        ))}
        {!adding && (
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
      {adding && (
        <div className="flex max-w-[613px] flex-col gap-4 rounded-2xl border border-border-control p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="interviewer-name" label="Interviewer’s name" error={errors.name}>
              <input
                id="interviewer-name"
                autoFocus
                value={name}
                maxLength={60}
                autoComplete="off"
                placeholder="e.g. Jane Murphy"
                onChange={(e) => setName(e.target.value)}
                onKeyDown={onKeyDown}
                className={`${input} h-12 text-body`}
                {...invalid("interviewer-name", errors.name)}
              />
            </Field>
            <Field id="interviewer-email" label="Email address" error={errors.email}>
              <input
                id="interviewer-email"
                type="email"
                value={email}
                autoComplete="off"
                placeholder="jane@company.com"
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={onKeyDown}
                className={`${input} h-12 text-body`}
                {...invalid("interviewer-email", errors.email)}
              />
            </Field>
          </div>
          <p className="text-caption text-tertiary">They’ll get the interview invite at this address.</p>
          <div className="flex gap-3">
            <Button type="button" variant="primary-sm" className="h-10 w-auto px-5" onClick={add}>
              Add
            </Button>
            <button type="button" onClick={close} className="h-10 px-4 text-[14px] text-tertiary hover:text-primary">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ScheduleForm({ entry: { post, bid, c }, onSent }: { entry: HiringEntry; onSent: () => void }) {
  const router = useRouter();
  const { state, updateCandidate, setInterviewRounds } = useCompany();
  const { candidate, interviews } = c;
  const previous = currentInterview(c);
  const backHref = interviewsHref(post.id, candidate.id);
  const [slots] = useState(suggestedSlots);
  const params = useSearchParams();
  const total = plannedRounds(c, bid.interviewRounds);
  const nextRound = interviews.length + 1;
  const [stage, setStage] = useState<InterviewStage>(
    params.get("stage") === "technical" || nextRound < total ? "technical" : "final",
  );
  const [drafted, setDrafted] = useState(false);
  const [tool, setTool] = useState(findTool(params.get("tool") ?? undefined)?.id);
  const [tools] = useState(() => suggestedTools(post.field, tool));
  const [people, setPeople] = useState<Interviewer[]>(
    previous?.interviewers?.length ? toInterviewers(previous.interviewers) : [{ name: "Hiring Manager" }],
  );
  const [format, setFormat] = useState<InterviewFormat>("Video Call");
  const [link, setLink] = useState(previous?.link ?? "");
  const [slot, setSlot] = useState<string | undefined>(slots[0]);
  const [custom, setCustom] = useState("");
  const place = useInterviewPlace(previous?.format === "In person" ? previous.address : undefined);
  const [errors, setErrors] = useState<{ names?: string; link?: string; place?: string; time?: string }>({});

  const city = state.profile.location?.city;
  const formatLabel = (f: InterviewFormat) => (f === "In person" && city ? `In person · ${city} office` : f);
  const at = slot ?? fromLocalInput(custom, localTimeZone());
  const rounds = interviews.filter((i) => i.doneAt).length;

  // Scooty drafts the invite; the company still checks it and presses Send.
  const scootyFill = () => {
    const after = previous ? Date.parse(previous.at) : 0;
    setStage(nextRound < Math.max(total, nextRound) ? "technical" : "final");
    if (nextRound < total && !tool) setTool(tools[0]?.id);
    setPeople(previous?.interviewers?.length ? toInterviewers(previous.interviewers) : [{ name: "Hiring Manager" }]);
    setFormat("Video Call");
    setLink(linkPlatform(previous?.link ?? "") ? previous!.link! : scootyMeetLink());
    setSlot(slots.find((s) => Date.parse(s) > after) ?? slots[0]);
    setErrors({});
    setDrafted(true);
  };

  const send = () => {
    const isVideo = format === "Video Call";
    const isInPerson = format === "In person";
    const platform = linkPlatform(link);
    const next = {
      ...(!people.length && { names: "Add at least one interviewer" }),
      ...(isVideo && !platform && { link: "Enter a Zoom or Google Meet link starting with https://" }),
      ...(isInPerson && !place.address && { place: "Enter the address" }),
      ...(!at
        ? { time: "Choose a time" }
        : Date.parse(at) <= Date.now()
          ? { time: "Choose a time in the future" }
          : previous && Date.parse(at) <= Date.parse(previous.at) && { time: "Choose a time after the last round" }),
    };
    setErrors(next);
    if (!at || Object.keys(next).length) return;
    onSent();
    if (isInPerson) place.save();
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
                interviewers: people,
                ...(isVideo && { platform, link: link.trim() }),
                ...(isInPerson && { address: place.address }),
                ...(stage === "technical" && tool && { assessment: tool }),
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
    ...(stage === "technical" ? [["Technical test", findTool(tool)?.name ?? "Run by your team"]] : []),
    ["Round", `${nextRound} of ${Math.max(total, nextRound)}`],
    ["Time", at ? interviewWhen(at, localTimeZone()) : "Not chosen"],
    [people.length > 1 ? "Interviewers" : "Interviewer", people.map((p) => p.name).join(", ") || "Not chosen"],
    ["Interview format", formatLabel(format)],
    ...(format === "In person" ? [["Address", place.address || "Not chosen"]] : []),
  ];

  return (
    <div className="flex flex-col gap-10 px-4 py-8 lg:px-[59px] lg:pt-[55px]">
      <HiringHeader
        candidate={candidate}
        title="Schedule next stage"
        detail={`${candidate.name} · ${post.title} · Round ${rounds} passed · Booking round ${nextRound} of ${Math.max(total, nextRound)}`}
        backHref={backHref}
      />
      <div className="flex flex-col gap-[26px] min-[90rem]:flex-row min-[90rem]:items-start">
        <div className="flex w-full max-w-[876px] flex-col gap-10 rounded-2xl bg-surface p-5 sm:gap-[54px] sm:p-[54px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <RoundsStepper
              value={Math.max(total, nextRound)}
              min={nextRound}
              onChange={(n) => setInterviewRounds(post.id, n)}
            />
            <ScootyFillButton onClick={scootyFill} />
          </div>
          {drafted && <ScootyDraftNote />}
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

          {stage === "technical" && (
            <section className="-mt-4 flex flex-col gap-2 sm:-mt-8">
              <h2 className="text-body-medium text-strong">Pick a tool for the technical round</h2>
              <p className="mb-3 text-[14px] leading-[22px] text-tertiary">
                Suggested for {post.field || "this role"} from the Scootover Marketplace.
              </p>
              <ToolPicker
                tools={tools}
                value={tool}
                onChange={setTool}
                moreHref={marketplaceHref(post.id, candidate.id)}
              />
            </section>
          )}

          <section className="flex flex-col gap-5">
            <h2 className="text-body-medium text-strong">2 · Who is interviewing?</h2>
            <Interviewers people={people} onChange={setPeople} />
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
            {format === "In person" && <InterviewPlace fields={place.fields} error={errors.place} />}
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
