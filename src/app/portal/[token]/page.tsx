import type { Metadata } from "next";
import { Suspense } from "react";
import { CandidatePortal } from "./portal";

export const metadata: Metadata = {
  title: "Your application · ScootOver",
  // Private links: keep them out of search engines and away from other sites.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function Portal({ params }: { params: PageProps<"/portal/[token]">["params"] }) {
  const { token } = await params;
  return <CandidatePortal token={token} />;
}

/** A candidate's secure portal. The token in the link is the only key. */
export default function PortalPage({ params }: PageProps<"/portal/[token]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-page" />}>
      <Portal params={params} />
    </Suspense>
  );
}
