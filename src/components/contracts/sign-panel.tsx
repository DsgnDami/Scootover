import Image from "next/image";

/** Figma "Frame 234" — panel beside the agreement: a signature button, or what happens next. */
export function SignPanel({
  title = "Sign & Submit Contract",
  compact,
  onSign,
  children,
}: {
  title?: string;
  /** Trim the title to cap height, as the company frames do. */
  compact?: boolean;
  /** Shows the signature button. */
  onSign?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <aside className="flex w-full flex-col gap-10 rounded-2xl border border-dashed border-border-dashed bg-surface p-[31px] shadow-faint lg:sticky lg:top-6 lg:w-[322px]">
      <h2 className={`text-title text-primary ${compact ? "text-trim" : ""}`}>{title}</h2>
      {onSign && (
        <button
          type="button"
          onClick={onSign}
          className="flex h-[60px] items-center justify-center gap-3 rounded-xl bg-selected px-7 py-4 text-[18px] leading-5 font-medium tracking-[-0.1px] whitespace-nowrap text-success shadow-input hover:brightness-[0.97]"
        >
          <Image src="/icons/app/signature.svg" alt="" width={24} height={24} />
          Click to add signature
        </button>
      )}
      {children}
    </aside>
  );
}
