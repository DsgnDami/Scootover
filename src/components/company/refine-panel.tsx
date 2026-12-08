"use client";

import Image from "next/image";
import { useState } from "react";
import { useVoiceInput } from "@/components/app/voice-input";
import { type Tweak, TWEAKS } from "@/lib/job-posts";

/**
 * Figma frame 471 "Frame 844" — Refine with Scooty.
 * TODO: send free-text requests to the Scooty assistant API; only the three tweaks work today.
 */
export function RefinePanel({ onTweak }: { onTweak: (tweak: Tweak) => string }) {
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState("");
  const voice = useVoiceInput({ draft, setDraft });

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    voice.stop();
    if (!draft.trim()) return;
    setDraft("");
    setReply("I can’t act on typed requests yet. Tap a tweak above, or use the pencil to edit a section.");
  };

  return (
    <aside
      aria-label="Refine with Scooty"
      className="relative flex min-h-[296px] w-full max-w-[354px] flex-col gap-8 overflow-clip rounded-[20px] bg-panel p-6 shadow-[0px_9px_10px_0px_rgba(98,198,84,0.18)]"
    >
      <div className="relative z-10 flex items-center gap-4">
        <span className="relative flex shrink-0 rounded-[28px] border border-scooty-border bg-scooty py-0.5 pr-[19px]">
          <Image
            src="/scooty/scooty-head.png"
            alt=""
            width={35}
            height={35}
            className="size-[34.286px] max-w-none object-cover"
          />
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0px_0px_5px_0px_rgba(1,198,78,0.25)]" />
        </span>
        <div className="flex flex-col gap-2.5">
          <h2 className="text-trim text-body-medium text-primary">Refine with Scooty</h2>
          <p className="text-trim text-caption text-tertiary">Tap a tweak or ask for anything</p>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none absolute top-[265px] left-[130px] h-[162.715px] w-[173px]">
        <div className="absolute inset-[-49.2%_-38.32%_-48.15%_-46.28%]">
          <Image src="/company/refine-glow.svg" alt="" fill />
        </div>
      </div>

      <div className="relative flex flex-col gap-12">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {TWEAKS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setReply(onTweak(t))}
                className="flex h-9 items-center rounded-[53px] border border-disabled bg-surface px-[13px] text-button whitespace-nowrap text-primary hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {t}
              </button>
            ))}
          </div>
          <p role="status" className={reply ? "text-small text-tertiary" : "sr-only"}>
            {reply}
          </p>
        </div>
        <form onSubmit={send} className="flex flex-wrap gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={voice.listening ? "Listening…" : "Ask Scooty..."}
            readOnly={voice.listening}
            aria-label="Ask Scooty"
            className="h-12 min-w-0 flex-1 rounded-[10px] border border-border-control bg-surface px-[19px] text-small text-primary shadow-control outline-none placeholder:text-tertiary focus:border-accent"
          />
          {voice.button}
          <button
            type="submit"
            aria-label="Send"
            className="flex h-12 items-center rounded-lg bg-brand-gradient px-5 shadow-input hover:brightness-105"
          >
            <Image src="/icons/app/paper-plane-white.svg" alt="" width={16} height={16} />
          </button>
          {voice.status && <div className="w-full">{voice.status}</div>}
        </form>
      </div>
    </aside>
  );
}
