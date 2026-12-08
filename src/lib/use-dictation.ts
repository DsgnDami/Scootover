"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** The parts of the Web Speech API we use. TypeScript's DOM types don't include it. */
interface Recognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type RecognitionClass = new () => Recognition;

function recognitionClass(): RecognitionClass | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

/** Recording stops by itself after this long, so a forgotten microphone doesn't stay on. */
export const MAX_SECONDS = 60;

const ERRORS: Record<string, string> = {
  "not-allowed": "Microphone access is blocked. Allow it in your browser’s site settings, then try again.",
  "service-not-allowed": "This browser won’t turn speech into text here. Try typing instead.",
  "audio-capture": "No microphone was found.",
  network: "Speech-to-text needs an internet connection, and it couldn’t reach the service.",
  "no-speech": "I didn’t hear anything. Try again a little closer to the microphone.",
  "language-not-supported": "Speech-to-text isn’t available in your language yet.",
};

/**
 * Speech-to-text with the browser's built-in recognition. Chrome and Edge send the audio to
 * their own servers to transcribe it; Safari may do it on the device. Firefox doesn't support it.
 * TODO: switch to a server-side transcription service once Scooty has a backend.
 */
export function useDictation(onText: (text: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const recognition = useRef<Recognition | undefined>(undefined);
  const onTextRef = useRef(onText);

  useEffect(() => {
    onTextRef.current = onText;
  });

  useEffect(() => {
    // Only known after mounting: the server can't tell which browser will run the page.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection after mount
    setSupported(!!recognitionClass());
    return () => recognition.current?.abort();
  }, []);

  const stop = useCallback(() => recognition.current?.stop(), []);

  useEffect(() => {
    if (!listening) return;
    const started = Date.now();
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - started) / 1000);
      setSeconds(elapsed);
      if (elapsed >= MAX_SECONDS) stop();
    }, 250);
    return () => clearInterval(timer);
  }, [listening, stop]);

  /** Starts listening. Text spoken is passed to onText as it's recognised, added after `before`. */
  const start = useCallback((before: string) => {
    const Recognition = recognitionClass();
    if (!Recognition || recognition.current) return;
    const r = new Recognition();
    r.lang = navigator.language || "en-IE";
    r.continuous = true;
    r.interimResults = true;
    const prefix = before.trim() ? `${before.trimEnd()} ` : "";
    r.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
      onTextRef.current(prefix + text.trimStart());
    };
    r.onerror = (e) => {
      // "aborted" means we stopped it ourselves.
      if (e.error !== "aborted") setError(ERRORS[e.error] ?? "Speech-to-text stopped unexpectedly. Try again.");
    };
    r.onend = () => {
      recognition.current = undefined;
      setListening(false);
    };
    recognition.current = r;
    setError("");
    setSeconds(0);
    try {
      r.start();
      setListening(true);
    } catch {
      recognition.current = undefined;
      setError("Speech-to-text couldn’t start. Try again.");
    }
  }, []);

  return { supported, listening, seconds, error, start, stop, clearError: () => setError("") };
}
