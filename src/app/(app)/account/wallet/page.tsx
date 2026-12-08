"use client";

import Image from "next/image";
import { useState } from "react";
import { AccountTabs } from "@/components/account/account-tabs";
import { shortDate } from "@/lib/contracts";
import { useJobs } from "@/lib/use-jobs";
import { useWorkspace } from "@/lib/workspace";

type Tab = "cash" | "tokens";

/** Money shown in the contract currency (all current jobs are in euro). */
const money = (n: number) => `€${n.toLocaleString("en-IE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Pill({ icon, label, iconClass }: { icon: string; label: string; iconClass?: string }) {
  return (
    <span className="flex h-9 items-center gap-2 rounded-lg border border-[#f7f7f7] bg-surface px-2.5 py-1.5">
      <span className={`relative size-5 shrink-0 ${iconClass ?? ""}`}>
        <Image src={icon} alt="" fill />
      </span>
      <span className="px-1 text-button text-ink">{label}</span>
      <Image src="/icons/app/info-grey.svg" alt="" width={12} height={12} />
    </span>
  );
}

function BalanceCard({ pill, amount, actions }: { pill: React.ReactNode; amount: string; actions: React.ReactNode }) {
  return (
    <section className="flex w-full flex-col justify-between gap-10 rounded-3xl bg-surface p-6 sm:min-h-[198px] sm:p-10 lg:w-[643px]">
      <div className="flex items-center justify-between gap-4">
        {pill}
        <span className="px-3.5 text-button text-ink">My Balance</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-h1 text-primary">{amount}</p>
        <div className="flex flex-wrap gap-5">{actions}</div>
      </div>
    </section>
  );
}

const gradientBtn =
  "flex h-9 w-[141px] items-center justify-center gap-2 rounded-lg bg-brand-gradient px-3.5 text-button whitespace-nowrap text-white shadow-input enabled:hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60";

/** Figma frames 360 / 361 — My Wallet: cash balances and tokens. */
export default function WalletPage() {
  const { findJob } = useJobs();
  const { state, earnings, moveEarningsToWallet } = useWorkspace();
  const [tab, setTab] = useState<Tab>("cash");

  const unmoved = Math.max(0, earnings - state.movedToWallet);
  const cashHistory = state.contracts
    .filter((c) => c.payment)
    .map((c) => ({
      key: c.jobId,
      title: `Placement · ${findJob(c.jobId)?.title ?? c.jobId}`,
      date: c.payment!.paidAt,
      amount: `+${money(c.amount)}`,
    }));
  const tokenHistory = state.bids.map((b) => ({
    key: b.jobId,
    title: `Bid · ${findJob(b.jobId)?.title ?? b.jobId}`,
    date: b.placedAt,
    amount: "−1 token",
  }));
  const history = tab === "cash" ? cashHistory : tokenHistory;

  return (
    <div className="flex flex-col px-4 py-8 lg:px-[85px] lg:pt-[57px]">
      <AccountTabs />

      <div role="tablist" aria-label="Wallet" className="mt-[38px] flex w-full sm:w-fit">
        {(
          [
            ["cash", "Cash", tab === "cash" ? "/icons/app/cash.svg" : "/icons/app/cash.svg", 16],
            ["tokens", "Tokens", "/icons/app/coins-grey.svg", 20],
          ] as const
        ).map(([t, label, icon, size]) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`flex h-10 w-1/2 items-center justify-center gap-2 px-2.5 text-button sm:w-[184px] ${
              t === "cash" ? "rounded-l-lg" : "rounded-r-lg"
            } ${tab === t ? "bg-surface text-primary" : "bg-[#f2f2f2] text-tertiary hover:text-primary"}`}
          >
            <Image src={icon} alt="" width={size} height={size} />
            <span className="px-1">{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-[37px] flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-20">
        <div className="flex flex-col gap-8">
          {tab === "cash" ? (
            <>
              <BalanceCard
                pill={<Pill icon="/account/wallet-green.svg" label="My Wallet" iconClass="[&>img]:inset-[2%_0_2.01%_0]" />}
                amount={money(state.movedToWallet)}
                actions={
                  <>
                    <button
                      type="button"
                      disabled
                      title="Adding money is coming soon"
                      className="flex h-9 w-[141px] items-center justify-center gap-[18px] rounded-lg bg-selected px-3 text-button text-success shadow-input disabled:cursor-not-allowed"
                    >
                      <Image src="/icons/app/add-green.svg" alt="" width={20} height={20} />
                      Add Money
                    </button>
                    <button type="button" disabled title="Withdrawals are coming soon" className={gradientBtn}>
                      Withdraw
                    </button>
                  </>
                }
              />
              <BalanceCard
                pill={<Pill icon="/account/earnings.svg" label="Earnings" />}
                amount={money(unmoved)}
                actions={
                  <button type="button" disabled={unmoved === 0} onClick={moveEarningsToWallet} className={gradientBtn}>
                    Move to Wallet
                  </button>
                }
              />
            </>
          ) : (
            <BalanceCard
              pill={
                <span className="flex h-9 items-center gap-2 rounded-lg border border-border-soft bg-surface px-2.5 py-1.5">
                  <span className="relative size-5 shrink-0 overflow-clip">
                    <span className="absolute inset-[5%]">
                      <Image src="/icons/app/token-lg.svg" alt="" fill />
                    </span>
                  </span>
                  <span className="px-1 text-button text-ink">Tokens</span>
                  <Image src="/icons/app/info-grey.svg" alt="" width={12} height={12} />
                </span>
              }
              amount={`${state.tokens} Token${state.tokens === 1 ? "" : "s"}`}
              actions={
                <button type="button" disabled title="Buying tokens is coming soon" className={`${gradientBtn} w-auto`}>
                  <Image src="/icons/app/add-white.svg" alt="" width={20} height={20} />
                  Buy Tokens
                </button>
              }
            />
          )}
        </div>

        <aside
          aria-label="Transaction history"
          className="flex min-h-[319px] w-full flex-col items-center gap-[52px] rounded-3xl bg-[#f4f4f4] px-[33px] py-[46px] lg:w-[340px]"
        >
          <h2 className="text-center text-body text-primary">Transaction history</h2>
          {history.length === 0 ? (
            <>
              <Image src="/account/no-records.svg" alt="" width={102} height={102} />
              <p className="text-center text-body text-disabled">No records</p>
            </>
          ) : (
            <ul className="-mt-6 flex w-full flex-col divide-y divide-border-divider">
              {history.map((h) => (
                <li key={h.key} className="flex items-center justify-between gap-3 py-3 text-[14px] leading-5">
                  <span className="flex flex-col">
                    <span className="text-primary">{h.title}</span>
                    <span className="text-caption text-tertiary">{shortDate(h.date)}</span>
                  </span>
                  <span className="font-medium whitespace-nowrap text-success">{h.amount}</span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
