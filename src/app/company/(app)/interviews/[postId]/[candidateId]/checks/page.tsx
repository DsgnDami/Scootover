"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { HiringHeader, NotFound } from "@/components/hiring/bits";
import { Button } from "@/components/ui/button";
import { countryName, useCompany } from "@/lib/company";
import { allRoundsDone, type CheckItem, firstName, isOpen } from "@/lib/hiring";
import { type HiringEntry, interviewsHref, useCollapsedRail, useHiring } from "@/lib/use-hiring";

const MAX_REFERENCES = 5;

/** Checks the company can add on top of the standard identity and right-to-work checks. */
const OPTIONAL_CHECKS = [
  { id: "address", title: "Proof of address", detail: "Utility bill or bank statement from the last 3 months" },
  { id: "criminal", title: "Criminal record check", detail: "Police certificate or vetting form" },
  { id: "education", title: "Education & qualifications", detail: "Degree or certificate copies" },
  { id: "employment", title: "Employment history", detail: "Last payslip or a letter from a previous employer" },
  { id: "licence", title: "Professional licence or certification", detail: "For regulated roles" },
  { id: "credit", title: "Credit check consent", detail: "Signed consent form, usually for finance roles" },
] as const;

function CheckRow({
  id,
  title,
  detail,
  checked,
  onToggle,
  below,
  children,
}: {
  id: string;
  title: string;
  detail?: string;
  checked: boolean;
  /** Left out for checks that are always included. */
  onToggle?: () => void;
  /** Shown below the title. */
  below?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-6">
      <div className="flex min-w-0 items-start gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={!onToggle}
          onChange={onToggle}
          // Figma's checkbox is a plain green square.
          className="mt-1 size-3 shrink-0 appearance-none rounded-[2.25px] border border-border-divider outline-offset-2 checked:border-accent checked:bg-accent focus-visible:outline-2 focus-visible:outline-accent"
        />
        <label htmlFor={id} className="flex min-w-0 flex-col">
          <span className="text-body-medium text-[#111]">{title}</span>
          {detail && <span className="text-[14px] leading-6 text-disabled">{detail}</span>}
        </label>
      </div>
      {children}
      {below && <div className="w-full pl-6">{below}</div>}
    </li>
  );
}

const Badge = ({ outlined, children }: { outlined?: boolean; children: string }) => (
  <span
    className={`rounded-full border px-2.5 py-[2px] text-[12px] leading-[18px] text-[#595959] ${
      outlined ? "border-border-divider" : "border-border-faint bg-border-faint"
    }`}
  >
    {children}
  </span>
);

