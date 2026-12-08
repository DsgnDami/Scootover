"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { DotGrid, dotRows } from "@/components/ui/dot-grid";
import { useCompany } from "@/lib/company";
import { SHOW_DEMO_CONTROLS } from "@/lib/demo";
import { type CheckItem, checksComplete, type HiringCandidate } from "@/lib/hiring";
import type { HiringEntry } from "@/lib/use-hiring";
import { DemoButton, HatchedPage } from "./bits";
import { ChecklistIcon, DocumentIcon, EmploymentContractIcon, OfferLetterIcon } from "./layered-icon";
import { LetterStep } from "./letter-step";

/** One step that opens to show its content. */
function Step({
  label,
  icon,
  title,
  detail,
  locked,
  fresh,
  open,
  onToggle,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  title: string;
  detail?: string;
  /** Why this step can't be opened yet. */
  locked?: string;
  /** Not started, so it shows "Get Started" instead of an arrow. */
  fresh: boolean;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const text = locked ?? detail;
  return (
    <section className="flex flex-col items-start gap-3">
      <span className="rounded-[3px] bg-mint-light px-1.5 py-px text-[12px] leading-[18px] font-medium text-success">
        {label}
      </span>
      <div
        className={`flex w-full max-w-[886px] flex-col gap-8 rounded-2xl border p-4 sm:p-8 ${
          open ? "border-canvas bg-[#fbfbfb]" : fresh ? "border-[#eef3f0] bg-surface shadow-brand-soft" : "border-canvas bg-[#fbfbfb]"
        }`}
      >
        <button
          type="button"
          aria-expanded={open}
          disabled={!!locked}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 text-left disabled:cursor-not-allowed"
        >
          <span className="flex min-w-0 flex-col gap-3">
            <span className="flex items-center gap-3 text-body-medium text-strong">
              {icon}
              {title}
            </span>
            {text && <span className="text-[14px] leading-6 text-muted">{text}</span>}
          </span>
          {fresh && !open ? (
            <span
              className={`shrink-0 rounded-md bg-selected px-2 py-[3px] text-button text-success ${locked ? "opacity-50" : ""}`}
            >
              Get Started
            </span>
          ) : (
            <Image
              src="/hiring/arrow-up.svg"
              alt=""
              width={20}
              height={20}
              className={`shrink-0 ${open ? "" : "rotate-180"}`}
            />
          )}
        </button>
        {open && !locked && children}
      </div>
    </section>
  );
}

function CheckSlot({ item, onView }: { item: CheckItem; onView: () => void }) {
  return (
    <li className="flex flex-col gap-3">
      <span className="text-trim block text-[14px] leading-6 text-primary">{item.label}</span>
      <span className="flex h-10 w-full items-center gap-2 rounded-lg border border-dashed border-[#cedbd3] bg-surface pr-2.5 pl-3">
        <Image src="/hiring/file-empty.svg" alt="" width={12} height={12} className="shrink-0" />
        <span className="min-w-0 flex-1 truncate text-[12px] leading-[18px] text-success">{item.fileName ?? "Empty"}</span>
        {item.fileName && (
          <button
            type="button"
            aria-label={`View ${item.fileName}`}
            onClick={onView}
            className="rounded-[3px] bg-selected px-[5px] py-1 hover:brightness-[0.97]"
          >
            <Image src="/hiring/view-12.svg" alt="" width={12} height={12} />
          </button>
        )}
        {item.fileName && (
          <span
            title="Downloads aren’t available yet"
            className="rounded-[3px] bg-selected px-[5px] py-1 opacity-50"
          >
            <Image src="/hiring/download-12.svg" alt="Downloads aren’t available yet" width={12} height={12} />
          </span>
        )}
      </span>
    </li>
  );
}

/** Figma frame 436 — one of the candidate's documents. Files aren't stored, so there's nothing to preview. */
function DocumentDrawer({ fileName, onClose }: { fileName: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="document-title">
      <button
        type="button"
        aria-label="Close document"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/[0.68]"
      />
      <div className="absolute inset-y-0 right-0 w-full max-w-[711px] overflow-y-auto bg-surface px-4 pt-[79px] pb-12 sm:rounded-tl-3xl sm:px-[69px]">
        <button type="button" onClick={onClose} aria-label="Close document" className="absolute top-[31px] left-[25px]">
          <Image src="/icons/app/collapse.svg" alt="" width={28.5} height={28} />
        </button>
        <div className="flex flex-col gap-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <h2 id="document-title" className="flex min-w-0 items-center gap-2 text-title text-ink">
              <DocumentIcon />
              <span className="min-w-0 break-all">{fileName}</span>
            </h2>
            <Button variant="soft-sm" disabled title="Downloads aren’t available yet" className="disabled:opacity-50">
              Download
              <Image src="/hiring/download-20.svg" alt="" width={20} height={20} />
            </Button>
          </div>
          <HatchedPage className="min-h-[500px] sm:min-h-[789px]">
            <p className="max-w-[320px] bg-surface p-8 text-center text-small text-tertiary shadow-card">
              There’s no file to preview. This document was added with a demo button, so it only has a name.
            </p>
          </HatchedPage>
        </div>
      </div>
    </div>
  );
}

/** Demo only: what a candidate's upload would be called. */
const sampleFileName = (label: string) => `${label}.pdf`;

/** The step to open first: the earliest unfinished one that's ready. */
const currentStep = (c: HiringCandidate) => (!checksComplete(c) ? 1 : !c.offer?.acceptedAt ? 2 : 3);

/** Figma frames 434–449, "Pre-Offer + KYC" — checks, offer letter, then the employment contract. */
export function HiringSteps({
  entry: { post, bid, c },
  onHire,
}: {
  entry: HiringEntry;
  onHire: () => void;
}) {
  const { updateCandidate } = useCompany();
  const [open, setOpen] = useState(currentStep(c));
  const [viewing, setViewing] = useState<string>();
  const { name } = c.candidate;
  const items = c.checks?.items ?? [];
  const received = items.filter((i) => i.fileName).length;
  const complete = checksComplete(c);
  const accepted = !!c.offer?.acceptedAt;
  // Only one person can be hired for a job, so only one can have an offer at a time.
  const otherOffer = bid.candidates.find((x) => x.offer && !x.rejected && x.candidate.id !== c.candidate.id);

  const update = (fn: (c: HiringCandidate) => HiringCandidate) => updateCandidate(post.id, c.candidate.id, fn);
  const toggle = (step: number) => () => setOpen((o) => (o === step ? 0 : step));

  return (
    <section className="flex w-full max-w-[1006px] flex-col gap-5">
      <h2 className="text-trim pl-5 text-body-medium text-strong">Pre-Offer + KYC</h2>
      <div className="rounded-3xl bg-[#f4f4f4] p-2 sm:p-5">
        <div className="flex flex-col gap-8 rounded-2xl bg-surface p-4 sm:p-8 min-[90rem]:p-12 min-[90rem]:pr-8">
          <Step
            label="Step 1"
            icon={<ChecklistIcon />}
            title="Pre-Offer Checklist"
            detail={
              complete
                ? `${name} has sent everything you asked for.`
                : `You’ve asked ${name} for these before sending an offer letter.`
            }
            fresh={false}
            open={open === 1}
            onToggle={toggle(1)}
          >
            <div
              className={`flex flex-col gap-8 rounded-2xl bg-surface p-4 sm:p-10 lg:items-start lg:gap-20 ${
                complete ? "lg:flex-row-reverse lg:justify-end" : "lg:flex-row"
              }`}
            >
              <div className="flex w-full max-w-[299px] flex-col gap-6">
                <p className="flex items-center gap-3 text-[12px] leading-[18px] text-success">
                  {received}/{items.length} received
                  {complete && <Image src="/hiring/seal.svg" alt="" width={16} height={16} />}
                </p>
                <ul className="flex flex-col gap-6">
                  {items.map((item) => (
                    <CheckSlot key={item.label} item={item} onView={() => setViewing(item.fileName)} />
                  ))}
                </ul>
                {SHOW_DEMO_CONTROLS && !complete && (
                  <DemoButton
                    onClick={() =>
                      update((x) => ({
                        ...x,
                        checks: x.checks && {
                          ...x.checks,
                          items: x.checks.items.map((i) => ({ ...i, fileName: i.fileName ?? sampleFileName(i.label) })),
                        },
                      }))
                    }
                  >
                    {name} sends everything
                  </DemoButton>
                )}
              </div>
              <div className="flex w-full max-w-[309px] items-start gap-2.5 rounded-lg bg-mint-light p-3.5 text-[14px] leading-[1.2] text-success">
                <Image src="/icons/app/info-green-sm.svg" alt="" width={14} height={14} className="mt-0.5 shrink-0" />
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                  <p>Each item appears here once the candidate sends it.</p>
                  <p>When you have them all, you can send the offer letter.</p>
                </div>
                {complete && <Image src="/hiring/hand.svg" alt="" width={14} height={10.3235} className="shrink-0" />}
              </div>
            </div>
          </Step>

          <Step
            label="Step 2"
            icon={<OfferLetterIcon />}
            title="Pre-Conditional Offer Letter"
            locked={
              c.offer
                ? undefined
                : !complete
                  ? "Available once the checklist is complete."
                  : otherOffer && `${otherOffer.candidate.name} already has an offer. End their process to make another.`
            }
            detail={accepted ? `${name} accepted your offer.` : c.offer && `Waiting for ${name} to accept.`}
            fresh={!c.offer}
            open={open === 2}
            onToggle={toggle(2)}
          >
            <LetterStep
              noun="Pre-Offer Letter"
              name={name}
              position={post.title}
              letter={c.offer}
              sendLabel="Send Offer"
              sentLabel="Offer Sent"
              startWith="upload"
              onSend={(offer) => update((x) => ({ ...x, offer }))}
            />
            {SHOW_DEMO_CONTROLS && c.offer && !accepted && (
              <DemoButton
                onClick={() => {
                  update((x) => ({ ...x, offer: x.offer && { ...x.offer, acceptedAt: new Date().toISOString() } }));
                  setOpen(3);
                }}
              >
                {name} accepts the offer
              </DemoButton>
            )}
          </Step>

          <Step
            label="Final Step to Hire"
            icon={<EmploymentContractIcon />}
            title="Employment Contract"
            locked={accepted ? undefined : `Available once ${name} accepts your offer.`}
            fresh={!c.contract}
            open={open === 3}
            onToggle={toggle(3)}
          >
            <LetterStep
              noun="Employment Contract"
              name={name}
              position={post.title}
              letter={c.contract}
              sendLabel="Send Employment Contract"
              sentLabel="Employment Contract Sent"
              startWith="editor"
              offerToNotify
              onSend={(contract) => update((x) => ({ ...x, contract }))}
            />
            {c.contract && (
              <div className="flex flex-col items-start gap-8 min-[90rem]:flex-row min-[90rem]:items-end min-[90rem]:gap-3">
                <div className="flex min-w-0 flex-col gap-6 sm:flex-row sm:gap-8">
                  <div className="relative h-[67px] w-[66px] shrink-0">
                    <DotGrid
                      rows={dotRows("/dashboard/dot-row-light.svg")}
                      rowWidth={100}
                      rowHeight={9}
                      className="inset-0 rounded-lg"
                    />
                    <Image
                      src="/scooty/scooty-head.png"
                      alt=""
                      width={48}
                      height={48}
                      className="absolute top-[10.77px] left-[10px] size-12 object-cover"
                    />
                  </div>
                  <div className="flex max-w-[460px] flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <h3 className="text-title text-primary">Final step complete! 🎉</h3>
                      <p className="text-body-medium text-primary">You’ve just sent the Employment Contract to {name}.</p>
                    </div>
                    <p className="text-body text-tertiary">
                      If everything looks good and you’re moving forward, Scooty recommends closing this job to wrap up
                      the hiring cycle.
                    </p>
                  </div>
                </div>
                {!c.hiredAt && (
                  <button
                    type="button"
                    onClick={onHire}
                    className="flex min-h-[60px] shrink-0 items-center justify-center gap-3 rounded-lg bg-brand-gradient px-5 text-[18px] leading-5 font-medium text-white shadow-input hover:brightness-105 sm:px-7"
                  >
                    Mark as Hired & Close Job
                    <span className="relative size-6 shrink-0">
                      <Image
                        src="/hiring/check-doc-w.svg"
                        alt=""
                        width={22.5}
                        height={22.5}
                        className="absolute top-[0.75px] left-[0.75px]"
                      />
                    </span>
                  </button>
                )}
              </div>
            )}
          </Step>
        </div>
      </div>
      {viewing && <DocumentDrawer fileName={viewing} onClose={() => setViewing(undefined)} />}
    </section>
  );
}
