import Image from "next/image";
import Link from "next/link";

/** Figma "Frame 436" — dark bar with a back link and the job title. */
export function PostHeader({ title, backHref }: { title: string; backHref: string }) {
  return (
    <div className="flex min-h-16 w-full max-w-[397px] items-center gap-6 rounded-[10px] border border-strong bg-ink p-[19px] shadow-job sm:gap-[52px]">
      <Link href={backHref} aria-label="Back" className="shrink-0 rounded hover:opacity-80">
        <Image src="/icons/app/arrow-left-white.svg" alt="" width={24} height={24} />
      </Link>
      <h1 className="text-trim min-w-0 text-title break-words text-white">{title}</h1>
    </div>
  );
}
