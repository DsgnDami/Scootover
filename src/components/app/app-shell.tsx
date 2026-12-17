"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { ChosenAvatar } from "@/components/onboarding/avatars";
import type { JobListing } from "@/lib/jobs";
import type { Notification } from "@/lib/notifications";
import { useNotifications } from "@/lib/notifications";
import { recruiterKey, useOnboarding } from "@/lib/onboarding";
import { type TourStatus, useWorkspace } from "@/lib/workspace";
import type { Account } from "./account-menu";
import { NotificationBell } from "./notification-bell";
import { RECRUITER_PROMPTS, ScootyPanel } from "./scooty-panel";
import { type NavItem, RECRUITER_NAV, Sidebar } from "./sidebar";
import { Topbar, useFirstName } from "./topbar";
import { RECRUITER_TOUR, ScootyIntro, type TourConfig, TourOverlay, TourStep } from "./tour";

interface AppShellContextValue {
  openScooty: () => void;
  /** Tells Scooty which job the recruiter is looking at. */
  setViewingJob: (job: JobListing | undefined) => void;
  /** Switches the sidebar to its icon-only rail (wide pipeline views). */
  setRailCollapsed: (collapsed: boolean) => void;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

export function useAppShell() {
  const ctx = useContext(AppShellContext);
  if (!ctx) throw new Error("useAppShell must be used inside <AppShell>");
  return ctx;
}

/** Everything that differs between the recruiter and company apps. */
export interface AppSide {
  /** Dashboard path; the first-run tour runs here. */
  home: string;
  nav: NavItem[];
  /** Page titles by path prefix. */
  titles: [prefix: string, title: string][];
  tour: TourConfig;
  /** Suggested questions in the Scooty panel. */
  prompts: string[];
}

export interface TourProgress {
  /** False until saved progress is known, so the intro doesn't flash. */
  ready: boolean;
  status: TourStatus;
  step: number;
  start: () => void;
  next: () => void;
  end: () => void;
}

/** How long the dashboard shows on its own before Scooty's intro appears. */
const INTRO_DELAY_MS = 3000;

/** App frame shared by both sides: sidebar, top bar, content panel, Scooty and the first-run tour. */
export function AppFrame({
  side,
  account,
  tour,
  unread,
  notifications,
  children,
}: {
  side: AppSide;
  account: Account;
  tour: TourProgress;
  unread?: boolean;
  /** Bell contents: what the other side has done. */
  notifications: { items: Notification[]; ready: boolean; storageKey: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scootyOpen, setScootyOpen] = useState(false);
  const [viewingJob, setViewingJob] = useState<JobListing>();
  const [collapsed, setRailCollapsed] = useState(false);

  const { steps, intro, introTop, finishLabel } = side.tour;
  const { ready, status, end } = tour;
  const onHome = pathname === side.home;
  const introWaiting = ready && onHome && status === "intro";
  // Give the dashboard a moment to be seen before Scooty pops up.
  const [introDue, setIntroDue] = useState(false);
  useEffect(() => {
    if (!introWaiting || introDue) return;
    const timer = window.setTimeout(() => setIntroDue(true), INTRO_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [introWaiting, introDue]);
  const showIntro = introWaiting && introDue;
  const touring = ready && onHome && status === "touring";
  const step = touring ? steps[tour.step] : undefined;

  useEffect(() => {
    if (!touring || step) return;
    end(); // ran past the last step
  }, [touring, step, end]);

  const next = () => (tour.step >= steps.length - 1 ? end() : tour.next());

  return (
    <AppShellContext.Provider value={{ openScooty: () => setScootyOpen(true), setViewingJob, setRailCollapsed }}>
      <div className="min-h-dvh bg-page">
        {/* Desktop sidebar */}
        {/* Lifted above the tour overlay while a nav item is highlighted; the sidebar dims itself. */}
        <div className={`fixed inset-y-0 left-0 hidden overflow-y-auto lg:block ${step?.nav ? "z-50" : ""}`}>
          <Sidebar
            nav={side.nav}
            home={side.home}
            highlight={step?.nav}
            collapsed={collapsed}
            onAskScooty={() => setScootyOpen(true)}
          />
        </div>

        {/* Mobile sidebar drawer */}
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-black/30"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 overflow-y-auto shadow-card">
              <Sidebar
                nav={side.nav}
                home={side.home}
                onNavigate={() => setMenuOpen(false)}
                onAskScooty={() => {
                  setMenuOpen(false);
                  setScootyOpen(true);
                }}
              />
            </div>
          </div>
        )}

        <div
          className={`flex min-h-dvh flex-col px-4 pt-[30px] pb-2.5 lg:pr-[22px] ${
            collapsed ? "lg:ml-[104px] lg:pl-[34px]" : "lg:ml-[216px] lg:pl-[31px]"
          }`}
        >
          <Topbar
            title={side.titles.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? "ScootOver"}
            unread={unread}
            bell={<NotificationBell {...notifications} />}
            account={account}
            onMenu={() => setMenuOpen(true)}
          />
          <main className="mt-3 flex-1 bg-canvas">{children}</main>
        </div>

        {scootyOpen && <ScootyPanel viewing={viewingJob} prompts={side.prompts} onClose={() => setScootyOpen(false)} />}

        {(showIntro || step) && <TourOverlay />}
        {showIntro && <ScootyIntro text={intro(account.name)} top={introTop} onTour={tour.start} onSkip={end} />}
        {step && <TourStep steps={steps} finishLabel={finishLabel} index={tour.step} onNext={next} onSkip={end} />}
      </div>
    </AppShellContext.Provider>
  );
}

const RECRUITER: AppSide = {
  home: "/dashboard",
  nav: RECRUITER_NAV,
  titles: [
    ["/dashboard", "Dashboard"],
    ["/jobs", "Explore Jobs"],
    ["/bids", "Bids"],
    ["/contracts", "Contracts"],
    ["/candidates", "Candidates"],
    ["/analytics", "Analytics"],
    ["/rewards", "Rewards"],
    ["/account/profile", "My Profile"],
    ["/account/wallet", "My Wallet"],
  ],
  tour: {
    ...RECRUITER_TOUR,
    // "You" on the chip reads as "there" in Scooty's greeting.
    intro: (name) => RECRUITER_TOUR.intro(name === "You" ? "there" : name),
  },
  prompts: RECRUITER_PROMPTS,
};

/** Recruiter app frame. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { state: user } = useOnboarding();
  const { state, ready, startTour, nextTourStep, endTour, unseenAcceptances } = useWorkspace();
  const firstName = useFirstName();
  const name = firstName === "there" ? "You" : firstName;
  const notifications = useNotifications("recruiter");

  return (
    <AppFrame
      side={RECRUITER}
      account={{
        name,
        fullName: user.linkedIn?.fullName ?? user.displayName ?? name,
        avatar: <ChosenAvatar avatar={user.avatar} linkedIn={user.linkedIn} />,
        links: [
          { label: "My profile", icon: "/icons/app/user-circle.svg", href: "/account/profile" },
          { label: "My wallet", icon: "/icons/app/wallet.svg", href: "/account/wallet" },
          { label: "Subscription", icon: "/icons/app/credit-card.svg" },
        ],
      }}
      tour={{ ready, status: state.tour, step: state.tourStep, start: startTour, next: nextTourStep, end: endTour }}
      unread={unseenAcceptances.length > 0}
      notifications={{ items: notifications, ready, storageKey: `recruiter:${recruiterKey(user)}` }}
    >
      {children}
    </AppFrame>
  );
}
