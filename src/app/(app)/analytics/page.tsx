"use client";

import Image from "next/image";
import Link from "next/link";
import { useWorkspace } from "@/lib/workspace";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Light-green hatched stat panel (Figma "Frame 806/812": #EDFFEB with #E4FFE8 stripes). */
const hatch: React.CSSProperties = {
  backgroundImage: "repeating-linear-gradient(135deg, #e4ffe8 0 10px, #edffeb 10px 33.4px)",
};

function PeriodButton() {
  return (
    <button
      type="button"
      title="Other periods are coming soon"
      className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-border-soft bg-surface px-2.5 py-1.5"
    >
      <span className="px-1 text-button text-ink">Last 12 months</span>
      <Image src="/icons/app/arrow-down-dark.svg" alt="" width={16} height={16} />
    </button>
  );
}

function CardHeader({ title, subtitle, href }: { title: string; subtitle: string; href?: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex w-[166px] flex-col gap-4">
        <h2 className="flex items-start gap-6 text-title whitespace-nowrap text-strong">
          {title}
          {href && (
            <Link href={href} aria-label={`Open ${title}`} className="mt-[-3px] rounded px-1.5 py-1 hover:bg-selected">
              <Image src="/icons/app/arrow-up-right-green.svg" alt="" width={12} height={12} />
            </Link>
          )}
        </h2>
        <p className="text-[14px] leading-[21px] text-disabled">{subtitle}</p>
      </div>
      <PeriodButton />
    </div>
  );
}

function Stat({ label, value, medal }: { label: string; value: number; medal?: boolean }) {
  return (
    <div className="flex flex-col gap-[17px] text-success">
      <p className="flex items-center gap-2 text-button">
        {label}
        {medal && <Image src="/icons/app/medal-green.svg" alt="" width={14} height={14} />}
      </p>
      <p className="h-[31px] font-display text-[40px] leading-[33px] font-medium tracking-[-1px]">{value}</p>
    </div>
  );
}

function Empty({ title, body }: { title: string; body?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-8 text-center">
      <p className="text-[16px] leading-7 tracking-[-0.1px] text-tertiary">{title}</p>
      {body && <p className="max-w-[225px] text-[12px] leading-[18px] text-disabled">{body}</p>}
    </div>
  );
}

/** Revenue line over the Figma chart grid; y-axis scales to the best month. */
function RevenueChart({ byMonth }: { byMonth: number[] }) {
  const max = Math.max(...byMonth);
  const top = Math.max(10_000, Math.ceil(max / 5_000) * 5_000);
  const ticks = [1, 0.8, 0.6, 0.4, 0.2, 0].map((f) => Math.round(top * f));
  const fmt = (n: number) => (n === 0 ? "0" : `${n / 1000}k`);
  const W = 469;
  const H = 235;
  const pts = byMonth.map((v, i) => `${(i / 11) * W},${H - (v / top) * H}`).join(" ");

  return (
    <div className="relative flex h-[291px] flex-col justify-end gap-3 pb-3 pl-10">
      <div className="absolute top-[15px] left-10 h-[235px] w-[calc(100%-40px)]">
        <span className="absolute inset-[-0.43%_0_0_0]">
          <Image src="/analytics/chart-grid.svg" alt="" fill />
        </span>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-label="Revenue by month">
          <polyline points={pts} fill="none" stroke="#00ca4e" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="flex justify-between text-[12px] leading-[18px] text-tertiary">
        <span>Jan</span>
        <span>Dec</span>
      </div>
      <div className="absolute top-3 left-0 flex h-[241px] flex-col items-end justify-between text-[12px] leading-[18px] text-tertiary">
        {ticks.map((t) => (
          <span key={t}>{fmt(t)}</span>
        ))}
      </div>
    </div>
  );
}

/** Figma frames 239 / 463 — Key Performances. */
export default function AnalyticsPage() {
  const { state, ready } = useWorkspace();
  const released = state.contracts.flatMap((c) => c.released);
  const year = new Date().getFullYear();
  const byMonth = MONTHS.map((_, m) =>
    state.contracts
      .filter((c) => c.payment && new Date(c.payment.paidAt).getFullYear() === year && new Date(c.payment.paidAt).getMonth() === m)
      .reduce((s, c) => s + c.amount, 0),
  );

  const stats = {
    bids: state.bids.length,
    won: state.contracts.filter((c) => c.signedAt).length,
    submitted: released.length,
    hired: released.filter((p) => p.stage === 5).length,
    interviewed: released.filter((p) => !p.rejected && p.stage >= 2).length,
    rejected: released.filter((p) => p.rejected).length,
  };
  const successRate = stats.bids ? Math.round((stats.won / stats.bids) * 100) : 0;
  const hasRevenue = byMonth.some((v) => v > 0);

  const download = () => {
    const rows = [
      ["Metric", "Value"],
      ["Total job bids", stats.bids],
      ["Bids won", stats.won],
      ["Success rate (%)", successRate],
      ["Candidates submitted", stats.submitted],
      ["Interviewed", stats.interviewed],
      ["Hired", stats.hired],
      ["Rejected", stats.rejected],
      ...MONTHS.map((m, i) => [`Revenue ${m} ${year} (EUR)`, byMonth[i]]),
    ];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scootover-performance-${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!ready) return null;

  return (
    <div className="flex flex-col px-4 py-8 lg:px-10 lg:pt-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Image src="/analytics/gauge.png" alt="" width={48} height={48} className="mt-px" />
          <div className="flex flex-col gap-[26px]">
            <h1 className="text-trim font-display text-[24px] leading-7 font-medium tracking-[-0.1px] text-primary">
              Key Performances
            </h1>
            <p className="text-trim text-[16px] leading-7 tracking-[-0.1px] text-tertiary">
              High-level summary of my performance over a selected time period
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={download}
          className="flex h-10 items-center gap-2 rounded-lg bg-brand-gradient px-4 text-button text-white shadow-input hover:brightness-105 lg:mt-6"
        >
          Download Report
          <Image src="/icons/app/download.svg" alt="" width={20} height={20} />
        </button>
      </div>

      <div className="mt-[50px] flex flex-col gap-8 pb-16 lg:flex-row lg:items-start lg:gap-[44px]">
        {/* Revenue */}
        <section className="flex w-full flex-col gap-10 overflow-clip rounded-2xl bg-surface p-6 sm:p-10 lg:w-[589px]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex w-[166px] flex-col gap-4">
              <h2 className="text-title whitespace-nowrap text-strong">
                <Link href="/account/wallet" className="hover:underline">
                  Revenue Earned
                </Link>
              </h2>
              <p className="text-small text-disabled">Your total earnings overtime.</p>
            </div>
            <PeriodButton />
          </div>
          {hasRevenue ? (
            <>
              <RevenueChart byMonth={byMonth} />
              <Link
                href="/account/wallet"
                className="flex w-fit items-center gap-1 rounded bg-selected px-1.5 py-1 text-[14px] leading-6 text-success hover:brightness-[0.97]"
              >
                See Transaction History
                <Image src="/icons/app/arrow-up-right-green.svg" alt="" width={12} height={12} />
              </Link>
            </>
          ) : (
            <div className="flex min-h-[251px] flex-col items-center justify-center gap-2 text-center">
              <Image src="/analytics/no-revenue.svg" alt="" width={64} height={64} />
              <div className="flex flex-col items-center gap-3">
                <p className="text-[16px] leading-7 tracking-[-0.1px] text-tertiary">You haven’t earned revenue yet</p>
                <p className="w-[243px] text-[12px] leading-[18px] text-disabled">
                  Once you receive payments, your earnings will appear here over time.
                </p>
              </div>
            </div>
          )}
        </section>

        <div className="flex w-full flex-col gap-[44px] lg:w-[529px]">
          {/* Bids */}
          <section className="flex min-h-[285px] flex-col gap-[15px] rounded-2xl bg-surface p-6 sm:p-10">
            <CardHeader title="Bids" subtitle="Shows how active you are in pursuing opportunities." href="/jobs" />
            {stats.bids === 0 ? (
              <Empty title="No bids yet" body="Start exploring jobs and submit your first bid to track your activity here." />
            ) : (
              <div className="relative rounded-2xl border border-[rgba(0,202,78,0.17)] p-10 sm:h-[136px]" style={hatch}>
                <div className="grid grid-cols-2 gap-[17px]">
                  <Stat label="Total Job Bids" value={stats.bids} />
                  <Stat label="Bids Won" value={stats.won} medal />
                </div>
                <span className="text-trim absolute right-3 bottom-3 rounded-md bg-surface p-2 text-[12px] leading-[18px] text-success drop-shadow-[0px_9px_5px_rgba(98,198,84,0.18)]">
                  Success Rate: <span className="font-semibold">{successRate}%</span>
                </span>
              </div>
            )}
          </section>

          {/* Candidates */}
          <section className="flex min-h-[295px] flex-col gap-[15px] rounded-2xl bg-surface p-6 sm:p-10">
            <CardHeader title="Candidates" subtitle="Effectiveness in providing strong candidates." href="/candidates" />
            {stats.submitted === 0 ? (
              <Empty title="No candidate activity yet" />
            ) : (
              <div className="grid grid-cols-[1fr_116px] gap-x-[17px] gap-y-10 rounded-2xl border border-[rgba(0,202,78,0.17)] py-10 pr-6 pl-10 sm:h-[242px]" style={hatch}>
                <Stat label="Candidates submitted" value={stats.submitted} />
                <Stat label="Hired" value={stats.hired} medal />
                <Stat label="Interviewed" value={stats.interviewed} />
                <Stat label="Rejected" value={stats.rejected} />
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
