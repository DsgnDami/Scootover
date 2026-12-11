"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SelectBox } from "@/components/company/post-fields";
import { Button } from "@/components/ui/button";
import { Divider, FieldLabel, TextInput } from "@/components/ui/fields";
import { PageShell } from "@/components/ui/page-shell";
import { type CompanyProfile, INDUSTRIES, useCompany } from "@/lib/company";

type Details = Pick<CompanyProfile, "name" | "email" | "website" | "industry">;

/**
 * Figma: "MacBook Pro 14" - 295 / 299" — Tell Us About Your Company. Shown to companies
 * that sign up with email, before their location. LinkedIn sign-ups bring these details.
 * The design's password field is left out until real accounts exist.
 */
export default function CompanyDetailsPage() {
  const router = useRouter();
  const { state, ready, updateProfile } = useCompany();
  // Edits win over saved values, which only load after the first render.
  const [edits, setEdits] = useState<Partial<Details>>({});
  const { name, email, website, industry } = { ...state.profile, ...edits };
  const set = (patch: Partial<Details>) => setEdits((e) => ({ ...e, ...patch }));
  const canContinue = ready && name.trim() !== "" && /\S+@\S+\.\S+/.test(email.trim());

  return (
    <PageShell>
      <div className="mx-auto mt-[max(48px,calc(50vh-380px))] w-full max-w-[445px] pb-16">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!canContinue) return;
            updateProfile({ name: name.trim(), email: email.trim(), website: website.trim(), industry });
            router.push("/company/onboarding/location");
          }}
          className="flex flex-col gap-8 rounded-[20px] bg-surface p-6 drop-shadow-[0px_22px_10px_rgba(121,215,91,0.04)] sm:p-10"
        >
          <div className="flex flex-col gap-6">
            <h1 className="text-trim text-title text-strong">Tell Us About Your Company</h1>
            <Divider />
            <div className="flex flex-col gap-3">
              <FieldLabel trim htmlFor="company-name">Company Name</FieldLabel>
              <TextInput
                id="company-name"
                autoComplete="organization"
                placeholder="Enter your company name"
                value={name}
                onChange={(e) => set({ name: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-3">
              <FieldLabel trim htmlFor="company-email">Contact Email</FieldLabel>
              <TextInput
                id="company-email"
                type="email"
                icon="/icons/mail.svg"
                autoComplete="email"
                placeholder="company@mail.com"
                value={email}
                onChange={(e) => set({ email: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-3">
              <FieldLabel trim htmlFor="company-website">Website (optional)</FieldLabel>
              <TextInput
                id="company-website"
                icon="/icons/app/globe.svg"
                autoComplete="url"
                placeholder="www.website.com"
                value={website}
                onChange={(e) => set({ website: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-3">
              <FieldLabel trim htmlFor="company-industry">Industry</FieldLabel>
              <SelectBox id="company-industry" value={industry} options={INDUSTRIES} onChange={(v) => set({ industry: v })} />
            </div>
          </div>
          <Button type="submit" variant="primary-lg" disabled={!canContinue}>
            Continue
          </Button>
        </form>
      </div>
    </PageShell>
  );
}
