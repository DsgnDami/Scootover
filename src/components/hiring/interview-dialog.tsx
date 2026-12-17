"use client";

import Image from "next/image";
import { InterviewPlace, useInterviewPlace } from "@/components/hiring/interview-place";
import { useMemo, useState } from "react";
import { Field, input, invalid, SelectBox } from "@/components/company/post-fields";
import { Button } from "@/components/ui/button";
import { Divider } from "@/components/ui/fields";
import { CloseX, Modal } from "@/components/ui/modal";
import type { Candidate } from "@/lib/candidates";
import {
  FORMATS,
  fromLocalInput,
  type InterviewDetails,
  type InterviewFormat,
  isEmail,
  linkPlatform,
  localTimeZone,
  PLATFORM_NAME,
  scootyMeetLink,
  suggestedSlots,
  timeZones,
  toLocalInput,
  type VideoPlatform,
} from "@/lib/hiring";
import { CandidateTile, PlatformLogo, ScootyDraftNote, ScootyFillButton } from "./bits";

type Errors = Partial<Record<"when" | "email" | "link" | "place", string>>;

/** Figma frame 416 — ask a candidate to an interview, or move one that's already booked. */
export function InterviewDialog({
  candidate,
  initial,
  notBefore,
  onSubmit,
  onClose,
}: {
  candidate: Candidate;
  /** The booked interview, when rescheduling. */
  initial?: InterviewDetails;
  /** The previous round's time: a later round can't be booked before it. */
  notBefore?: string;
  onSubmit: (details: InterviewDetails) => void;
  onClose: () => void;
}) {
  const zones = useMemo(() => timeZones(), []);
  const [format, setFormat] = useState<InterviewFormat>(initial?.format ?? "Video Call");
  const [timeZone, setTimeZone] = useState(initial?.timeZone ?? localTimeZone());
  const [when, setWhen] = useState(initial ? toLocalInput(initial.at, initial.timeZone) : "");
  const [email, setEmail] = useState(initial?.email ?? candidate.email);
  const [platform, setPlatform] = useState<VideoPlatform>(initial?.platform ?? "zoom");
  const [link, setLink] = useState(initial?.link ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const place = useInterviewPlace(initial?.format === "In person" ? initial.address : undefined);
  const isVideo = format === "Video Call";
  const [drafted, setDrafted] = useState(false);

  // Scooty drafts the request; the company still presses Send.
  const scootyFill = () => {
    const after = Math.max(Date.now(), notBefore ? Date.parse(notBefore) : 0, initial ? Date.parse(initial.at) : 0);
    const slot = suggestedSlots().find((s) => Date.parse(s) > after) ?? suggestedSlots().at(-1)!;
    setFormat("Video Call");
    setPlatform("meet");
    if (linkPlatform(link) !== "meet") setLink(scootyMeetLink());
    setWhen(toLocalInput(slot, timeZone));
    if (!isEmail(email)) setEmail(candidate.email);
    setNotes((n) => n || `Hi ${candidate.name.split(" ")[0]}, looking forward to speaking with you. The call takes about an hour.`);
    setErrors({});
    setDrafted(true);
  };

  const submit = () => {
    const at = fromLocalInput(when, timeZone);
    const next: Errors = {};
    if (!when) next.when = "Choose a date and time";
    else if (!at) next.when = "That time doesn’t exist in this time zone";
    else if (Date.parse(at) <= Date.now()) next.when = "Choose a time in the future";
    else if (notBefore && Date.parse(at) <= Date.parse(notBefore)) next.when = "Choose a time after the previous round";
    if (!isEmail(email)) next.email = "Enter a valid email address";
    if (format === "In person" && !place.address) next.place = "Enter the address";
    if (isVideo && linkPlatform(link) !== platform) {
      next.link = `Enter a ${PLATFORM_NAME[platform]} link starting with https://`;
    }
    setErrors(next);
    if (!at || Object.keys(next).length) return;
    if (format === "In person") place.save();
    onSubmit({
      format,
      at,
      timeZone,
      email: email.trim(),
      ...(isVideo && { platform, link: link.trim() }),
      ...(format === "In person" && { address: place.address }),
      interviewers: initial?.interviewers,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <Modal
      labelledBy="interview-title"
      onClose={onClose}
      dim="dark"
      className="max-h-[calc(100dvh-2rem)] max-w-[645px] overflow-y-auto p-6 shadow-brand-soft sm:max-h-[830px] sm:p-14"
    >
      <span className="absolute top-8 right-8">
        <CloseX onClick={onClose} />
      </span>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex flex-col gap-8"
      >
        <div className="flex flex-col gap-4 pr-8 sm:pr-0">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
            <h2 id="interview-title" className="text-title text-strong">
              {initial ? "Reschedule Interview" : "Request Interview"}
            </h2>
            <span className="flex items-center gap-2.5 text-body text-value">
              <CandidateTile c={candidate} size={24} />
              {candidate.name}
            </span>
          </div>
          <Divider />
          <div className="flex justify-end">
            <ScootyFillButton onClick={scootyFill} />
          </div>
          {drafted && <ScootyDraftNote />}
        </div>

        <div className="flex flex-col gap-6">
          <Field id="format" label="Interview Type">
            <span className="relative block">
              <select
                id="format"
                value={format}
                onChange={(e) => setFormat(e.target.value as InterviewFormat)}
                className={`h-[52px] w-full appearance-none rounded-[10px] border border-border-control bg-surface pr-10 text-small text-primary shadow-control outline-none focus:border-accent ${
                  isVideo ? "pl-[42px]" : "pl-[18px]"
                }`}
              >
                {FORMATS.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
              {isVideo && (
                <Image
                  src="/hiring/format.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="pointer-events-none absolute top-[18px] left-[18px]"
                />
              )}
              <Image
                src="/hiring/chev-field.svg"
                alt=""
                width={16}
                height={16}
                className="pointer-events-none absolute top-[18px] right-3"
              />
            </span>
          </Field>

          <Field id="when" label="Date & Time" error={errors.when}>
            <span className="relative block">
              <Image
                src="/hiring/cal-field.svg"
                alt=""
                width={16}
                height={16}
                className="pointer-events-none absolute top-[18px] left-3"
              />
              <input
                id="when"
                type="datetime-local"
                value={when}
                onChange={(e) => setWhen(e.target.value)}
                className="h-[52px] w-full min-w-0 rounded-[10px] border border-border-control bg-surface pr-3 pl-9 text-body text-label shadow-control outline-none focus:border-accent aria-invalid:border-red-500"
                {...invalid("when", errors.when)}
              />
            </span>
          </Field>

          <Field id="timeZone" label="Time Zone">
            <span className="relative block [&_select]:pl-10">
              <Image
                src="/hiring/earth.svg"
                alt=""
                width={16}
                height={16}
                className="pointer-events-none absolute top-4 left-4 z-10"
              />
              <SelectBox id="timeZone" value={timeZone} options={zones} onChange={setTimeZone} />
            </span>
          </Field>

          <Field id="email" label="Candidate Email" error={errors.email}>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${input} h-12 text-body`}
              {...invalid("email", errors.email)}
            />
          </Field>
        </div>

        {format === "In person" && (
          <div className="sm:mt-4">
            <InterviewPlace fields={place.fields} error={errors.place} />
          </div>
        )}

        {isVideo && (
          <div className="flex flex-col gap-6 sm:mt-4">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-4 text-body text-value">Select a Video Platform</legend>
              {(["zoom", "meet"] as const).map((p) => (
                <label
                  key={p}
                  className="flex h-[34px] w-fit cursor-pointer items-center gap-4 rounded focus-within:outline-2 focus-within:outline-accent"
                >
                  <input
                    type="radio"
                    name="platform"
                    checked={platform === p}
                    onChange={() => setPlatform(p)}
                    className="sr-only"
                  />
                  <Image src={`/hiring/radio-${platform === p ? "on" : "off"}.svg`} alt="" width={18} height={18} />
                  <PlatformLogo platform={p} zoomWidth={54} />
                </label>
              ))}
            </fieldset>
            <Field id="link" label="Enter Meeting Link" error={errors.link}>
              <span className="relative block">
                <input
                  id="link"
                  type="url"
                  value={link}
                  placeholder={`Enter your ${PLATFORM_NAME[platform]} meeting link`}
                  onChange={(e) => setLink(e.target.value)}
                  className={`${input} h-12 pr-10! text-body`}
                  {...invalid("link", errors.link)}
                />
                <Image
                  src="/hiring/link.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="pointer-events-none absolute top-4 right-4"
                />
              </span>
            </Field>
          </div>
        )}

        <div className="sm:mt-4">
          <Field id="notes" label="Custom notes (optional)">
            <textarea
              id="notes"
              value={notes}
              placeholder="Enter message"
              onChange={(e) => setNotes(e.target.value)}
              className={`${input} block h-24 resize-y py-3.5 text-body`}
            />
          </Field>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary-md">
            {initial ? "Reschedule Interview" : "Schedule Interview"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
