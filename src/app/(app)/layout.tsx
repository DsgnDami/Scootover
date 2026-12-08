import { Suspense } from "react";
import { AppShell } from "@/components/app/app-shell";

/**
 * Signed-in recruiter area: dashboard, jobs, contracts…
 * The shell reads the pathname, which suspends under dynamic routes like
 * /contracts/[jobId] (Next 16 Cache Components), hence the Suspense boundary.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-page" />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
