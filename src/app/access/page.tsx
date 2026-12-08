"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { safeNext } from "@/lib/access";

function AccessForm() {
  const params = useSearchParams();
  const wrong = params.get("error") === "1";

  return (
    <form method="post" action="/api/access" className="flex w-full max-w-[400px] flex-col gap-6 rounded-[20px] bg-surface p-8 shadow-pop">
      <Logo />
      <div className="flex flex-col gap-2">
        <h1 className="text-title text-primary">Team preview</h1>
        <p className="text-body text-tertiary">This ScootOver prototype is for the team. Enter the password you were given.</p>
      </div>
      <input type="hidden" name="next" value={safeNext(params.get("next"))} />
      <div className="flex flex-col gap-2">
        <label htmlFor="access-password" className="text-small text-label">
          Password
        </label>
        <input
          id="access-password"
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          aria-invalid={wrong || undefined}
          aria-describedby={wrong ? "access-error" : undefined}
          className="h-12 rounded-[10px] border border-border-input bg-surface px-4 text-body text-primary shadow-input outline-none focus:border-accent"
        />
        {wrong && (
          <p id="access-error" className="text-[13px] leading-5 text-[#b42318]">
            That password isn&rsquo;t right.
          </p>
        )}
      </div>
      <button type="submit" className="h-11 rounded-lg bg-brand-gradient text-button text-white hover:brightness-105">
        Enter
      </button>
    </form>
  );
}

export default function AccessPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-page p-4">
      <Suspense>
        <AccessForm />
      </Suspense>
    </main>
  );
}
