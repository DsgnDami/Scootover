"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { PageShell } from "@/components/ui/page-shell";
import { useOnboarding } from "@/lib/onboarding";

/** Figma: "MacBook Pro 14" - 168" — Confirm your email. */
export default function ConfirmEmailPage() {
  const router = useRouter();
  const { state } = useOnboarding();
  const email = state.linkedIn?.email ?? "";

  return (
    <PageShell>
      <div className="mx-auto mt-[93px] flex w-full max-w-[474px] flex-col gap-20 pb-16">
        <section className="flex flex-col gap-8">
          <p className="flex items-center gap-2.5 text-title text-accent">
            <Image src="/icons/pushpin.svg" alt="" width={16} height={15.9986} />
            Important:
          </p>
          <div className="flex flex-col gap-6">
            <h1 className="text-h1 text-heading">Confirm your email</h1>
            <p className="max-w-[462px] text-body text-tertiary">
              We&apos;ve imported your email address{" "}
              <span className="text-body-medium text-success">({email})</span> from LinkedIn.
            </p>
            <p className="max-w-[451px] text-body-medium text-primary">
              This email will be used for all platform communications and cannot be changed later.
            </p>
          </div>
        </section>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/onboarding/location");
          }}
          className="flex flex-col gap-6 rounded-[20px] bg-surface p-10 drop-shadow-[0px_22px_10px_rgba(121,215,91,0.04)]"
        >
          <TextInput
            icon="/icons/mail.svg"
            type="email"
            value={email}
            readOnly
            aria-label="Email address from LinkedIn"
            className="px-4 [&_input]:text-body-medium [&_input]:text-primary"
          />
          <Button type="submit" disabled={!email}>
            Continue
          </Button>
        </form>
      </div>
    </PageShell>
  );
}
