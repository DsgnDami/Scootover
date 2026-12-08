"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { resetSharedData } from "@/lib/shared-store";

/** Team tool: wipes every company, recruiter, post and bid so a fresh run can start. */
export default function ResetPage() {
  const [state, setState] = useState<"idle" | "working" | "done" | "failed">("idle");

  const reset = async () => {
    setState("working");
    try {
      await resetSharedData();
      sessionStorage.clear();
      setState("done");
    } catch {
      setState("failed");
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-page p-4">
      <div className="flex w-full max-w-[440px] flex-col gap-6 rounded-[20px] bg-surface p-8 shadow-pop">
        <h1 className="text-title text-primary">Start the prototype over</h1>
        {state === "done" ? (
          <>
            <p className="text-body text-tertiary">All prototype data has been cleared for everyone.</p>
            <Link href="/" className="text-success underline">
              Back to the start
            </Link>
          </>
        ) : (
          <>
            <p className="text-body text-tertiary">
              This deletes every company, recruiter, job post, bid, contract and hire for <strong>everyone</strong> using
              this prototype. It can&rsquo;t be undone.
            </p>
            {state === "failed" && <p className="text-small text-[#b42318]">Couldn&rsquo;t reset. Try again.</p>}
            <div className="flex gap-3">
              <Button variant="primary-sm" disabled={state === "working"} onClick={reset}>
                {state === "working" ? "Clearing…" : "Clear all data"}
              </Button>
              <Link href="/" className="flex h-9 items-center px-3 text-button text-tertiary hover:text-primary">
                Cancel
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
