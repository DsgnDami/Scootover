import Image from "next/image";
import { type JobListing, formatSalary } from "@/lib/jobs";

/** Icon set per surface: green on dark cards / drawer, ink on light cards. */
const ICONS = {
  dark: {
    salary: "/jobs/euro-green.svg",
    experience: "/jobs/briefcase-green.svg",
    mode: "/jobs/remote-green.svg",
    location: "/jobs/location-green.svg",
  },
  light: {
    salary: "/jobs/euro.svg",
    experience: "/jobs/briefcase.svg",
    mode: "/jobs/remote.svg",
    location: "/jobs/map-pin.svg",
  },
  detail: {
    salary: "/jobs/euro-green.svg",
    experience: "/jobs/briefcase-green.svg",
    mode: "/jobs/remote.png",
    location: "/jobs/map-pin-green.svg",
  },
};

function Meta({ icon, label, w, gap = 8, iconW = 16 }: { icon?: string; label: string; w?: number; gap?: number; iconW?: number }) {
  return (
    <span className="flex h-6 shrink-0 items-center" style={{ gap, minWidth: w }}>
      {icon && <Image src={icon} alt="" width={iconW} height={16} className="shrink-0" />}
      <span className="text-trim text-[14px] leading-6 whitespace-nowrap">{label}</span>
    </span>
  );
}

/** Salary · experience · work mode · location (· employment) row used on cards, drawer and panels. */
export function JobMeta({
  job,
  tone,
  fixedWidths,
  withEmployment,
}: {
  job: JobListing;
  tone: keyof typeof ICONS;
  /** Card rows use Figma's fixed slot widths (70/95/70/160). */
  fixedWidths?: boolean;
  withEmployment?: boolean;
}) {
  const i = ICONS[tone];
  const fw = (n: number) => (fixedWidths ? n : undefined);
  // The pay icon is a euro coin, so other currencies show their symbol instead.
  const euro = job.currency === "€";
  const pay = job.payLabel ?? `${euro ? "" : job.currency}${formatSalary(job)}/yr`;
  return (
    <>
      <Meta icon={euro ? i.salary : undefined} label={pay} w={fw(70)} />
      <Meta icon={i.experience} label={job.experience} w={fixedWidths || tone === "detail" ? 95 : undefined} gap={10} />
      <Meta icon={i.mode} label={job.workMode} w={fw(70)} iconW={tone === "detail" ? 16.5 : 16} />
      <Meta icon={i.location} label={job.location} w={fw(160)} />
      {withEmployment && (
        <span className="flex h-6 items-center gap-2">
          <Image src={tone === "light" ? "/jobs/permanent-dark.svg" : "/jobs/permanent.svg"} alt="" width={13} height={13} />
          <span className="text-trim text-[14px] leading-6 whitespace-nowrap">{job.employment}</span>
        </span>
      )}
    </>
  );
}

/** "Bid amount: ● 2000" */
export function BidAmount({
  label = "Bid amount",
  amount,
  stacked,
}: {
  label?: string;
  amount: number;
  stacked?: boolean;
}) {
  return (
    <div className={`flex text-[14px] leading-6 text-primary ${stacked ? "flex-col gap-2" : "items-center gap-2"}`}>
      <span className="text-trim">{label}:</span>
      <span className="flex items-center gap-1 p-px">
        <Image src="/jobs/bid-coin.svg" alt="" width={12} height={12} />
        <span className="text-trim">{amount}</span>
      </span>
    </div>
  );
}
