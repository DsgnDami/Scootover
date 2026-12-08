"use client";

import Image from "next/image";
import { useState } from "react";
import type { JobListing } from "@/lib/jobs";
import { useVoiceInput } from "./voice-input";

export const RECRUITER_PROMPTS = ["What should I bid?", "Anyone else fits?", "Where do my bids stand?"];

/** Scooty's robot head in its rounded tile. */
export function ScootyAvatar({ size = "md" }: { size?: "md" | "lg" }) {
  if (size === "lg") {
    return (
      <span className="flex shrink-0 rounded-xl bg-avatar-bg p-2">
        <Image src="/scooty/scooty-head.png" alt="" width={40} height={40} className="size-10 object-cover" />
      </span>
    );
  }
  return (
    <span className="relative flex shrink-0 rounded-[10.286px] border border-border-faint bg-avatar-bg p-[5.857px]">
      <Image src="/scooty/scooty-head.png" alt="" width={35} height={35} className="size-[34.286px] object-cover" />
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0px_0px_10px_0px_rgba(0,0,0,0.07)]" />
    </span>
  );
}

/**
 * Figma "Frame 844" (Explore Jobs + Ask Scooty) — assistant side panel.
 * TODO: wire the input to the Scooty assistant API; replies are not implemented yet.
 */
export function ScootyPanel({
  viewing,
  prompts,
  onClose,
}: {
  viewing?: JobListing;
  prompts: string[];
  onClose: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  const hint = viewing?.scootyHint;
  const voice = useVoiceInput({ draft, setDraft });

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    voice.stop();
    if (!draft.trim()) return;
    setSent((s) => [...s, draft.trim()]);
    setDraft("");
  };

  return (
    <aside
      aria-label="Scooty assistant"
      className="fixed inset-x-4 top-20 bottom-4 z-40 flex flex-col justify-between gap-8 overflow-clip rounded-[20px] bg-panel p-6 shadow-card sm:inset-x-auto sm:top-[173px] sm:right-[43px] sm:bottom-auto sm:h-[716px] sm:max-h-[calc(100dvh-190px)] sm:w-[407px]"
    >
      <div className="flex w-full items-start justify-between">
        <div className="flex items-center gap-4">
          <ScootyAvatar />
          <div className="flex flex-col gap-2.5 whitespace-nowrap">
            <p className="text-trim text-body-medium text-primary">Scooty</p>
            <p className="text-trim text-caption text-tertiary">
              {viewing ? `Viewing · ${viewing.title}, ${viewing.company.name}` : "Your assistant on Scootover"}
            </p>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close Scooty" className="size-3 shrink-0">
          <Image src="/icons/app/close-grey.svg" alt="" width={12} height={12} />
        </button>
      </div>

      {/* Soft green glow behind the conversation */}
      <div aria-hidden className="pointer-events-none absolute top-[265px] left-[130px] h-[162.715px] w-[173px]">
        <div className="absolute inset-[-49.2%_-38.32%_-48.15%_-46.28%]">
          <Image src="/scooty/glow.svg" alt="" fill />
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pt-[11px] pl-[7px]">
        {hint && (
          <div className="flex items-start gap-3">
            <Image src="/icons/app/lightbulb-ai.svg" alt="" width={16} height={16} className="mt-1 shrink-0" />
            <div className="flex flex-col gap-4 text-[14px]">
              <p className="leading-6 text-primary">
                {hint.highlight} {hint.text}
              </p>
              <p className="w-[257px] max-w-full leading-6 text-muted">{hint.caveat}</p>
            </div>
          </div>
        )}
        {sent.map((m, i) => (
          <p
            key={i}
            className="ml-auto max-w-[80%] rounded-2xl bg-surface px-4 py-2 text-[14px] leading-6 text-primary shadow-chat"
          >
            {m}
          </p>
        ))}
      </div>

      <div className="relative flex w-full flex-col gap-12">
        <div className="flex flex-wrap gap-2">
          {prompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setDraft(p)}
              className="flex h-9 items-center rounded-[53px] border border-disabled bg-surface px-3.5 py-2 text-button whitespace-nowrap text-primary hover:border-accent"
            >
              <span className="text-trim">{p}</span>
            </button>
          ))}
        </div>
        <form
          onSubmit={send}
          className="flex w-full flex-wrap gap-2.5 rounded-[20px] border border-[#f5f5f5] bg-surface p-4 shadow-chat"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={voice.listening ? "Listening…" : "Ask Scooty..."}
            readOnly={voice.listening}
            aria-label="Ask Scooty"
            className="h-12 min-w-0 flex-1 rounded-[10px] border border-border-control bg-surface px-4 text-[14px] leading-6 text-primary shadow-control outline-none placeholder:text-tertiary focus:border-accent"
          />
          {voice.button}
          <button
            type="submit"
            aria-label="Send"
            className="flex h-12 items-center justify-center rounded-lg bg-brand-gradient px-5 shadow-input hover:brightness-105"
          >
            <Image src="/icons/app/paper-plane-white.svg" alt="" width={16} height={16} />
          </button>
          {voice.status && <div className="w-full">{voice.status}</div>}
        </form>
      </div>
    </aside>
  );
}
