"use client";

import Image from "next/image";
import { ChosenAvatar } from "@/components/onboarding/avatars";
import { ButtonLink } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-shell";
import { useOnboarding } from "@/lib/onboarding";

/** Laurel + star illustration layers, positioned as in the Figma "Frame" (280×231.6). */
const LAYERS: { src: string; inset: string; blend?: boolean }[] = [
  { src: "star", inset: "21.06% 28.73% 30.02% 28.74%" },
  { src: "laurel-left", inset: "0 53.12% 0.01% 0" },
  { src: "laurel-right", inset: "0 0 0.01% 53.12%" },
  { src: "shine-1", inset: "36.68% 3.41% 25.84% 72.57%", blend: true },
  { src: "shine-2", inset: "9.42% 0.14% 40.5% 61.65%", blend: true },
  { src: "shine-3", inset: "32.53% 53.11% 6.58% 3.22%", blend: true },
  { src: "shine-4", inset: "16.32% 72.57% 59.74% 12.1%", blend: true },
  { src: "shine-5", inset: "39.08% 47.42% 36.78% 28.74%", blend: true },
  { src: "shine-6", inset: "27.94% 35.99% 45.08% 44.39%", blend: true },
];

/** Figma: "MacBook Pro 14" - 53" — Congrats. */
export default function CompletePage() {
  const { state } = useOnboarding();
  const name = state.displayName?.split(" ")[0] || state.linkedIn?.firstName || "";

  return (
    <PageShell>
      <div className="mx-auto mt-[max(32px,calc(50vh-375px))] flex flex-col items-center pb-16">
        <div aria-hidden className="relative isolate h-[231.619px] w-[280px] overflow-clip">
          {LAYERS.map((l) => (
            <span
              key={l.src}
              className={`absolute ${l.blend ? "mix-blend-soft-light" : ""}`}
              style={{ inset: l.inset }}
            >
              <Image src={`/celebrate/${l.src}.svg`} alt="" fill />
            </span>
          ))}
        </div>

        <section className="mt-[101px] flex flex-col items-center gap-12 sm:flex-row sm:pl-px">
          <div className="relative h-[91px] w-[94px] shrink-0 overflow-hidden rounded-[14.233px] border-[10px] border-highlight">
            <div className="absolute inset-0 overflow-hidden rounded-[14.233px]">
              <ChosenAvatar avatar={state.avatar} linkedIn={state.linkedIn} />
            </div>
          </div>
          <div className="flex w-full max-w-[315px] flex-col gap-4">
            <h1 className="text-h1 text-heading">Congrats!{name && ` ${name}`}</h1>
            <p className="text-body text-secondary">
              Your profile is set. You’re one step closer to connecting with top companies!
            </p>
          </div>
        </section>

        {/* Not in the Figma congrats frame — the next screen is the recruiter dashboard. */}
        <ButtonLink href="/dashboard" className="mt-16 max-w-[315px]">
          Go to dashboard
        </ButtonLink>
      </div>
    </PageShell>
  );
}
