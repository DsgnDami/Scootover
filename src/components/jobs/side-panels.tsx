import Image from "next/image";
import { Button } from "@/components/ui/button";
import type { PostBid } from "@/lib/company";
import { type JobListing, minimumBid } from "@/lib/jobs";
import { BidAmount, JobMeta } from "./job-meta";

/** Icon + one or more text parts, 8px apart (Figma rows under "About {company}"). */
function Stat({ icon, parts }: { icon: string; parts: string[] }) {
  return (
    <div className="flex items-center gap-2 text-[14px] leading-6 text-ink">
      <Image src={icon} alt="" width={12} height={12} />
      {parts.map((p) => (
        <span key={p} className="text-trim">
          {p}
        </span>
      ))}
    </div>
  );
}

/** Figma "Frame 439" — selected job's company summary (before bidding). */
export function CompanyPanel({ job, onView }: { job: JobListing; onView: () => void }) {
  const c = job.company;
  return (
    <aside className="flex w-full flex-col gap-10 overflow-clip rounded-2xl border border-dashed border-border-dashed bg-surface p-8 shadow-faint lg:mt-[10px] lg:w-[342px]">
      <div className="flex items-start gap-[35px]">
        <div className="flex flex-col gap-3">
          <h2 className="text-trim text-title text-primary">{job.shortTitle}</h2>
          <p className="text-trim text-body text-tertiary">{c.name}</p>
        </div>
        <Button variant="soft-sm" className="w-[116px] shrink-0" onClick={onView}>
          View Job
        </Button>
      </div>

      {job.bidAmount === undefined ? (
        <BidAmount label="Minimum bid" amount={minimumBid(job)} />
      ) : (
        <BidAmount amount={job.bidAmount} />
      )}

      <div className="flex flex-col gap-6">
        <h3 className="text-trim text-body-medium text-primary">About {c.name}</h3>
        <div className="flex flex-col gap-8">
          {c.about && (
            <p className="text-trim line-clamp-6 max-w-[270px] text-[14px] leading-6 text-tertiary">{c.about}</p>
          )}
          <div className="flex flex-col gap-2">
            {c.rating > 0 && (
              <div className="flex h-4 items-center gap-[6.24px]" role="img" aria-label={`${c.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Image
                    key={i}
                    src={i === 0 ? "/jobs/star-filled.svg" : "/jobs/star.svg"}
                    alt=""
                    width={14}
                    height={14}
                  />
                ))}
              </div>
            )}
            <p className="text-trim text-[14px] leading-6 text-primary">
              {c.allStarReviews > 0 ? `Achieved ${c.allStarReviews} All-Star reviews` : "No reviews yet"}
            </p>
          </div>
          {(c.location || c.country) && (
            <Stat icon="/jobs/location-sm.svg" parts={[c.location, c.country].filter(Boolean)} />
          )}
          <Stat icon="/jobs/briefcase-sm.svg" parts={[`Listed ${c.jobsListed} Job${c.jobsListed === 1 ? "" : "s"}`]} />
          {c.spent && <Stat icon="/jobs/euro-sm.svg" parts={[`${c.spent} spent`]} />}
          <Stat icon="/jobs/check-green.svg" parts={[`${c.hires} Successful hires`]} />
        </div>
      </div>
    </aside>
  );
}

const BID_STATUS: Record<PostBid["status"], string> = {
  pending: "Waiting for the company’s decision",
  accepted: "Accepted. See Contracts for what’s next",
  rejected: "Not selected this time",
};

/** Figma "Frame 234" — job summary once the recruiter has bid on it. */
export function BidPlacedPanel({
  job,
  amount,
  status,
  onView,
}: {
  job: JobListing;
  amount: number;
  /** The company's decision; sample jobs don't have one. */
  status?: PostBid["status"];
  onView: () => void;
}) {
  return (
    <aside className="flex w-full flex-col gap-10 overflow-clip rounded-2xl bg-surface p-8 shadow-hover lg:w-[392px]">
      <div className="flex items-start justify-between">
        <Image
          src={job.company.markLg ?? job.company.logo}
          alt={job.company.name}
          width={32}
          height={32}
          className="size-8 object-contain"
        />
        <span className="rounded-md bg-surface p-2 text-[12px] leading-[15px] text-strong">
          About {job.company.name}
        </span>
      </div>

      <div className="flex flex-col gap-14">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col items-start gap-[23px]">
            <div className="flex flex-col gap-3">
              <h2 className="text-trim text-title text-primary">{job.shortTitle}</h2>
              <p className="text-trim text-body text-tertiary">{job.company.name}</p>
            </div>
            <Button variant="soft-sm" onClick={onView}>
              See Full Post
            </Button>
            <BidAmount amount={amount} stacked />
            {status && <p className="text-small text-success">{BID_STATUS[status]}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-primary">
            <JobMeta job={job} tone="light" withEmployment />
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <h3 className="text-trim text-body-medium text-primary">About the role</h3>
          <p className="text-trim text-[14px] leading-6 text-tertiary">{job.company.about || job.about[0]}</p>
        </div>
      </div>
    </aside>
  );
}
