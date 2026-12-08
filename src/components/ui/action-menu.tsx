"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { useDismiss } from "@/lib/use-dismiss";

export interface MenuItem {
  label: string;
  icon?: string;
  run: () => void;
}

/** Round ⋯ button with a dropdown (Figma "Dropdown / Select"). */
export function ActionMenu({ label, items, size = 24 }: { label: string; items: MenuItem[]; size?: 20 | 24 }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, useCallback(() => setOpen(false), []));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center justify-center rounded-full hover:opacity-70 ${size === 20 ? "size-5" : "size-6"}`}
      >
        <Image
          src={size === 20 ? "/hiring/more-20.svg" : "/icons/app/more-circle-lg.svg"}
          alt=""
          width={size}
          height={size}
          className="-rotate-90"
        />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-[35px] right-0 z-20 w-[180px] rounded-xl border border-border-soft bg-surface px-[5px] py-[3px] drop-shadow-[0px_3px_5px_rgba(0,0,0,0.04)]"
        >
          {items.map((it) => (
            <button
              key={it.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                it.run();
              }}
              className="my-0.5 flex min-h-8 w-full items-center justify-between gap-1 rounded-md px-2.5 py-1 text-left text-small text-label hover:bg-canvas"
            >
              {it.label}
              {it.icon && <Image src={it.icon} alt="" width={14} height={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
