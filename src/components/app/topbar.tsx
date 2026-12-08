"use client";

import Image from "next/image";
import { type Account, AccountMenu } from "./account-menu";
import { useOnboarding } from "@/lib/onboarding";

/** First name to greet the recruiter with. */
export function useFirstName() {
  const { state } = useOnboarding();
  return state.displayName?.trim().split(" ")[0] || state.linkedIn?.firstName || "there";
}

/** Red unread marker on the message / notification buttons (Figma frame B1). */
const UnreadDot = () => (
  <span aria-hidden className="absolute -top-[1.5px] -right-[2px] size-2 rounded-full bg-[#ff3b30]" />
);

/** Figma "Frame 1984077639" — page title, search, messages, notifications, profile. */
export function Topbar({
  title,
  unread,
  account,
  onMenu,
}: {
  title: string;
  unread?: boolean;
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
          <button
            type="button"
            aria-label={unread ? "Notifications (unread)" : "Notifications"}
            className="relative hidden size-10 sm:block"
          >
            <Image src="/icons/app/bell-button.svg" alt="" width={40} height={40} />
            {unread && <UnreadDot />}
          </button>
          <AccountMenu account={account} />
        </div>
      </div>
    </header>
  );
}
