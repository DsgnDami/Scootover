"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { LetterText } from "@/components/hiring/letter-text";
import {
  fromLocalInput,
  INTERVIEW_STAGE_NAME,
  interviewWhen,
  PLATFORM_NAME,
  toLocalInput,
} from "@/lib/hiring";
import type { PortalAction, PortalView } from "@/lib/portal";

const card = "flex flex-col gap-5 rounded-2xl bg-surface p-5 sm:p-8";
const primary =
  "flex h-10 w-fit items-center justify-center rounded-lg bg-brand-gradient px-5 text-button text-white shadow-input hover:brightness-105 disabled:opacity-40";
const secondary =
  "flex h-10 w-fit items-center justify-center rounded-lg border border-border-divider px-4 text-button text-primary hover:bg-canvas";
const field =
  "h-11 w-full rounded-lg border border-border-control bg-surface px-3.5 text-small text-primary outline-none focus:border-accent";
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Section({ title, done, children }: { title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <section className={card}>
      <h2 className="flex items-center gap-2 text-body-medium text-strong">
        {title}
        {done && <Image src="/hiring/badge-14.svg" alt="Done" width={14} height={14} />}
      </h2>
      {children}
    </section>
  );
}

/** The candidate's secure portal: interviews, documents, offer, contract and messages in one place. */
export function CandidatePortal({ token }: { token: string }) {
  const [data, setData] = useState<PortalView>();
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/portal?token=${encodeURIComponent(token)}`, { cache: "no-store" }).catch(() => undefined);
    if (!res) return setProblem("You’re offline. We’ll try again shortly.");
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return setProblem(body.error ?? "Something went wrong.");
    setProblem("");
    setData(body as PortalView);
  }, [token]);

  useEffect(() => {
    // Polling keeps the page in step with the company; the first call runs straight away.
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 5000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  const act = async (action: PortalAction, done: string) => {
    setBusy(true);
    setNotice("");
    try {
      const res = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...action, token }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(body.error ?? "That didn’t work. Try again.");
        return false;
      }
      setData(body as PortalView);
      setNotice(done);
      return true;
    } catch {
      setNotice("You’re offline. Try again in a moment.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-dvh bg-page px-4 py-8 sm:py-12">
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Image src="/brand/scootover-logo.svg" alt="ScootOver" width={140} height={32} className="h-8 w-auto" />
          <span className="flex items-center gap-2 rounded-full bg-mint-light px-3 py-1 text-caption text-success">
            <Image src="/icons/app/lock.svg" alt="" width={14} height={14} />
            Secure candidate portal
          </span>
        </header>

        {!data ? (
          <section className={card}>
            <p className="text-body text-tertiary">{problem || "Loading your portal…"}</p>
          </section>
        ) : (
          <Portal data={data} busy={busy} act={act} />
        )}

        {notice && (
          <p role="status" className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-ink px-4 py-2.5 text-[13px] text-white shadow-pop">
            {notice}
          </p>
        )}
        <p className="text-center text-caption text-disabled">
          Keep this link private: anyone with it can see your application. Files show by name only in this prototype.
        </p>
      </div>
    </div>
  );
}

function Portal({
  data,
  busy,
  act,
}: {
  data: PortalView;
  busy: boolean;
  act: (action: PortalAction, done: string) => Promise<boolean>;
}) {
  const first = data.candidate.split(" ")[0];
  const interview = data.interviews.at(-1);
  const open = data.status === "open";

  return (
    <>
      <section className={`${card} bg-ink-sheen text-white`}>
        <p className="text-caption text-white/70">{data.company}</p>
        <h1 className="text-title">Hi {first}, here’s your application for {data.jobTitle}</h1>
        <p className="text-body text-white/80">
          {data.status === "hired"
            ? `Congratulations, you’re hired! ${data.company} will be in touch about your first day.`
            : data.status === "closed"
              ? `${data.company} isn’t taking this application further. Thank you for your time.`
              : "Everything you need to do for this role happens here. We’ll keep it up to date."}
        </p>
      </section>

      {interview && (
        <Section
          title={`${INTERVIEW_STAGE_NAME[interview.stage]} · round ${data.interviews.length}`}
          done={!!interview.doneAt}
        >
          <InterviewBlock key={interview.at} interview={interview} open={open} busy={busy} act={act} />
        </Section>
      )}

      {data.checks && (
        <Section title="Documents requested" done={data.checks.items.every((i) => i.fileName)}>
          <p className="text-[14px] leading-6 text-tertiary">
            {data.company} needs these before making an offer. Upload each one here.
          </p>
          <ul className="flex flex-col divide-y divide-canvas">
            {data.checks.items.map((item) => (
              <CheckUpload key={item.label} label={item.label} fileName={item.fileName} disabled={!open || busy} act={act} />
            ))}
          </ul>
        </Section>
      )}

      {data.offer && (
        <Section title="Your offer" done={!!data.offer.acceptedAt}>
          <div className="rounded-md border border-[#e9ecef] p-4">
            <LetterText letter={data.offer} />
          </div>
          {data.offer.acceptedAt ? (
            <p className="text-[14px] text-success">You accepted on {day(data.offer.acceptedAt)}.</p>
          ) : (
            open && (
              <button type="button" disabled={busy} className={primary} onClick={() => act({ action: "acceptOffer" }, "Offer accepted")}>
                Accept offer
              </button>
            )
          )}
        </Section>
      )}

      {data.contract && (
        <Section title="Employment contract" done={!!data.contract.candidateSigned}>
          <div className="rounded-md border border-[#e9ecef] p-4">
            <LetterText letter={data.contract} />
          </div>
          {data.contract.companySigned && (
            <p className="text-[14px] text-tertiary">
              Signed by {data.contract.companySigned.name} for {data.company} on {day(data.contract.companySigned.at)}.
            </p>
          )}
          {data.contract.candidateSigned ? (
            <p className="text-[14px] text-success">
              You signed and returned it on {day(data.contract.candidateSigned.at)}.
            </p>
          ) : (
            open && <ContractSign name={data.candidate} busy={busy} act={act} />
          )}
        </Section>
      )}

      <Messages data={data} busy={busy} act={act} />
    </>
  );
}

function InterviewBlock({
  interview,
  open,
  busy,
  act,
}: {
  interview: PortalView["interviews"][number];
  open: boolean;
  busy: boolean;
  act: (action: PortalAction, done: string) => Promise<boolean>;
}) {
  const [moving, setMoving] = useState(false);
  const [when, setWhen] = useState(() => toLocalInput(interview.at, interview.timeZone));
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const pending = !interview.startedAt && !interview.doneAt;

  const where =
    interview.format === "Video Call"
      ? `Video call${interview.platform ? ` on ${PLATFORM_NAME[interview.platform]}` : ""}`
      : interview.format === "In person"
        ? `In person${interview.address ? ` at ${interview.address}` : ""}`
        : "Phone call";

  const request = async () => {
    const at = fromLocalInput(when, interview.timeZone);
    if (!at) return setError("Choose a date and time.");
    if (Date.parse(at) <= Date.now()) return setError("Choose a time in the future.");
    setError("");
    if (await act({ action: "requestReschedule", proposedAt: at, note }, "Request sent")) setMoving(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-[90px_1fr] gap-x-4 gap-y-2 text-[14px] leading-6">
        <dt className="text-tertiary">When</dt>
        <dd className="text-primary">{interviewWhen(interview.at, interview.timeZone)}</dd>
        <dt className="text-tertiary">Where</dt>
        <dd className="text-primary">{where}</dd>
        {interview.link && interview.acceptedAt && (
          <>
            <dt className="text-tertiary">Link</dt>
            <dd className="break-all text-success">
              <a href={interview.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {interview.link}
              </a>
            </dd>
          </>
        )}
        {interview.notes && (
          <>
            <dt className="text-tertiary">Notes</dt>
            <dd className="whitespace-pre-line text-primary">{interview.notes}</dd>
          </>
        )}
      </dl>

      {interview.doneAt ? (
        <p className="text-[14px] text-success">Done. Thanks for your time.</p>
      ) : interview.rescheduleRequest ? (
        <p className="rounded-lg bg-mint-light p-3 text-[14px] leading-6 text-success">
          You asked to move it to {interviewWhen(interview.rescheduleRequest.proposedAt, interview.timeZone)}. Waiting for the
          company to confirm.
        </p>
      ) : interview.acceptedAt ? (
        <p className="text-[14px] text-success">You’ve confirmed this interview.</p>
      ) : null}

      {open && pending && !moving && (
        <div className="flex flex-wrap gap-2">
          {!interview.acceptedAt && !interview.rescheduleRequest && (
            <button type="button" disabled={busy} className={primary} onClick={() => act({ action: "acceptInterview" }, "Interview confirmed")}>
              Accept interview
            </button>
          )}
          <button type="button" className={secondary} onClick={() => setMoving(true)}>
            Request another time
          </button>
        </div>
      )}

      {moving && (
        <div className="flex flex-col gap-3 rounded-2xl border border-border-control p-4">
          <label className="flex flex-col gap-1.5 text-[14px] text-tertiary">
            When suits you? ({interview.timeZone.replace(/_/g, " ")} time)
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} className={`${field} max-w-[320px]`} />
          </label>
          <label className="flex flex-col gap-1.5 text-[14px] text-tertiary">
            Note for the company (optional)
            <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} className={field} />
          </label>
          {error && <p className="text-caption text-red-600">{error}</p>}
          <div className="flex gap-2">
            <button type="button" disabled={busy} className={primary} onClick={request}>
              Send request
            </button>
            <button type="button" className={secondary} onClick={() => setMoving(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CheckUpload({
  label,
  fileName,
  disabled,
  act,
}: {
  label: string;
  fileName?: string;
  disabled: boolean;
  act: (action: PortalAction, done: string) => Promise<boolean>;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <span className="text-[14px] text-primary">{label}</span>
      {fileName ? (
        <span className="flex items-center gap-2 text-[14px] text-success">
          <Image src="/icons/app/google-doc.svg" alt="" width={14} height={14} />
          <span className="max-w-[220px] truncate">{fileName}</span>
        </span>
      ) : (
        <>
          <button type="button" disabled={disabled} className={secondary} onClick={() => input.current?.click()}>
            Upload
          </button>
          <input
            ref={input}
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.heic"
            className="sr-only"
            tabIndex={-1}
            aria-label={`Upload ${label}`}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void act({ action: "uploadCheck", label, fileName: file.name }, `${label} sent`);
            }}
          />
        </>
      )}
    </li>
  );
}

function ContractSign({
  name: defaultName,
  busy,
  act,
}: {
  name: string;
  busy: boolean;
  act: (action: PortalAction, done: string) => Promise<boolean>;
}) {
  const [name, setName] = useState(defaultName);
  const [agreed, setAgreed] = useState(false);
  const [fileName, setFileName] = useState("");
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border-control p-4">
      <p className="text-[14px] leading-6 text-tertiary">
        Sign by typing your name, or upload your signed copy as well. It goes straight back to the company.
      </p>
      <label className="flex flex-col gap-1.5 text-[14px] text-tertiary">
        Your full name
        <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className={`${field} font-display text-[18px] italic`} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={secondary} onClick={() => input.current?.click()}>
          {fileName ? "Change signed copy" : "Upload signed copy (optional)"}
        </button>
        {fileName && <span className="text-[14px] text-success">{fileName}</span>}
        <input
          ref={input}
          type="file"
          accept=".pdf,.doc,.docx"
          className="sr-only"
          tabIndex={-1}
          aria-label="Upload signed copy"
          onChange={(e) => {
            setFileName(e.target.files?.[0]?.name ?? "");
            e.target.value = "";
          }}
        />
      </div>
      <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-6 text-ink">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 size-4 accent-[#00ca4e]" />
        I’ve read the contract and I agree to sign it.
      </label>
      <button
        type="button"
        disabled={busy || !agreed || name.trim().length < 2}
        className={primary}
        onClick={() => act({ action: "signContract", name, fileName: fileName || undefined }, "Signed contract sent")}
      >
        Sign and return contract
      </button>
    </div>
  );
}

function Messages({
  data,
  busy,
  act,
}: {
  data: PortalView;
  busy: boolean;
  act: (action: PortalAction, done: string) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState("");
  return (
    <Section title={`Messages with ${data.company}`}>
      {data.messages.length === 0 ? (
        <p className="text-[14px] text-disabled">No messages yet. Ask anything about the role or the process.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {data.messages.map((m) => (
            <li
              key={m.at + m.from}
              className={`max-w-[85%] rounded-2xl px-4 py-2 text-[14px] leading-6 ${
                m.from === "candidate" ? "ml-auto bg-mint-light text-success" : "bg-canvas text-primary"
              }`}
            >
              <span className="block text-[12px] leading-[18px] text-tertiary">
                {m.from === "candidate" ? "You" : data.company} ·{" "}
                {new Date(m.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </span>
              {m.text}
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (draft.trim() && (await act({ action: "message", text: draft }, "Message sent"))) setDraft("");
        }}
      >
        <input
          value={draft}
          maxLength={1000}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message"
          aria-label="Message"
          className={field}
        />
        <button type="submit" disabled={busy} className={primary}>
          Send
        </button>
      </form>
    </Section>
  );
}
