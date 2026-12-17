"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = {
  key: string;
  label: string;
  href: string;
  icon: string;
  /** Native colour of the SVG: "white" icons are darkened when inactive, "dark" icons whitened when active. */
  tone: "white" | "dark" | "colour";
  /** False for sections that aren't built yet. */
  built?: boolean;
};

export const RECRUITER_NAV: NavItem[] = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: "dashboard", tone: "white", built: true },
  { key: "jobs", label: "Explore jobs", href: "/jobs", icon: "rocket", tone: "dark", built: true },
  { key: "bids", label: "Bids", href: "/bids", icon: "medal", tone: "dark", built: true },
  { key: "contracts", label: "Contracts", href: "/contracts", icon: "seal-check", tone: "colour", built: true },
  { key: "candidates", label: "Candidates", href: "/candidates", icon: "user-star", tone: "dark", built: true },
  { key: "analytics", label: "Analytics", href: "/analytics", icon: "analytics", tone: "dark", built: true },
  { key: "rewards", label: "Rewards", href: "/rewards", icon: "star", tone: "dark", built: true },
];

const FOOTER: NavItem[] = [
  { key: "settings", label: "Settings", href: "/settings", icon: "settings", tone: "colour" },
  { key: "help", label: "Help center", href: "/help", icon: "help", tone: "colour" },
];

function iconFilter(tone: NavItem["tone"], active: boolean) {
  if (active) return tone === "white" ? "" : "brightness-0 invert";
  return tone === "white" ? "brightness-0" : "";
}

/** One sidebar row (Figma "Component 4/5/6"). `raised` lifts it above the tour overlay. */
function NavRow({
  item,
  active,
  raised,
  footer,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  raised?: boolean;
  footer?: boolean;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const className = `relative flex h-10 items-center rounded-lg p-2.5 transition-colors ${collapsed ? "w-10" : "w-40"} ${
    active ? "gap-[9px] bg-accent text-white" : "gap-3 text-primary hover:bg-canvas"
  } ${raised ? "z-50" : ""} ${item.built ? "" : "cursor-default"}`;

  const content = (
    <>
      <Image
        src={`/icons/nav/${item.icon}.svg`}
        alt=""
        width={20}
        height={20}
        className={iconFilter(item.tone, active)}
      />
      <span
        className={`text-trim whitespace-nowrap text-[14px] ${collapsed ? "sr-only" : ""} ${
          footer ? "leading-5 font-medium text-strong" : "leading-6"
        } ${active ? "text-white" : ""}`}
      >
        {item.label}
      </span>
    </>
  );

  if (!item.built) {
    return (
      <span
        className={className}
        title={`${item.label} (coming soon)`}
        aria-disabled="true"
      >
        {content}
      </span>
    );
  }
  return (
    <Link
      href={item.href}
      className={className}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      onClick={onNavigate}
    >
      {content}
    </Link>
  );
}

/** Dark "Ask Scooty" pill with the green glow. */
export function AskScootyButton({ onClick, collapsed }: { onClick: () => void; collapsed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={collapsed ? "Ask Scooty" : undefined}
      className={`relative flex items-center gap-2 overflow-clip rounded-[28px] border border-scooty-border bg-scooty py-px ${
        collapsed ? "w-9" : "pr-[18px] shadow-scooty"
      } transition-[filter] hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
    >
      <span className="relative size-8 shrink-0">
        <Image src="/scooty/scooty-ring.svg" alt="" width={32} height={32} className="absolute inset-0" />
        <Image
          src="/scooty/scooty-head.png"
          alt=""
          width={26}
          height={26}
          className={`absolute top-[3.2px] size-[25.6px] object-cover ${collapsed ? "left-[4px]" : "left-[3.2px]"}`}
        />
      </span>
      {!collapsed && <span className="text-trim text-[14px] leading-6 whitespace-nowrap text-white">Ask Scooty</span>}
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0px_0px_5px_4px_rgba(1,198,78,0.25)]" />
    </button>
  );
}

/** Figma "Frame 835" — left navigation. */
export function Sidebar({
  nav,
  home,
  highlight,
  collapsed,
  onAskScooty,
  onNavigate,
}: {
  nav: NavItem[];
  /** Where the logo links to. */
  home: string;
  /** Nav key to lift above the tour overlay. */
  highlight?: string;
  /** Icon-only rail (Figma "Frame 1984077597", 104px) used on wide pipeline views. */
  collapsed?: boolean;
  onAskScooty: () => void;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const isActive = (item: NavItem) => item.key === highlight || pathname.startsWith(item.href);

  return (
    <nav
      aria-label="Main"
      className={`relative flex h-full min-h-[982px] flex-col bg-surface pt-[39.4px] pl-8 ${
        collapsed ? "w-[104px]" : "w-[216px]"
      }`}
    >
      {highlight && <div aria-hidden className="absolute inset-0 z-40 bg-black/30" />}
      <Link href={home} className="ml-[16.9px] block w-fit" onClick={onNavigate}>
        <Image
          src={collapsed ? "/brand/scootover-mark.svg" : "/brand/scootover-logo-app.svg"}
          alt="ScootOver"
          width={106.207}
          height={20.72}
          priority
        />
      </Link>

      <ul className="mt-[37px] flex flex-col gap-2">
        {nav.map((item) => (
          <li key={item.key}>
            <NavRow
              item={item}
              active={isActive(item)}
              raised={item.key === highlight}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          </li>
        ))}
      </ul>

      <div className="mt-[214px]">
        <AskScootyButton onClick={onAskScooty} collapsed={collapsed} />
      </div>

      <ul className="mt-20 flex flex-col gap-2">
        {FOOTER.map((item) => (
          <li key={item.key}>
            <NavRow item={item} active={false} footer collapsed={collapsed} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
