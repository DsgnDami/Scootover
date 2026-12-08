"use client";

import { useRouter } from "next/navigation";
import { LocationForm } from "@/components/onboarding/location-form";
import { StepBadge } from "@/components/ui/fields";
import { PageShell } from "@/components/ui/page-shell";
import { useOnboarding } from "@/lib/onboarding";

/** Figma: "MacBook Pro 14" - 44 / 66 / 93 / 94" — Step 1/3, location. */
export default function LocationPage() {
  const router = useRouter();
  const { state } = useOnboarding();
  const firstName = state.linkedIn?.firstName ?? "there";

  return (
    <PageShell>
      <div className="mx-auto mt-[88px] flex w-full max-w-[600px] flex-col gap-[80px] pb-16">
        <header className="flex items-start gap-6">
          <StepBadge step={1} total={3} />
          <h1 className="text-h1 text-heading">
            Hey {firstName},
            <br />
            let’s get started
          </h1>
        </header>
        <LocationForm title="Where is your location?" onDone={() => router.push("/onboarding/profile")} />
      </div>
    </PageShell>
  );
}
