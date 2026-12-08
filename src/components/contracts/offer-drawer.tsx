"use client";

import Image from "next/image";
import { useEffect } from "react";
import { LetterText } from "@/components/hiring/letter-text";
import type { Candidate } from "@/lib/candidates";
import type { Letter } from "@/lib/hiring";
import { annualSalary, type JobListing } from "@/lib/jobs";

function timeAgo(iso?: string) {
  if (!iso) return "just now";
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <h3 className="text-body-medium text-strong">{title}</h3>
      {children}
    </section>
  );
}

const List = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="list-disc text-[14px] leading-6 text-tertiary">
    {items.map((t, i) => (
      <li key={i} className="ms-[21px]">
        {t}
      </li>
    ))}
  </ul>
);

/**
 * Figma frame 443 — the company's pre-conditional offer for a candidate.
 * Shows the letter a company sent. Sample jobs show a template with bracketed placeholders.
 */
export function OfferDrawer({
  job,
  candidate,
  letter,
  sentAt,
  onClose,
}: {
  job: JobListing;
  candidate: Candidate;
  letter?: Letter;
  sentAt?: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const first = candidate.name.split(" ")[0];
  const company = job.company.name;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="offer-title">
      <button type="button" aria-label="Close offer" onClick={onClose} className="absolute inset-0 cursor-default bg-black/[0.68]" />
      <div className="absolute inset-y-0 right-0 w-full max-w-[768px] overflow-y-auto bg-surface">
        <button type="button" onClick={onClose} aria-label="Close offer" className="absolute top-[31px] left-4 sm:left-[27.75px]">
          <Image src="/icons/app/collapse.svg" alt="" width={28.5} height={28} />
        </button>

        <div className="flex flex-col gap-12 px-4 pt-[72px] pb-12 sm:mr-[29px] sm:ml-[94px] sm:px-0 sm:pt-[31px]">
          <div className="flex max-w-[574px] items-start justify-between gap-4">
            <div className="flex items-center gap-[7px]">
              <span className="relative size-6 shrink-0">
                {job.company.badge ? (
                  <>
                    <Image src="/logos/logitech-round-bg.svg" alt="" width={24} height={24} className="absolute inset-0" />
                    <Image src={job.company.badge} alt="" width={20} height={20} className="absolute top-0.5 left-0.5 object-cover" />
                  </>
                ) : (
                  <Image src={job.company.logo} alt="" fill sizes="24px" className="rounded-full object-contain" />
                )}
              </span>
              <p className="text-body-medium text-strong">{company}</p>
            </div>
            <p className="text-right text-[14px] leading-6 text-tertiary">Sent: {timeAgo(sentAt)}</p>
          </div>

          <div className="flex flex-col gap-8">
            <h2 id="offer-title" className="text-h2 text-strong">
              Pre-conditional Offer – {job.title}
            </h2>

            {letter ? (
              <LetterText letter={letter} />
            ) : (
              <div className="flex flex-col gap-8 text-[14px] leading-6 text-tertiary">
                <p>
                  [Company Letterhead or Logo]
                  <br />
                  [Company Address]
                  <br />
                  [Date]
                  <br />
                  <br />
                  {candidate.name}
                  <br />
                  Via Scootover
                </p>
                <p>
                  Subject: Offer of Employment – {job.title}
                  <br />
                  <br />
                  Dear {first},
                  <br />
                  <br />
                  We are pleased to extend this formal offer of employment for the position of {job.title} at {company}.
                  After careful review of your qualifications, experience, and interview performance, we are excited about
                  the potential for you to join our team.
                </p>

                <Section title="Position Details">
                  <List
                    items={[
                      `Job Title: ${job.title}`,
                      "Department: [Department Name]",
                      "Reporting to: [Manager’s Name, Title]",
                      `Work Location: ${job.workMode}`,
                      "Start Date: [Proposed Start Date]",
                      "Work Hours: [e.g., 9:00 AM – 5:00 PM, Monday to Friday]",
                    ]}
                  />
                </Section>

                <Section title="Compensation & Benefits">
                  <List
                    items={[
                      `Annual Gross Salary: ${annualSalary(job)}, payable [monthly/biweekly] in arrears`,
                      <>
                        Other Benefits:
                        <ul className="list-disc">
                          <li className="ms-[21px]">Health insurance coverage</li>
                          <li className="ms-[21px]">[Optional: Performance Bonus / Stock Options / Paid Leave Days]</li>
                          <li className="ms-[21px]">[Any other benefit]</li>
                        </ul>
                      </>,
                      "All compensation is subject to applicable deductions and statutory contributions.",
                    ]}
                  />
                </Section>

                <Section title="Start Date & Availability">
                  <List
                    items={[
                      "Proposed Start Date: [DD/MM/YYYY]",
                      "Notice Period (if applicable): [e.g., 2 weeks from acceptance or candidate’s current notice period]",
                    ]}
                  />
                </Section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
