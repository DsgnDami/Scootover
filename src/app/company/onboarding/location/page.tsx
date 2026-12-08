"use client";

import { useRouter } from "next/navigation";
import { LocationForm } from "@/components/onboarding/location-form";
import { useCompany } from "@/lib/company";
import { PageShell } from "@/components/ui/page-shell";

/** Figma: "MacBook Pro 14" - 74 / 296 / 297 / 298" — company location. */
export default function CompanyLocationPage() {
  const router = useRouter();
  const { updateProfile } = useCompany();

  return (
    <PageShell>
      <div className="mx-auto mt-[max(48px,calc(50vh-293px))] w-full max-w-[600px] pb-16">
        <LocationForm
          title="Where is Your Company Located?"
          compact
          onDone={(location) => {
            updateProfile({ location });
            router.push("/company/welcome");
          }}
        />
      </div>
    </PageShell>
  );
}
