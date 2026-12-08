"use client";

import { useSyncStatus } from "@/lib/shared-store";

/** Tells the tester when changes aren't reaching the shared prototype database. */
export function SyncStatus() {
  const status = useSyncStatus();
  if (status.ok) return null;
  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-[60] max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-lg bg-ink px-4 py-2.5 text-[13px] leading-5 text-white shadow-pop"
    >
      {status.message}
    </div>
  );
}
