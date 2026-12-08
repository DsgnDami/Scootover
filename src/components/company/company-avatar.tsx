"use client";

import Image from "next/image";
import { useCompany } from "@/lib/company";

/** The company's logo, or the blue placeholder until one is uploaded. Fills its frame. */
export function CompanyAvatar() {
  const { logo } = useCompany().state.profile;
  return logo ? (
    <Image src={logo} alt="" fill unoptimized className="bg-surface object-contain" />
  ) : (
    <Image src="/company/avatar-placeholder.png" alt="" fill sizes="48px" className="object-cover" />
  );
}
