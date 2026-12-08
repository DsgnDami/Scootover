"use client";

import { useRouter } from "next/navigation";
import { PageShell } from "@/components/ui/page-shell";
import { useOnboarding } from "@/lib/onboarding";
import type { UserRole } from "@/types/domain";

const trim = "[text-box-edge:cap_alphabetic] [text-box-trim:trim-both]";

const ROLES: { role: UserRole; title: string; blurb: string; className: string }[] = [
  {
    role: "recruiter",
    title: "Recruiter",
    blurb: "Explore numerous jobs and start making an impact!",
    className: "bg-brand-gradient text-white shadow-brand-soft",
  },
  {
    role: "company",
    title: "Company",
    blurb: "Post your job and start receiving top-notch candidates today!",
    className: "bg-linear-to-b from-[#eaffe0] to-[#ddfafe] text-heading shadow-brand-glow",
  },
];

/** Figma: "MacBook Pro 14" - 41" — Get started as. */
export default function GetStartedPage() {
  const router = useRouter();
  const { update, reset } = useOnboarding();

  const choose = (role: UserRole) => {
    reset();
    update({ role });
    router.push("/login");
  };

  return (
    <PageShell>
      <h1 className="mt-16 text-h2 text-heading md:mt-[193px]">Get started as:</h1>
      <div className="mt-8 flex md:mt-[71px] flex-col gap-10 pb-16 md:flex-row">
        {ROLES.map(({ role, title, blurb, className }) => (
          <button
            key={role}
            type="button"
            onClick={() => choose(role)}
            className={`flex h-60 w-full max-w-[515px] flex-col justify-end overflow-clip rounded-3xl pt-14 pr-[46px] pb-[65px] pl-14 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${className}`}
          >
            <span className="flex w-64 flex-col gap-6 font-medium">
              <span className={`text-[28px] leading-[34px] tracking-[-0.3px] ${trim}`}>{title}</span>
              <span className={`text-[16px] leading-5 tracking-[-0.1px] ${trim}`}>{blurb}</span>
            </span>
          </button>
        ))}
      </div>
    </PageShell>
  );
}
