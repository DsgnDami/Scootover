import type { ReactNode } from "react";
import { Logo } from "./logo";

/**
 * Standard onboarding page: canvas background, logo at top-left of a
 * 1070px content column (matches the 1512px MacBook frames in Figma).
 */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="mx-auto w-full max-w-[1102px] px-4 pt-[66px]">
        <Logo />
      </header>
      <main className="mx-auto flex w-full max-w-[1102px] flex-1 flex-col px-4">{children}</main>
    </div>
  );
}
