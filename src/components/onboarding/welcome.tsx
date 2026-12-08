import { ButtonLink } from "@/components/ui/button";
import { PageShell } from "@/components/ui/page-shell";

/** "Welcome to Scootover" screen, shown to new visitors and again before the company dashboard. */
export function Welcome({ href }: { href: string }) {
  return (
    <PageShell>
      <section className="mx-auto mt-[max(48px,calc(50vh-241px))] flex w-full max-w-[378px] flex-col items-center gap-14 pb-16">
        <div className="flex w-full max-w-[357px] flex-col gap-4">
          <h1 className="text-h1 text-heading">Welcome to Scootover</h1>
          <p className="text-body text-secondary">
            Where top recruiters and innovative companies connect to build exceptional teams.
          </p>
        </div>
        <ButtonLink href={href}>Get Started!</ButtonLink>
      </section>
    </PageShell>
  );
}
