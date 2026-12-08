"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { Logo } from "@/components/ui/logo";
import { useSignIn } from "@/lib/use-sign-in";

/** The tilted dashboard previews on the hero panel (Figma "image 3/4/5"). */
const PREVIEWS = [
  { box: "left-[10px] top-[40px] h-[540.937px] w-[938.486px]", card: "h-[452.907px] w-[714.699px] opacity-50 rounded-lg" },
  { box: "left-[74.29px] top-[155px] h-[491.799px] w-[853.236px]", card: "h-[411.766px] w-[649.777px] opacity-20 rounded-[7.273px]" },
  { box: "left-[-36px] top-[-70px] h-[593.389px] w-[1029.487px]", card: "h-[496.823px] w-[784px] rounded-[8.776px]" },
];

/** Figma: "MacBook Pro 14" - 42" (recruiter) and "280" (company) — Sign in. */
export default function LoginPage() {
  const { isCompany, withLinkedIn, withEmail } = useSignIn();
  const [email, setEmail] = useState("");

  const signIn = (e: React.FormEvent) => {
    e.preventDefault();
    withEmail(email.trim());
  };

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-surface">
      <div className="relative z-10 flex w-full flex-col px-4 pt-[66px] pb-16 lg:w-1/2 lg:px-0 lg:pl-[97px]">
        <Logo className="lg:ml-[27px]" />

        <form
          onSubmit={signIn}
          className="mt-[140px] flex w-full max-w-[458px] flex-col items-center gap-4 rounded-2xl bg-surface p-8 drop-shadow-[0px_22px_10px_rgba(121,215,91,0.04)]"
        >
          <div className="flex w-full flex-col gap-12">
            <div className="flex max-w-[335px] flex-col gap-6">
              <h1 className="text-title text-primary">Welcome to Scootover</h1>
              <p className="text-body text-muted">
                Log in or {isCompany ? "Join" : "sign up"} with LinkedIn for a seamless start and unlock the full
                power of our platform!
              </p>
            </div>
            <TextInput
              icon="/icons/user.svg"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Enter email"
              aria-label="Email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-4 [&_input]:placeholder:text-body [&_input]:placeholder:text-muted"
            />
          </div>
          <Button type="submit">Sign In</Button>
          <p className="py-1 text-small text-tertiary">or</p>
          <Button type="button" variant="linkedin-outline" onClick={withLinkedIn}>
            Continue with LinkedIn
          </Button>
          <p className={`flex ${isCompany ? "gap-1 text-caption" : "gap-2 text-small"}`}>
            <span className="text-muted">Don&apos;t have an account?</span>
            <Link href="/register" className="text-accent hover:underline">
              Sign Up
            </Link>
          </p>
        </form>
      </div>

      {/* Hero panel */}
      <div
        aria-hidden
        className="absolute top-[-1px] left-[calc(50%+13px)] hidden h-[calc(100%+2px)] w-[769px] bg-hero-gradient lg:block"
      >
        <div className="absolute top-[174px] left-[97px] h-[620.937px] w-[938.486px]">
          {PREVIEWS.map(({ box, card }, i) => (
            <div key={i} className={`absolute flex items-center justify-center ${box}`}>
              <div className="flex-none rotate-[12.75deg] scale-y-94 skew-x-[-19.46deg]">
                <div className={`relative overflow-hidden shadow-brand-glow ${card}`}>
                  <Image
                    src="/images/login-dashboard.png"
                    alt=""
                    width={3024}
                    height={1964}
                    priority={i === 2}
                    className="absolute top-0 left-[-0.01%] h-[102.56%] w-[100.02%] max-w-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
