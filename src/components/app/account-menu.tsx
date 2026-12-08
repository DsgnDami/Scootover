"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useCallback, useRef, useState } from "react";
import { useCompany } from "@/lib/company";
import { useOnboarding } from "@/lib/onboarding";
import { useDismiss } from "@/lib/use-dismiss";
import { useWorkspace } from "@/lib/workspace";

/** Who is signed in, as shown in the top bar and account menu. */
export interface Account {
  /** Short name on the chip. */
  name: string;
  /** Full name inside the menu. */
  fullName: string;
  /** Picture that fills its rounded frame. */
  avatar: ReactNode;
  /** Menu entries; those without an href aren't built yet. */
  links: { label: string; icon: string; href?: string }[];
}

/** Figma "Dropdown / Select" (frame 358) — profile chip and its account menu. */
export function AccountMenu({ account }: { account: Account }) {
  const router = useRouter();
  const { reset } = useOnboarding();
  const { resetWorkspace } = useWorkspace();
  const { signOut } = useCompany();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, useCallback(() => setOpen(false), []));

  const item = "flex h-10 w-[181px] items-center gap-3 rounded-md py-[11px] pr-1.5 pl-2 text-button text-primary hover:bg-canvas";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-3 rounded-lg bg-canvas py-2 pr-3 pl-2"
        aria-label="Account"
      >
        <span className="flex items-center gap-[7px]">
          <span className="relative h-[23.163px] w-6 shrink-0 overflow-hidden rounded-full">{account.avatar}</span>
          <span className="text-body-medium whitespace-nowrap text-strong max-sm:max-w-28 max-sm:truncate sm:text-trim">
            {account.name}
          </span>
        </span>
        <Image src="/icons/app/verified.svg" alt="Verified" width={12} height={12} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-[41px] right-[5px] z-40 flex w-[241px] flex-col gap-4 rounded-xl border border-border-control bg-surface pt-4 pr-6 pb-6 pl-3 shadow-menu"
        >
          <div className="flex items-center gap-3 py-[17px] pr-1.5 pl-5">
            <span className="relative h-[30.884px] w-8 shrink-0 overflow-hidden rounded">{account.avatar}</span>
            <span className="truncate text-title text-primary">{account.fullName}</span>
          </div>
          <div className="flex flex-col gap-2 px-3">
            {account.links.map(({ label, icon, href }) => {
              const content = (
                <>
                  <Image src={icon} alt="" width={20} height={20} />
                  {label}
                </>
              );
              return href ? (
                <Link key={label} role="menuitem" href={href} className={item} onClick={() => setOpen(false)}>
                  {content}
                </Link>
              ) : (
                <span
                  key={label}
                  role="menuitem"
                  aria-disabled="true"
                  title={`${label} is coming soon`}
                  className={`${item} cursor-default opacity-60 hover:bg-transparent`}
                >
                  {content}
                </span>
              );
            })}
            <button
              type="button"
              role="menuitem"
              className={item}
              onClick={() => {
                // No auth backend yet: logging out clears this recruiter's data. Company accounts
                // are kept, so their published jobs stay listed.
                resetWorkspace();
                signOut();
                reset();
                router.push("/");
              }}
            >
              <Image src="/icons/app/logout.svg" alt="" width={20} height={20} />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
