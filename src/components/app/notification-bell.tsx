"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { timeAgo } from "@/lib/job-posts";
import type { Notification } from "@/lib/notifications";
import { useDismiss } from "@/lib/use-dismiss";

/** How long a new notification stays on screen. */
const TOAST_MS = 6000;

const seenListeners = new Set<() => void>();
const subscribeSeen = (fn: () => void) => {
  seenListeners.add(fn);
  return () => seenListeners.delete(fn);
};
function readSeen(key: string) {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}
function writeSeen(key: string, at: string) {
  try {
    localStorage.setItem(key, at);
  } catch {
    /* storage unavailable */
  }
  seenListeners.forEach((fn) => fn());
}

/** Red unread marker (Figma frame B1). */
export const UnreadDot = () => (
  <span aria-hidden className="absolute -top-[1.5px] -right-[2px] size-2 rounded-full bg-[#ff3b30]" />
);

/**
 * The top bar's bell: what the other side has done, newest first. Anything newer than the
 * last time this account opened the list counts as unread, and news that arrives while the
 * page is open pops up in the corner.
 */
export function NotificationBell({
  items,
  ready,
  storageKey,
}: {
  items: Notification[];
  /** False until shared data has loaded, so old events don't pop up as new. */
  ready: boolean;
  /** Remembers when this account last opened the list. */
  storageKey: string;
}) {
  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState<Notification[]>([]);
  const known = useRef<Set<string> | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, useCallback(() => setOpen(false), []));

  const key = `scootover.notifications.seen.${storageKey}`;
  // When this account last opened the list; null while rendering on the server.
  const seenAt = useSyncExternalStore(subscribeSeen, () => readSeen(key), () => null);
  useEffect(() => {
    known.current = null; // a different account signed in
  }, [key]);

  // Announce events that arrive while the page is open.
  useEffect(() => {
    if (!ready) return;
    if (!known.current) {
      known.current = new Set(items.map((n) => n.id));
      return;
    }
    const fresh = items.filter((n) => !known.current!.has(n.id));
    if (!fresh.length) return;
    fresh.forEach((n) => known.current!.add(n.id));
    setToasts((t) => [...fresh.slice(0, 3), ...t].slice(0, 3));
  }, [items, ready]);

  useEffect(() => {
    if (!toasts.length) return;
    const timer = window.setTimeout(() => setToasts((t) => t.slice(0, -1)), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toasts]);

  const unread = seenAt === null ? 0 : items.filter((n) => n.at > seenAt).length;
  // While the list is open, dots mark what was unread when it opened.
  const [openedSeenAt, setOpenedSeenAt] = useState("");
  const showDot = (n: Notification) => n.at > openedSeenAt;

  const toggle = () => {
    if (!open) {
      const now = new Date().toISOString();
      setOpenedSeenAt(seenAt ?? now);
      writeSeen(key, now);
    }
    setOpen((o) => !o);
  };

  return (
    <>
      <div ref={ref} className="relative hidden sm:block">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={unread ? `Notifications (${unread} unread)` : "Notifications"}
          onClick={toggle}
          className="relative block size-10"
        >
          <Image src="/icons/app/bell-button.svg" alt="" width={40} height={40} />
          {unread > 0 && <UnreadDot />}
        </button>
        {open && (
          <div
            role="dialog"
            aria-label="Notifications"
            className="absolute top-[48px] right-0 z-40 flex max-h-[min(520px,calc(100dvh-120px))] w-[360px] flex-col rounded-xl border border-border-control bg-surface shadow-menu"
          >
            <p className="text-trim border-b border-border-control px-5 py-5 text-body-medium text-strong">Notifications</p>
            {items.length === 0 ? (
              <p className="px-5 py-8 text-center text-small text-muted">
                Nothing yet. Updates from the other side of each job show up here.
              </p>
            ) : (
              <ul className="overflow-y-auto py-2">
                {items.map((n) => (
                  <li key={n.id}>
                    <Link
                      href={n.href}
                      onClick={() => setOpen(false)}
                      className="flex gap-3 px-5 py-3 hover:bg-canvas"
                    >
                      <span
                        aria-hidden
                        className={`mt-1.5 size-2 shrink-0 rounded-full ${showDot(n) ? "bg-accent" : "bg-transparent"}`}
                      />
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="text-small font-medium text-strong">{n.title}</span>
                        <span className="text-small text-muted">{n.body}</span>
                        <span className="text-caption text-tertiary">{timeAgo(n.at)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {toasts.length > 0 && (
        <div aria-live="polite" className="fixed right-4 bottom-4 z-[60] flex w-[min(360px,calc(100vw-32px))] flex-col gap-2">
          {toasts.map((n) => (
            <div key={n.id} className="flex items-start gap-3 rounded-xl border border-border-control bg-surface p-4 shadow-menu">
              <Image src="/icons/app/bell-button.svg" alt="" width={32} height={32} className="shrink-0" />
              <Link
                href={n.href}
                onClick={() => setToasts((t) => t.filter((x) => x.id !== n.id))}
                className="flex min-w-0 flex-1 flex-col gap-1"
              >
                <span className="text-small font-medium text-strong">{n.title}</span>
                <span className="text-small text-muted">{n.body}</span>
              </Link>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setToasts((t) => t.filter((x) => x.id !== n.id))}
                className="shrink-0 px-1 text-body text-tertiary hover:text-primary"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
