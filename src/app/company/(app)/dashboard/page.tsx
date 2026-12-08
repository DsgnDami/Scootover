"use client";

import Image from "next/image";
import { useState } from "react";
import { CompanyAvatar } from "@/components/company/company-avatar";
import { useRecruiter } from "@/components/company/recruiter-summary";
import { CandidatePhoto } from "@/components/candidates/candidate-photo";
import { NewCandidatesDialog } from "@/components/hiring/hiring-dialogs";
import { ButtonLink } from "@/components/ui/button";
import { DotGrid, dotRows } from "@/components/ui/dot-grid";
import { useCompany } from "@/lib/company";
import { type Hiring, useHiring } from "@/lib/use-hiring";

function ActionCard({
  art,
  title,
  body,
  action,
}: {
  art: React.ReactNode;
  title: string;
  body: string;
  action: React.ReactNode;
}) {
  return (
    <section className="relative w-full max-w-[760px] rounded-2xl bg-surface">
      <DotGrid
        rows={dotRows("/dashboard/dot-row-light.svg")}
        rowWidth={100}
        rowHeight={9}
        className="top-[13px] left-[13px] h-[95px] w-[93px] rounded-xl"
      />
      {art}
      <div className="flex min-h-[121px] flex-col gap-6 px-6 pt-[124px] pb-7 sm:flex-row sm:justify-between sm:py-0 sm:pr-[33px] sm:pl-[141px]">
        <div className="flex max-w-[295px] flex-col gap-4 sm:py-7">
          <h2 className="text-trim text-title text-strong">{title}</h2>
          <p className="text-trim text-body text-secondary">{body}</p>
        </div>
        <div className="sm:pt-9">{action}</div>
      </div>
    </section>
  );
}

/** Where each photo sits in the stack, front first. */
const STACK = ["top-0 left-0", "top-[7.7px] left-[7.94px] rotate-[0.88deg]", "top-[15.48px] left-[15.63px] rotate-[0.25deg]"];

/** Figma frames 341 and 343 — a recruiter has submitted candidates the company hasn't seen. */
function CandidatesCard({ post, bid }: Hiring) {
  const recruiter = useRecruiter(bid.recruiter);
  const count = bid.candidates.length;
  return (
    <ActionCard
      art={
        <span className="absolute top-8 left-[27px] h-[65.8px] w-[70px]">
          {STACK.slice(0, count)
            .map((place, i) => (
              <span
                key={place}
                className={`absolute size-[44.36px] overflow-hidden rounded-[8.3px] border-[2.08px] border-white bg-[#e0e0e0] shadow-[0px_6.93px_13.86px_rgba(0,0,0,0.15)] ${place}`}
              >
                <CandidatePhoto c={bid.candidates[i].candidate} sizes="44px" />
              </span>
            ))
            .reverse()}
        </span>
      }
      title="Candidates Submitted!"
      body={`${count} New Candidate${count === 1 ? "" : "s"} Submitted for ${post.title} by ${recruiter.name}!`}
      action={
        <ButtonLink href={`/company/contracts/${post.id}`} variant="soft-md" className="w-[153px]">
          Go to Contract
        </ButtonLink>
      }
    />
  );
}

/** Figma frames 321, 324 and 341–343 — company dashboard. */
export default function CompanyDashboardPage() {
  const { state, ready, shortName, dismissTip } = useCompany();
  const { hiring } = useHiring();
  const [hidden, setHidden] = useState(false);
  const { name, bio, logo } = state.profile;
  const profileComplete = !!(name.trim() && bio.trim() && logo);

  const unseen = hiring.filter((h) => h.bid.candidates.length > 0 && !h.bid.candidatesSeen);
  const tip = (h: Hiring) => `candidates:${h.post.id}`;
  const announce = unseen.filter((h) => !state.seenTips.includes(tip(h)));
  const dismissNew = () => {
    setHidden(true);
    announce.forEach((h) => dismissTip(tip(h)));
  };

  if (!ready) return null;

  return (
    <div
      className={`mx-auto flex w-full max-w-[763px] flex-col px-4 py-12 lg:relative lg:left-[4px] lg:px-0 ${
        unseen.length ? "gap-3 lg:pt-[230px]" : "gap-6 lg:pt-[213px]"
      }`}
    >
      {/* Figma swaps the welcome for new candidates. */}
      {unseen.length === 0 && (
        <ActionCard
          art={
            <Image
              src="/dashboard/party-popper.svg"
              alt=""
              width={52}
              height={52}
              className="absolute top-[31px] left-[33px]"
            />
          }
          title={`Welcome to Scootover${shortName && `, ${shortName}`}`}
          body="Ready to start hiring?"
          action={
            <ButtonLink href="/company/jobs/new" variant="primary-md" className="w-[153px]">
              Post Job
              <Image src="/icons/app/rocket-launch.svg" alt="" width={20} height={20} />
            </ButtonLink>
          }
        />
      )}
      {announce.length > 0 && !hidden && state.tour === "done" && (
        <NewCandidatesDialog
          href={announce.length === 1 ? `/company/contracts/${announce[0].post.id}` : "/company/contracts"}
          onClose={dismissNew}
        />
      )}
      {!profileComplete && (
        <ActionCard
          art={
            <span className="absolute top-[35px] left-[35px] size-12 drop-shadow-[0px_9px_5px_rgba(98,198,84,0.18)]">
              <span className="absolute inset-0 overflow-hidden rounded-full">
                <CompanyAvatar />
              </span>
            </span>
          }
          title="Complete Your Profile"
          body="A well-rounded profile makes your job postings more appealing and credible"
          action={
            <ButtonLink href="/company/profile" variant="soft-md">
              Complete Profile
            </ButtonLink>
          }
        />
      )}
      {unseen.map((h) => (
        <CandidatesCard key={h.post.id} {...h} />
      ))}
    </div>
  );
}
