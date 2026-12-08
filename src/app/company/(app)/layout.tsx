import { Suspense } from "react";
import { CompanyShell } from "@/components/company/company-shell";

/** Signed-in company area. Suspense for the same reason as the recruiter layout. */
export default function CompanyLayout({ children }: LayoutProps<"/company">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-page" />}>
      <CompanyShell>{children}</CompanyShell>
    </Suspense>
  );
}
