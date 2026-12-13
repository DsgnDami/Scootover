import Image from "next/image";
import Link from "next/link";
import type { AssessmentTool } from "@/lib/assessments";

/** Initials on the tool's colour, standing in for its logo. */
export function ToolLogo({ tool, size = 40 }: { tool: AssessmentTool; size?: number }) {
  const initials = tool.name
    .split(/[\s|]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <span
      aria-hidden
      className="flex shrink-0 items-center justify-center rounded-[10px] font-semibold text-white"
      style={{ width: size, height: size, background: tool.tint, fontSize: size * 0.38 }}
    >
      {initials}
    </span>
  );
}

const chosen = "border-accent bg-surface shadow-[0px_22px_20px_-12px_rgba(121,215,91,0.2)]";
const notChosen = "border-canvas bg-canvas hover:border-border-divider";

/** Suggested tools for an extra technical round, plus a way into the Marketplace. */
export function ToolPicker({
  tools,
  value,
  onChange,
  moreHref,
}: {
  tools: AssessmentTool[];
  value?: string;
  onChange: (id?: string) => void;
  moreHref: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-2.5 sm:grid-cols-2">
        {tools.map((t) => {
          const on = value === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? undefined : t.id)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left ${on ? chosen : notChosen}`}
            >
              <ToolLogo tool={t} />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-body-medium text-strong">{t.name}</span>
                  <Image src={`/hiring/radio-${on ? "on" : "off"}.svg`} alt="" width={18} height={18} />
                </span>
                <span className="text-caption text-muted">{t.category}</span>
                <span className="text-[14px] leading-[22px] text-tertiary">{t.blurb}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-caption text-tertiary">
          {value ? "Click it again to run the round without a tool." : "Optional. Skip it to run the round yourselves."}
        </p>
        <Link
          href={moreHref}
          className="flex h-9 items-center gap-2 rounded-[41px] bg-selected px-4 text-[14px] leading-6 text-success hover:brightness-[0.97]"
        >
          See more in Marketplace
          <Image src="/icons/app/arrow-right-green.svg" alt="" width={14} height={14} />
        </Link>
      </div>
    </div>
  );
}
