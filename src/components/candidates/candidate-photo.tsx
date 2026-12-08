import Image from "next/image";
import type { Candidate } from "@/lib/candidates";

/** Candidate photo filling its (relative, clipped) parent; initials when there's no photo yet. */
export function CandidatePhoto({ c, sizes }: { c: Pick<Candidate, "name" | "photo">; sizes: string }) {
  if (c.photo) return <Image src={c.photo} alt="" fill sizes={sizes} className="object-cover" />;
  const initials = c.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-selected font-medium text-success [container-type:size]">
      <span className="text-[45cqh] leading-none">{initials}</span>
    </span>
  );
}
