"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

export interface Country {
  code: string;
  name: string;
}

export const COUNTRIES: Country[] = [
  { code: "IE", name: "Ireland" },
  { code: "SG", name: "Singapore" },
  { code: "GB", name: "United Kingdom" },
  { code: "ZA", name: "South Africa" },
];

/**
 * 14×10.5 flag. Singapore and South Africa are exported from Figma as an
 * oversized flag clipped by a mask, so they're rendered the same way here.
 */
export function Flag({ code }: { code: string }) {
  const box = "relative h-[10.5px] w-[14px] shrink-0 overflow-clip rounded-[1.5px]";
  if (code === "IE" || code === "GB") {
    return (
      <span className={box}>
        <Image src={`/flags/${code.toLowerCase()}.svg`} alt="" fill />
      </span>
    );
  }
  const masked = {
    SG: { inset: "0 -9.38% 0 -3.13%", pos: "0.438px 0px", border: true },
    ZA: { inset: "0 -12.5% -0.02% -0.02%", pos: "0.002px 0px", border: false },
  }[code];
  if (!masked) return <span className={box} />;
  const id = code.toLowerCase();
  return (
    <span className={`${box} ${masked.border ? "border-[0.2px] border-border-divider" : ""}`}>
      <span
        className="absolute"
        style={{
          inset: masked.inset,
          maskImage: `url(/flags/${id}-mask.svg)`,
          maskPosition: masked.pos,
          maskSize: "14px 10.5px",
          maskRepeat: "no-repeat",
          maskMode: "alpha",
        }}
      >
        <Image src={`/flags/${id}.svg`} alt="" fill />
      </span>
    </span>
  );
}

/** Country dropdown — Figma "Dropdown / Button" + "Dropdown / Select". */
export function CountrySelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = COUNTRIES.find((c) => c.code === value) ?? COUNTRIES[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-full items-center justify-between rounded-[10px] border border-border-control bg-surface px-3 shadow-control outline-none focus-visible:border-accent"
      >
        <span className="flex items-center gap-1 px-1">
          <Flag code={selected.code} />
          <span className="px-1 text-body text-value">{selected.name}</span>
        </span>
        <Image src="/icons/chevron-down.svg" alt="" width={20} height={20} />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={id}
          className="absolute top-[29px] left-0 z-10 w-full rounded-xl border border-border-control bg-surface py-1 shadow-menu"
        >
          {COUNTRIES.map((c) => {
            const isSelected = c.code === selected.code;
            return (
              <li key={c.code} role="option" aria-selected={isSelected} className="px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => {
                    onChange(c.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-md px-2.5 py-[11px] text-left text-small text-label ${
                    isSelected ? "bg-selected" : "hover:bg-canvas"
                  }`}
                >
                  <Flag code={c.code} />
                  {c.name}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
