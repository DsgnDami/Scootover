"use client";

import Image from "next/image";
import { type Account, AccountMenu } from "./account-menu";
import { UnreadDot } from "./notification-bell";
import { useOnboarding } from "@/lib/onboarding";

/** First name to greet the recruiter with. */
export function useFirstName() {
  const { state } = useOnboarding();
  return state.displayName?.trim().split(" ")[0] || state.linkedIn?.firstName || "there";
}


/** Figma "Frame 1984077639" — page title, search, messages, notifications, profile. */
export function Topbar({
  title,
  unread,
  bell,
  account,
  onMenu,
}: {
  title: string;
  unread?: boolean;
  /** The notifications button and its list. */
  bell: React.ReactNode;
  account: Account;
  onMenu: () => void;
}) {
  return (
    <header className="flex h-10 items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="flex size-10 items-center justify-center rounded-md bg-canvas lg:hidden"
        >
          <span className="flex w-4 flex-col gap-[3px]" aria-hidden>
            <span className="h-0.5 rounded bg-primary" />
            <span className="h-0.5 rounded bg-primary" />
            <span className="h-0.5 rounded bg-primary" />
          </span>
        </button>
        <h1 className="text-trim text-title whitespace-nowrap text-primary">{title}</h1>
      </div>

      <div className="flex items-end gap-3">
        <label className="hidden h-10 w-[313px] items-center gap-2 rounded-lg bg-search px-3 py-1 md:flex">
          <Image src="/icons/app/search.svg" alt="" width={15.556} height={15.556} />
          <input
            type="search"
            placeholder="Search..."
            aria-label="Search"
            className="w-full bg-transparent px-1 text-[14px] leading-6 text-primary outline-none placeholder:text-tertiary"
          />
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={unread ? "Messages (unread)" : "Messages"}
            className="relative hidden size-10 items-center justify-center rounded-md bg-canvas p-2 sm:flex"
          >
            <Image src="/icons/app/chat-dots.svg" alt="" width={16} height={16} />
            {unread && <UnreadDot />}
          </button>
          {bell}
          <AccountMenu account={account} />
        </div>
      </div>
    </header>
  );
}
