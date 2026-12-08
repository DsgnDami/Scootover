"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface Tab {
  /** Missing for sections that aren't built yet. */
  href?: string;
  label: string;
}

export const RECRUITER_TABS: Tab[] = [
  { href: "/account/profile", label: "My Profile" },
  { href: "/account/wallet", label: "My wallet" },
  { label: "Subscription" },
];

/** Figma frames 376 / 377 / 400. Frame 376 also lists Tokens, which companies don't use. */
export const COMPANY_TABS: Tab[] = [
  { href: "/company/profile", label: "Profile" },
  { label: "My wallet" },
  { label: "Subscription" },
];

/** Figma frames 359–361 — dark My Profile / My wallet / Subscription switch. */
export function AccountTabs({ tabs = RECRUITER_TABS }: { tabs?: Tab[] }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Account"
      className="w-fit max-w-full overflow-x-auto rounded-xl bg-ink px-[26px] py-4 drop-shadow-[0px_10px_10px_rgba(0,0,0,0.24)]"
    >
      <ul className="flex items-center gap-11 px-3">
        {tabs.map((t) => {
          const active = t.href === pathname;
          const cls = `flex h-10 items-center pr-1.5 pl-2 text-[16px] leading-[1.3] whitespace-nowrap ${
            active ? "text-accent" : "text-tertiary"
          }`;
          return (
            <li key={t.label}>
              {t.href ? (
                <Link href={t.href} aria-current={active ? "page" : undefined} className={`${cls} hover:text-white`}>
                  {t.label}
                </Link>
              ) : (
                <span className={`${cls} cursor-default`} title={`${t.label} is coming soon`}>
                  {t.label}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Shared light-green read-only / editable field (Figma "Button" inputs on the profile). */
export const mintField =
  "h-12 w-full rounded-[10px] bg-mint-light px-4 text-[14px] leading-6 text-success shadow-control outline-none placeholder:text-success/50 focus:ring-2 focus:ring-accent";
