import Image from "next/image";
import Link from "next/link";
import type { JobListing } from "@/lib/jobs";

/** Figma "Frame 620" — dark title bar with back link, job title and company. */
export function ContractHeader({
  job,
  backHref,
  compact,
}: {
  job: JobListing;
  backHref: string;
  /** Hug the content (pipeline view) instead of the fixed 694px bar. */
  compact?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-6 rounded-[10px] border border-strong bg-ink p-[19px] shadow-job ${
        compact ? "w-fit max-w-full" : "w-full max-w-[694px]"
      }`}
    >
      <Link href={backHref} aria-label="Back" className="shrink-0 rounded hover:opacity-80">
        <Image src="/icons/app/arrow-left-white.svg" alt="" width={24} height={24} />
      </Link>
      <div className={`flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-1 ${compact ? "" : "justify-between"}`}>
        <h2 className="text-[16px] leading-[1.3] text-white">{job.title}</h2>
        <span className="flex items-center gap-3">
          {job.company.tile && (
            <Image src={job.company.tile} alt="" width={16} height={16} className="size-4 object-contain" />
          )}
          <span className="text-[16px] leading-7 tracking-[-0.1px] text-disabled">{job.company.name}</span>
        </span>
      </div>
    </div>
  );
}
