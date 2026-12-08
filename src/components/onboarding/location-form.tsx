"use client";

import Image from "next/image";
import { useState } from "react";
import { CountrySelect } from "@/components/onboarding/countries";
import { Button } from "@/components/ui/button";
import { Divider, FieldLabel, TextInput } from "@/components/ui/fields";
import { type OnboardingState, useOnboarding } from "@/lib/onboarding";

/** Country / city / county card shared by recruiter and company sign-up. */
export function LocationForm({
  title,
  compact,
  onDone,
}: {
  title: string;
  /** Company styling: tighter labels and a larger button. */
  compact?: boolean;
  onDone: (location: NonNullable<OnboardingState["location"]>) => void;
}) {
  const { state, update } = useOnboarding();
  // Edits win over saved values, which only load after the first render.
  const [edits, setEdits] = useState<Partial<NonNullable<OnboardingState["location"]>>>({});
  const { countryCode, city, county } = { countryCode: "IE", city: "", county: "", ...state.location, ...edits };
  const canContinue = city.trim() !== "" && county.trim() !== "";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!canContinue) return;
        const location = { countryCode, city: city.trim(), county: county.trim() };
        update({ location });
        onDone(location);
      }}
      className="flex flex-col gap-8 rounded-[20px] bg-surface p-6 drop-shadow-[0px_22px_10px_rgba(121,215,91,0.04)] sm:p-10"
    >
      <div className="flex flex-col gap-6">
        <h2 className="flex items-center gap-3 text-title text-strong">
          <span className={compact ? "text-trim block" : undefined}>{title}</span>
          <Image src="/images/globe.png" alt="" width={20} height={19.24} />
        </h2>
        <Divider className="sm:w-[514px]" />
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <FieldLabel trim={compact} htmlFor="country">Country</FieldLabel>
            <CountrySelect id="country" value={countryCode} onChange={(c) => setEdits((e) => ({ ...e, countryCode: c }))} />
          </div>
          <div className="flex flex-col gap-3">
            <FieldLabel trim={compact} htmlFor="city">City</FieldLabel>
            <TextInput
              id="city"
              autoComplete="address-level2"
              placeholder="e.g., Cupertino"
              value={city}
              onChange={(e) => setEdits((prev) => ({ ...prev, city: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-3">
            <FieldLabel trim={compact} htmlFor="county">County</FieldLabel>
            <TextInput
              id="county"
              autoComplete="address-level1"
              placeholder="e.g., Santa Clara County"
              value={county}
              onChange={(e) => setEdits((prev) => ({ ...prev, county: e.target.value }))}
            />
          </div>
        </div>
      </div>
      <Button type="submit" variant={compact ? "primary-lg" : "primary"} disabled={!canContinue}>
        Continue
      </Button>
    </form>
  );
}
