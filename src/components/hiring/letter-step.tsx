"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Letter } from "@/lib/hiring";
import { escapeHtml } from "@/lib/sanitize-html";
import { HatchedPage } from "./bits";
import { LetterText } from "./letter-text";
import { RichTextEditor } from "./rich-text-editor";

const ACCEPT = /\.(pdf|docx?)$/i;

/** Headings from Figma's template, for the company to fill in. */
const template = (name: string, position: string) =>
  [
    `<h2>Dear ${escapeHtml(name)}</h2>`,
    `<p>Position: ${escapeHtml(position)}</p>`,
    "<p>Start Date:</p>",
    "<p>Salary:</p>",
    "<p>References</p>",
  ].join("<p><br></p>");

const hasText = (html: string) => /\S/.test(html.replace(/<[^>]*>|&nbsp;/g, ""));

function ModeButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button
      type="button"
      variant="outline-sm"
      aria-pressed={active}
      onClick={onClick}
      className={`whitespace-nowrap ${active ? "bg-mint-light" : ""}`}
    >
      {children}
    </Button>
  );
}

/** Figma frames 444–449 — write or upload a letter, then send it. */
export function LetterStep({
  noun,
  name,
  position,
  letter,
  sendLabel,
  sentLabel,
  startWith,
  offerToNotify = false,
  signAs,
  onSend,
}: {
  /** e.g. "Employment Contract" */
  noun: string;
  name: string;
  position: string;
  /** Set once it's been sent; it can't be changed after that. */
  letter?: Letter;
  sendLabel: string;
  sentLabel: string;
  startWith: "upload" | "editor";
  /** Shows the "Send to" checkboxes. */
  offerToNotify?: boolean;
  /** The company must sign before sending (employment contracts). Names who signs for. */
  signAs?: { company: string; name: string };
  onSend: (letter: Letter) => void;
}) {
  const [mode, setMode] = useState(startWith);
  const [html, setHtml] = useState(() => template(name, position));
  const [fileName, setFileName] = useState("");
  const [notify, setNotify] = useState(true);
  const [error, setError] = useState("");
  const [signer, setSigner] = useState(signAs?.name ?? "");
  const [agreed, setAgreed] = useState(false);
  const signed = !signAs || (signer.trim().length > 1 && agreed);
  const fileInput = useRef<HTMLInputElement>(null);

  const pick = (file?: File) => {
    if (!file) return;
    if (!ACCEPT.test(file.name)) return setError("Choose a PDF or Word document.");
    setError("");
    setFileName(file.name);
  };

  const switchTo = (next: typeof mode) => () => {
    setMode(next);
    setError("");
  };

  const ready = (mode === "editor" ? hasText(html) : !!fileName) && signed;
  const notifying = letter ? letter.recruiterNotified : notify;

  return (
    <div className="flex flex-col gap-8 rounded-2xl bg-surface p-4 sm:p-10">
      {letter ? (
        <div className="max-w-[715px] rounded-md border border-[#e9ecef] p-4">
          <LetterText letter={letter} />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-4">
            <ModeButton active={mode === "editor"} onClick={switchTo("editor")}>
              Create Using Editor
              <Image src="/hiring/pencil-20.svg" alt="" width={20} height={20} className="ml-1" />
            </ModeButton>
            <ModeButton active={mode === "upload"} onClick={switchTo("upload")}>
              Upload {noun}
            </ModeButton>
          </div>
          {mode === "editor" ? (
            <RichTextEditor label={noun} initialHtml={html} onChange={setHtml} />
          ) : (
            <div className="flex flex-col gap-2">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  pick(e.dataTransfer.files[0]);
                }}
              >
                <HatchedPage className="h-[135px] w-full max-w-[477px] shadow-faint">
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    className="flex min-h-9 max-w-full items-center gap-2 rounded-lg bg-selected px-3.5 py-1.5 text-button text-success shadow-input hover:brightness-[0.97]"
                  >
                    <span className="min-w-0 break-all">{fileName || `Upload ${noun}`}</span>
                    <Image src="/icons/app/google-doc.svg" alt="" width={16} height={16} className="shrink-0" />
                  </button>
                </HatchedPage>
              </div>
              <p className="text-caption text-tertiary">
                PDF or Word. Only the file’s name is saved for now, so nobody can open it here yet.
              </p>
              <input
                ref={fileInput}
                type="file"
                accept=".pdf,.doc,.docx"
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => {
                  pick(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>
          )}
        </>
      )}

      {signAs && !letter && (
        <fieldset className="flex max-w-[613px] flex-col gap-4 rounded-2xl border border-border-control p-5">
          <legend className="px-1 text-body-medium text-strong">Sign before sending</legend>
          <p className="text-[14px] leading-6 text-tertiary">
            The contract goes to {name} with your signature. They sign and return it through their secure portal.
          </p>
          <label className="flex flex-col gap-2 text-[14px] text-tertiary">
            Your full name
            <input
              value={signer}
              onChange={(e) => setSigner(e.target.value)}
              maxLength={80}
              autoComplete="name"
              className="h-11 rounded-lg border border-border-control px-3.5 font-display text-[18px] text-primary italic outline-none focus:border-accent"
            />
          </label>
          <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-6 text-ink">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 size-4 accent-[#00ca4e]"
            />
            I sign this employment contract on behalf of {signAs.company}.
          </label>
        </fieldset>
      )}
      {letter?.companySigned && (
        <div className="flex max-w-[715px] flex-col gap-1 rounded-lg bg-mint-light p-3.5 text-[14px] leading-6 text-success">
          <p>
            Signed by {letter.companySigned.name} on {new Date(letter.companySigned.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}.
          </p>
          <p>
            {letter.candidateSigned
              ? `${name} signed and returned it on ${new Date(letter.candidateSigned.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}${letter.candidateSigned.fileName ? ` (${letter.candidateSigned.fileName})` : ""}.`
              : `Waiting for ${name} to sign and return it through their portal.`}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-6 sm:mt-4">
        {offerToNotify && (
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-button text-success">
            <span className="flex items-center gap-2.5">
              <Image src="/hiring/box-checked.svg" alt="" width={24} height={24} />
              Send to Candidate (required)
            </span>
            <label className={`flex items-center gap-2.5 ${letter ? "" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                checked={!!notifying}
                disabled={!!letter}
                onChange={(e) => setNotify(e.target.checked)}
                className="peer sr-only"
              />
              <span className="relative size-6 shrink-0 rounded peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                {notifying ? (
                  <Image src="/hiring/box-checked.svg" alt="" width={24} height={24} />
                ) : (
                  // Figma has no unticked version.
                  <span className="absolute inset-[2.5px] rounded-[5px] border-[1.5px] border-disabled" />
                )}
              </span>
              Also notify Recruiter (Optional)
              <span title="The recruiter will see on their contract that you’ve sent this." className="flex">
                <Image
                  src="/icons/app/info-green-sm.svg"
                  alt="The recruiter will see on their contract that you’ve sent this."
                  width={14}
                  height={14}
                />
              </span>
            </label>
          </div>
        )}
        {letter ? (
          <p
            role="status"
            className="flex h-9 w-full max-w-[299px] items-center justify-center gap-2 rounded-lg px-2 text-button whitespace-nowrap text-selected shadow-input"
            style={{
              backgroundImage:
                "linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), linear-gradient(270deg, #74fc39 -26.667%, #00a9c7 65.288%)",
            }}
          >
            {sentLabel}
            <Image src="/hiring/badge-sent.svg" alt="" width={14} height={14} />
          </p>
        ) : (
          <Button
            type="button"
            variant="primary-sm"
            className="w-full max-w-[299px]"
            disabled={!ready}
            title={signAs && !signed ? "Sign the contract first" : undefined}
            onClick={() =>
              onSend({
                sentAt: new Date().toISOString(),
                ...(mode === "editor" ? { html } : { fileName }),
                ...(offerToNotify && { recruiterNotified: notify }),
                ...(signAs && { companySigned: { name: signer.trim(), at: new Date().toISOString() } }),
              })
            }
          >
            {sendLabel}
          </Button>
        )}
        {error && (
          <p role="alert" className="text-caption text-red-600">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
