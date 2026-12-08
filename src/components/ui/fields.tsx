import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";

/** Field label, Figma "Label" (14px, label colour). */
export function FieldLabel({
  htmlFor,
  trim,
  children,
}: {
  htmlFor: string;
  /** Trim to cap height, as the company frames do. */
  trim?: boolean;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className={`block text-small text-label ${trim ? "text-trim" : ""}`}>
      {children}
    </label>
  );
}

/** Single-line control — Figma "Dropdown / Button" used as a text input. */
export function TextInput({
  icon,
  className = "",
  ...props
}: ComponentProps<"input"> & { icon?: string }) {
  return (
    <div
      className={`flex h-12 items-center gap-2 rounded-[10px] border border-border-control bg-surface px-3 shadow-control focus-within:border-accent ${className}`}
    >
      {icon && <Image src={icon} alt="" width={16} height={16} className="ml-1 shrink-0" />}
      <input
        className="min-w-0 flex-1 bg-transparent px-1 text-body text-value outline-none placeholder:text-small placeholder:text-placeholder"
        {...props}
      />
    </div>
  );
}

/** Dashed section divider. */
export function Divider({ className = "" }: { className?: string }) {
  return <div role="separator" className={`divider-dashed w-full ${className}`} />;
}

/** Step counter chip, e.g. "1/3". */
export function StepBadge({ step, total }: { step: number; total: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-lg bg-progress px-2 py-3 text-body-medium text-value"
      aria-label={`Step ${step} of ${total}`}
    >
      {step}/{total}
    </div>
  );
}
