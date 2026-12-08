"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-shell";
import { useSignIn } from "@/lib/use-sign-in";

/** Figma: "MacBook Pro 14" - 167" — LinkedIn registration. */
export default function RegisterPage() {
  const { withLinkedIn } = useSignIn();

  return (
    <PageShell>
      <div className="mt-[max(48px,calc(50vh-275px))] flex flex-col gap-12 pb-16 lg:flex-row lg:items-start lg:justify-between">
        <section className="flex w-full max-w-[357px] flex-col gap-[88px] lg:-ml-[5px]">
          <div className="flex flex-col gap-8">
            <h1 className="text-h1 text-heading">
              LinkedIn
              <br />
              Registration
            </h1>
            <p className="max-w-[324px] text-body text-secondary">
              Join with LinkedIn for a seamless start and unlock the full power of our platform!
            </p>
          </div>
          <Button variant="linkedin" onClick={withLinkedIn}>
            Register with LinkedIn
          </Button>
        </section>
        <Image
          src="/images/linkedin-3d.png"
          alt=""
          width={287}
          height={287}
          priority
          className="hidden size-[287px] object-cover lg:mt-[52.5px] lg:mr-[52px] lg:block"
        />
      </div>
    </PageShell>
  );
}