function ChecksForm({ entry: { post, c }, onSent }: { entry: HiringEntry; onSent: () => void }) {
  const router = useRouter();
  const { state, updateCandidate } = useCompany();
  const { candidate } = c;
  const first = firstName(candidate.name);
  const backHref = interviewsHref(post.id, candidate.id);
  const [references, setReferences] = useState(2);
  const [extras, setExtras] = useState<string[]>([]);
  const toggleExtra = (id: string) => setExtras((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));
  const [wantsCustom, setWantsCustom] = useState(false);
  const [custom, setCustom] = useState("");
  const [error, setError] = useState("");

  const countryCode = state.profile.location?.countryCode ?? "";
  const country = countryName(countryCode);

  const send = () => {
    const labels = [
      "Identity verification",
      "Right to work",
      ...OPTIONAL_CHECKS.filter((x) => extras.includes(x.id)).map((x) => x.title),
      ...Array.from({ length: references }, (_, i) => `Reference ${i + 1}`),
    ];
    const extra = custom.trim();
    if (wantsCustom) {
      if (!extra) return setError("Enter the document you need, or untick it");
      if (labels.some((l) => l.toLowerCase() === extra.toLowerCase())) return setError("You’re already asking for this");
      labels.push(extra);
    }
    const items: CheckItem[] = labels.map((label) => ({ label }));
    onSent();
    updateCandidate(post.id, candidate.id, (x) =>
      x.checks ? x : { ...x, kept: false, checks: { requestedAt: new Date().toISOString(), items } },
    );
    router.push(backHref);
  };

  const stepper =
    "flex size-[30px] items-center justify-center rounded-[7px] border border-border-divider text-[16px] text-ink hover:bg-canvas disabled:opacity-40";

  return (
    <div className="flex flex-col gap-10 px-4 py-8 lg:px-[59px] lg:pt-[55px]">
      <HiringHeader
        candidate={candidate}
        title="Pre-hire checks & offer"
        detail={`${candidate.name} · ${post.title} · All interviews passed`}
        backHref={backHref}
      />
      <div className="flex flex-col gap-[26px] min-[90rem]:flex-row min-[90rem]:items-start">
        <div className="flex w-full max-w-[876px] flex-col gap-8 rounded-2xl bg-surface p-4 sm:p-[54px]">
          <section className="rounded-2xl border border-[#e6e6e6] px-4 pt-[26px] pb-[22px] sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[12px] leading-[18px] font-semibold tracking-[0.5px] text-[#737373]">
                1 · PRE-HIRE CHECKS
              </h2>
              <p className="text-[14px] leading-6 text-muted">Choose what you need. Goes to {first}’s portal in one request</p>
            </div>
            <ul className="divide-y divide-[#e5e5e5]">
              <CheckRow
                id="identity"
                title="Identity verification (KYC)"
                detail="Passport or national ID + selfie"
                checked
              >
                <Badge>Standard · required</Badge>
              </CheckRow>
              <CheckRow
                id="right-to-work"
                title={`Right to work${country && ` in ${country}`}`}
                // Figma's examples only apply in Ireland.
                detail={
                  countryCode === "IE"
                    ? "EU passport, Stamp 4 or work permit"
                    : "Passport, visa or work permit"
                }
                checked
              >
                <Badge>Standard · required</Badge>
              </CheckRow>
              {OPTIONAL_CHECKS.map((x) => (
                <CheckRow
                  key={x.id}
                  id={x.id}
                  title={x.title}
                  detail={x.detail}
                  checked={extras.includes(x.id)}
                  onToggle={() => toggleExtra(x.id)}
                >
                  <Badge outlined>Optional</Badge>
                </CheckRow>
              ))}
              <CheckRow
                id="references"
                title="References"
                checked={references > 0}
                onToggle={() => setReferences((n) => (n ? 0 : 2))}
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Fewer references"
                    disabled={references === 0}
                    onClick={() => setReferences((n) => n - 1)}
                    className={stepper}
                  >
                    −
                  </button>
                  <span aria-live="polite" className="w-4 text-center text-body-medium text-[#111]">
                    {references}
                  </span>
                  <button
                    type="button"
                    aria-label="More references"
                    disabled={references === MAX_REFERENCES}
                    onClick={() => setReferences((n) => n + 1)}
                    className={stepper}
                  >
                    +
                  </button>
                </div>
              </CheckRow>
              <CheckRow
                id="custom"
                title="Custom document"
                detail="Optional · add a specific document request"
                checked={wantsCustom}
                onToggle={() => {
                  setWantsCustom((on) => !on);
                  setError("");
                }}
                below={
                  <div className="flex flex-col gap-2">
                    <input
                      aria-label="Document name"
                      aria-invalid={!!error || undefined}
                      aria-describedby={error ? "custom-error" : undefined}
                      value={custom}
                      maxLength={60}
                      placeholder="e.g. Proof of address"
                      onChange={(e) => {
                        setCustom(e.target.value);
                        setWantsCustom(!!e.target.value);
                        setError("");
                      }}
                      className="h-[34px] w-full max-w-[611px] rounded-lg border border-border-divider px-3.5 text-small text-primary outline-none placeholder:text-disabled focus:border-accent aria-invalid:border-red-500"
                    />
                    {error && (
                      <p id="custom-error" role="alert" className="text-caption text-red-600">
                        {error}
                      </p>
                    )}
                  </div>
                }
              >
                <Badge outlined>Optional</Badge>
              </CheckRow>
            </ul>
            <div className="flex justify-end pt-4">
              <Button className="sm:w-[222px]!" onClick={send}>
                Send Request
              </Button>
            </div>
          </section>
        </div>

        <aside className="flex w-full max-w-[342px] shrink-0 flex-col gap-6 rounded-2xl border border-dashed border-border-dashed bg-surface p-6 shadow-faint sm:p-8">
          <h2 className="text-body-medium text-strong">What happens next</h2>
          {/* Reworded from Figma to match the later steps: checks first, then the offer, then the contract. */}
          <ol className="flex flex-col gap-5 text-[14px] leading-6 text-ink">
            {[
              `${first} gets one request in their secure portal with everything you’ve asked for.`,
              "Each check appears on the Interviews page as it comes in.",
              "Once they’re all in, you send the offer, then the employment contract.",
            ].map((text, i) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] text-white">
                  {i + 1}
                </span>
                {text}
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}

/** Figma frame 476 — choose the checks to run before making an offer. */
export default function PreHireChecksPage() {
  const { postId, candidateId } = useParams<{ postId: string; candidateId: string }>();
  const { ready } = useCompany();
  const { findEntry } = useHiring();
  const [sent, setSent] = useState(false);
  useCollapsedRail();
  const entry = findEntry(postId, candidateId);

  if (!ready) return null;
  // Sending also fails these checks, so keep showing the form until Interviews opens.
  if (!entry || (!sent && (!isOpen(entry.c) || !allRoundsDone(entry.c, entry.bid.interviewRounds) || entry.c.checks))) {
    return <NotFound what="Checks to start" href="/company/interviews" back="Back to interviews" />;
  }
  return <ChecksForm entry={entry} onSent={() => setSent(true)} />;
}
