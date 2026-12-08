"use client";

import Image from "next/image";
import { useDictation } from "@/lib/use-dictation";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * Microphone for Scooty's message boxes: speech fills the box, so it can be checked
 * before sending. Hidden in browsers without speech-to-text.
 */
export function useVoiceInput({ draft, setDraft }: { draft: string; setDraft: (text: string) => void }) {
  const dictation = useDictation(setDraft);
  const { supported, listening, seconds, error, start, stop, clearError } = dictation;

  const button = supported ? (
    <button
      type="button"
      onClick={() => (listening ? stop() : start(draft))}
      aria-pressed={listening}
      aria-label={listening ? "Stop recording" : "Speak to Scooty"}
      title={listening ? "Stop recording" : "Speak instead of typing"}
      className={`flex size-12 shrink-0 items-center justify-center rounded-lg border shadow-input focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        listening ? "border-red-200 bg-red-50 hover:bg-red-100" : "border-border-accent bg-surface hover:bg-mint-light"
      }`}
    >
      {listening ? (
        <span aria-hidden className="size-3 rounded-[3px] bg-red-600" />
      ) : (
        <Image src="/icons/app/microphone.svg" alt="" width={16} height={16} />
      )}
    </button>
  ) : null;

  const status =
    listening || error ? (
      <p role="status" aria-live="polite" className="flex items-center gap-2 px-1 text-caption">
        {listening ? (
          <>
            <span aria-hidden className="size-2 animate-pulse rounded-full bg-red-600 motion-reduce:animate-none" />
            <span className="text-primary">Listening… {clock(seconds)}</span>
            <span className="text-tertiary">Tap stop when you’re done.</span>
          </>
        ) : (
          <>
            <span className="text-red-600">{error}</span>
            <button type="button" onClick={clearError} className="shrink-0 text-success hover:underline">
              Dismiss
            </button>
          </>
        )}
      </p>
    ) : null;

  return { button, status, listening, stop };
}
