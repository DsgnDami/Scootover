import type { Metadata } from "next";
import { SyncStatus } from "@/components/prototype/sync-status";
import { CompanyProvider } from "@/lib/company";
import { OnboardingProvider } from "@/lib/onboarding";
import { WorkspaceProvider } from "@/lib/workspace";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScootOver",
  description:
    "The recruitment marketplace where companies post jobs and freelance recruiters bid to fill them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <OnboardingProvider>
          <CompanyProvider>
            <WorkspaceProvider>{children}</WorkspaceProvider>
          </CompanyProvider>
        </OnboardingProvider>
        <SyncStatus />
      </body>
    </html>
  );
}
