"use client";

import { AppFrame, type AppSide } from "@/components/app/app-shell";
import { useNotifications } from "@/lib/notifications";
import { isPaymentDue, useCompany } from "@/lib/company";
import { CompanyAvatar } from "./company-avatar";

/** Figma frames 321–325 and 464–467: company navigation, titles and the five-step tour. */
const COMPANY: AppSide = {
  home: "/company/dashboard",
  nav: [
    { key: "dashboard", label: "Dashboard", href: "/company/dashboard", icon: "dashboard", tone: "white", built: true },
    { key: "jobs", label: "My Jobs", href: "/company/jobs", icon: "rocket", tone: "dark", built: true },
    { key: "candidates", label: "Candidates", href: "/company/candidates", icon: "user-star", tone: "dark", built: true },
    { key: "interviews", label: "Interviews", href: "/company/interviews", icon: "interviews", tone: "dark", built: true },
    { key: "contracts", label: "Contracts", href: "/company/contracts", icon: "seal-check", tone: "colour", built: true },
    { key: "marketplace", label: "Marketplace", href: "/company/marketplace", icon: "store", tone: "dark", built: true },
    { key: "analytics", label: "Analytics", href: "/company/analytics", icon: "analytics", tone: "dark" },
  ],
  titles: [
    ["/company/dashboard", "Dashboard"],
    ["/company/jobs", "My Jobs"],
    ["/company/candidates", "Candidates"],
    ["/company/interviews", "Interviews"],
    ["/company/contracts", "Contracts"],
    ["/company/marketplace", "Marketplace"],
    ["/company/profile", "Profile"],
  ],
  tour: {
    steps: [
      {
        nav: "jobs",
        title: "Every role you're hiring for",
        body: "Post new roles and manage the open ones. Give me the basics and I'll draft the post and a salary range.",
        top: 145,
        left: 246,
      },
      {
        nav: "candidates",
        title: "Active Candidates",
        body: "The candidates recruiters have put forward for your roles.",
        wide: true,
        top: 195,
        left: 237,
        width: 425,
      },
      {
        nav: "interviews",
        title: "Interviews",
        body: "Schedule, run and record interviews across your roles.",
        wide: true,
        top: 231,
        left: 246,
      },
      {
        nav: "contracts",
        title: "Contracts",
        body: "Where offers become employment contracts and a hire closes out — through to releasing the recruiter's fee.",
        wide: true,
        top: 288,
        left: 246,
      },
      {
        nav: "analytics",
        title: "Analytics",
        body: "Time-to-hire, spend and roles filled over time.",
        wide: true,
        top: 340,
        left: 246,
      },
    ],
    intro: () =>
      "I’m Scooty, your personal guide. Let me show you around, and we’ll have you posting jobs and finding top recruiters in no time!",
    introTop: 296,
    finishLabel: "Finish",
  },
  prompts: ["Draft a job post", "What should I pay?", "How do bids work?"],
};

/** Company app frame. */
export function CompanyShell({ children }: { children: React.ReactNode }) {
  const { state, ready, bids, shortName, startTour, nextTourStep, endTour } = useCompany();

  const notifications = useNotifications("company");
  const needsAction = bids.some(
    (b) =>
      (b.status === "pending" || isPaymentDue(b) || (b.candidates.length > 0 && !b.candidatesSeen)) && state.posts.some((p) => p.id === b.postId),
  );

  return (
    <AppFrame
      side={COMPANY}
      account={{
        name: shortName || "Your company",
        fullName: state.profile.name || "Your company",
        avatar: <CompanyAvatar />,
        links: [
          { label: "My profile", icon: "/icons/app/user-circle.svg", href: "/company/profile" },
          { label: "My wallet", icon: "/icons/app/wallet.svg" },
          { label: "Subscription", icon: "/icons/app/credit-card.svg" },
        ],
      }}
      unread={needsAction}
      notifications={{ items: notifications, ready, storageKey: `company:${state.profile.email.toLowerCase()}` }}
      tour={{ ready, status: state.tour, step: state.tourStep, start: startTour, next: nextTourStep, end: endTour }}
    >
      {children}
    </AppFrame>
  );
}
