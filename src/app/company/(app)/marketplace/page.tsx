"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ToolLogo } from "@/components/hiring/assessment-tools";
import { Button, ButtonLink } from "@/components/ui/button";
import { type AssessmentTool, scheduleHref, TOOL_CATEGORIES, TOOLS } from "@/lib/assessments";
import { useHiring } from "@/lib/use-hiring";

const ALL = "All tools";

function ToolCard({ tool, useHref }: { tool: AssessmentTool; useHref?: string }) {
  return (
    <li className="flex flex-col gap-5 rounded-2xl bg-surface p-6">
      <div className="flex items-start gap-4">
        <ToolLogo tool={tool} size={48} />
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-body-medium text-strong">{tool.name}</h2>
          <span className="w-fit rounded-[5px] bg-chip px-[7px] text-[12px] leading-5 text-tertiary">{tool.category}</span>
        </div>
      </div>
      <p className="flex-1 text-[14px] leading-[22px] text-ink">{tool.blurb}</p>
      <p className="text-caption text-tertiary">Good for: {tool.fields.join(", ")}</p>
      <div className="flex flex-wrap items-center gap-3">
        {useHref && (
          <ButtonLink href={useHref} variant="primary-sm">
            Use for this round
          </ButtonLink>
        )}
        <a
          href={tool.website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-[14px] leading-6 text-success hover:underline"
        >
          Visit website
          <Image src="/icons/app/arrow-up-right-green.svg" alt="" width={12} height={12} />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </li>
  );
}

/** Scootover Marketplace: tools a company can add to its hiring, starting with technical tests. */
export default function MarketplacePage() {
  const params = useSearchParams();
  const { findEntry } = useHiring();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);

  // Opened from booking an extra technical round: "Use" takes the choice back there.
  const [postId, candidateId] = (params.get("for") ?? "").split("/");
  const entry = postId && candidateId ? findEntry(postId, candidateId) : undefined;
  const back = entry && scheduleHref(entry.post.id, entry.c.candidate.id);

  const words = query.trim().toLowerCase();
  const shown = TOOLS.filter(
    (t) =>
      (category === ALL || t.category === category) &&
      [t.name, t.category, t.blurb, ...t.fields].some((text) => text.toLowerCase().includes(words)),
  );

  return (
    <div className="flex flex-col px-4 py-8 lg:px-[29px] lg:pt-8">
      {back && (
        <Link href={back} aria-label="Back to scheduling" className="mb-[30px] w-fit rounded hover:opacity-70">
          <Image src="/hiring/arrow-left-dark.svg" alt="" width={24} height={24} />
        </Link>
      )}
      <div className="flex flex-col lg:pl-[53px]">
        <h1 className="text-trim text-h2 text-primary">Marketplace</h1>
        <p className="mt-4 max-w-[640px] text-body text-tertiary">
          {entry
            ? `Pick a tool for ${entry.c.candidate.name}’s extra technical round for ${entry.post.title}.`
            : "Tools to run technical tests and skills assessments. Choose one when you book an extra technical round."}
        </p>

        <div className="mt-[38px] flex flex-wrap items-center gap-3">
          <label className="flex h-9 w-full items-center gap-2 rounded-lg bg-field px-3 focus-within:outline-2 focus-within:outline-accent sm:w-[313px]">
            <Image src="/icons/app/search.svg" alt="" width={16} height={16} />
            <input
              type="search"
              value={query}
              aria-label="Search tools"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, e.g. coding, aptitude..."
              className="min-w-0 flex-1 bg-transparent text-small text-primary outline-none placeholder:text-tertiary"
            />
          </label>
          <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
            {[ALL, ...TOOL_CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={`h-9 rounded-[41px] px-4 text-[14px] leading-6 ${
                  category === c ? "bg-selected text-success" : "bg-[#f2f3f2] text-ink hover:brightness-[0.97]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-6 grid w-full max-w-[1228px] gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((t) => (
            <ToolCard key={t.id} tool={t} useHref={entry && scheduleHref(entry.post.id, entry.c.candidate.id, t.id)} />
          ))}
        </ul>
        {shown.length === 0 && (
          <div className="mt-10 flex flex-col items-start gap-4">
            <p className="text-small text-tertiary">No tools match “{query}”.</p>
            <Button type="button" variant="outline-sm" className="w-auto" onClick={() => setQuery("")}>
              Clear search
            </Button>
          </div>
        )}
        <p className="mt-10 max-w-[640px] text-caption text-tertiary">
          Choosing a tool records it on the interview so the recruiter and your team know how the round runs. Connecting
          your account with the tool comes later.
        </p>
      </div>
    </div>
  );
}
