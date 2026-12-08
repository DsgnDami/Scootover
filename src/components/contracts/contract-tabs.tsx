import Image from "next/image";

export type ContractTab = "overview" | "track";

/** Figma "Frame 468" — Contract overview / Track candidates switch. */
export function ContractTabs({ tab, onChange }: { tab: ContractTab; onChange: (t: ContractTab) => void }) {
  const item = (t: ContractTab, label: string, side: "l" | "r", icon?: boolean) => {
    const active = tab === t;
    return (
      <button
        type="button"
        role="tab"
        aria-selected={active}
        onClick={() => onChange(t)}
        className={`flex w-1/2 items-center justify-center gap-2 px-2.5 text-[14px] sm:w-[184px] ${
          side === "l" ? "rounded-l-lg" : "rounded-r-lg"
        } ${
          active
            ? "h-11 bg-surface leading-5 font-medium text-primary shadow-[0px_0px_20px_0px_rgba(0,0,0,0.06)]"
            : "h-[54px] bg-[#f2f2f2] leading-6 text-tertiary hover:text-primary"
        }`}
      >
        {label}
        {icon && (
          <Image
            src={active ? "/icons/app/user-multiple-green.svg" : "/icons/app/user-multiple.svg"}
            alt=""
            width={16}
            height={16}
          />
        )}
      </button>
    );
  };

  return (
    <div role="tablist" aria-label="Contract sections" className="flex w-full items-center sm:w-fit">
      {item("overview", "Contract overview", "l")}
      {item("track", "Track candidates", "r", true)}
    </div>
  );
}
