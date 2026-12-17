"use client";

import Link from "next/link";
import { useState } from "react";
import { ScootyAvatar } from "@/components/app/scooty-panel";
import { useNotifications } from "@/lib/notifications";
import { useWorkspace } from "@/lib/workspace";

/**
 * Scooty keeps the recruiter posted without getting in the way: a quiet card with the
 * latest news, never a pop-up. "Got it" clears an update; the rest stay one click away.
 */
export function ScootyUpdates({ jobId, limit = 3 }: { jobId?: string; limit?: number }) {
  const all = useNotifications("recruiter");
  const { state, ready, dismissUpdate } = useWorkspace();
  const [expanded, setExpanded] = useState(false);
  const [hidden, setHidden] = useState(false);

  const updates = all
    .filter((n) => (jobId ? n.id.startsWith(`${jobId}:`) : true))
    .filter((n) => !state.dismissedUpdates.includes(n.id))
    .slice(0, limit);
  if (!ready || hidden || updates.length === 0) return null;
  const [latest, ...more] = updates;
  const when = (iso: string) =>
    new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  const item = (n: (typeof updates)[number]) => (
    <li key={n.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
      <div className="flex min-w-0 max-w-[620px] flex-col">
        <p className="text-[14px] leading-6 font-medium text-primary">
          {jobId ? n.title : <Link href={n.href} className="hover:underline">{n.title}</Link>}
        </p>
        <p className="text-[13px] leading-5 text-tertiary">
          {n.body} <span className="text-disabled">· {when(n.at)}</span>
        </p>
      </div>
      <button type="button" onClick={() => dismissUpdate(n.id)} className="text-[13px] leading-6 text-success hover:underline">
        Got it
      </button>
    </li>
  );

  return (
    <section aria-label="Updates from Scooty" className="flex w-full max-w-[1048px] items-start gap-4 rounded-2xl bg-surface p-4 sm:p-5">
      <ScootyAvatar />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-caption text-tertiary">Scooty’s update{jobId ? " on this job" : ""}</p>
          <button type="button" onClick={() => setHidden(true)} className="text-[13px] text-disabled hover:text-primary">
            Hide for now
          </button>
        </div>
        <ul className="flex flex-col gap-3">
          {item(latest)}
          {expanded && more.map(item)}
        </ul>
        {more.length > 0 && (
          <button type="button" onClick={() => setExpanded((e) => !e)} className="w-fit text-[13px] text-success hover:underline">
            {expanded ? "Show less" : `${more.length} earlier update${more.length === 1 ? "" : "s"}`}
          </button>
        )}
      </div>
    </section>
  );
}
