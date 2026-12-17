"use client";

import { useEffect, useState } from "react";
import { useCompany } from "@/lib/company";
import { firstName, type HiringCandidate, newPortalToken } from "@/lib/hiring";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/**
 * The candidate's secure portal: one private link where they accept or move interviews,
 * send documents, accept the offer and return the signed contract. Messages go both ways.
 */
export function PortalCard({ postId, c }: { postId: string; c: HiringCandidate }) {
  const { updateCandidate } = useCompany();
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState("");
  const token = c.portalToken;
  const first = firstName(c.candidate.name);

  // Candidates submitted before portals existed get a link the first time it's needed.
  useEffect(() => {
    if (!token) updateCandidate(postId, c.candidate.id, (x) => (x.portalToken ? x : { ...x, portalToken: newPortalToken() }));
  }, [token, postId, c.candidate.id, updateCandidate]);

  if (!token) return null;
  const href = `/portal/${token}`;
  const messages = c.messages ?? [];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    updateCandidate(postId, c.candidate.id, (x) => ({
      ...x,
      messages: [...(x.messages ?? []), { from: "company", text: text.slice(0, 1000), at: new Date().toISOString() }],
    }));
    setDraft("");
  };

  return (
    <section className="flex w-full max-w-[946px] flex-col gap-5 rounded-2xl border border-dashed border-border-dashed bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex max-w-[560px] flex-col gap-1.5">
          <h2 className="text-body-medium text-strong">{first}’s secure portal</h2>
          <p className="text-[14px] leading-6 text-tertiary">
            {first} uses this private link to accept or move interviews, send documents, accept your offer and return the
            signed contract. Only people with the link can open it.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copy}
            className="flex h-9 items-center rounded-lg border border-border-divider px-3.5 text-button text-primary hover:bg-canvas"
          >
            {copied ? "Link copied" : "Copy link"}
          </button>
          <a
            href={href}
            target="_blank"
            rel="noopener"
            className="flex h-9 items-center rounded-lg bg-selected px-3.5 text-button text-success hover:brightness-[0.97]"
          >
            Open portal ↗
          </a>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-[14px] leading-6 font-medium text-strong">Messages</h3>
        {messages.length === 0 ? (
          <p className="text-[14px] leading-6 text-disabled">No messages yet.</p>
        ) : (
          <ul className="flex max-h-[220px] flex-col gap-2 overflow-y-auto">
            {messages.map((m) => (
              <li
                key={m.at + m.from}
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-[14px] leading-6 ${
                  m.from === "company" ? "ml-auto bg-mint-light text-success" : "bg-canvas text-primary"
                }`}
              >
                <span className="block text-[12px] leading-[18px] text-tertiary">
                  {m.from === "company" ? "You" : first} · {when(m.at)}
                </span>
                {m.text}
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={send} className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={1000}
            placeholder={`Message ${first}`}
            aria-label={`Message ${first}`}
            className="h-10 min-w-0 flex-1 rounded-lg border border-border-control px-3.5 text-small text-primary outline-none focus:border-accent"
          />
          <button type="submit" className="h-10 rounded-lg bg-brand-gradient px-4 text-button text-white hover:brightness-105">
            Send
          </button>
        </form>
      </div>
    </section>
  );
}
