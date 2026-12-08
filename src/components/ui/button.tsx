import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "primary-lg" | "primary-md" | "outline-md" | "soft-md" | "linkedin" | "linkedin-outline" | "primary-sm" | "outline-sm" | "soft-sm";

const variants: Record<Variant, string> = {
  primary:
    "h-12 w-full bg-brand-gradient px-5 py-3 text-body-medium text-white shadow-input disabled:opacity-30",
  /* 56px sign-up button with the full-width gradient (Figma "Component 5"). */
  "primary-lg":
    "h-14 w-full bg-linear-to-l from-brand-green to-brand-teal px-[58px] text-title text-white disabled:opacity-30",
  /* 48px buttons that hug their label, used across the company screens. */
  "primary-md":
    "h-12 shrink-0 bg-brand-gradient px-5 text-body-medium whitespace-nowrap text-white shadow-input disabled:opacity-50",
  "outline-md":
    "h-12 w-[106px] shrink-0 border border-border-accent px-3.5 text-button whitespace-nowrap text-success shadow-[0px_1px_1px_rgba(16,24,40,0.05)] hover:bg-mint-light",
  "soft-md": "h-12 shrink-0 bg-selected px-5 text-body-medium whitespace-nowrap text-success shadow-input",
  linkedin:
    "w-full bg-linkedin px-[58px] py-[14px] gap-4 text-title text-white shadow-lifted",
  "linkedin-outline":
    "w-full bg-surface border border-disabled px-[58px] py-[14px] gap-4 text-body-medium text-primary",
  /* Compact 36px buttons used in popovers, panels and the tour (Figma "Button" 1843:183xx). */
  "primary-sm": "h-9 bg-brand-gradient px-3.5 py-2 text-button text-white shadow-input disabled:opacity-50",
  "outline-sm":
    "h-9 border border-border-accent px-3.5 py-2 text-button text-success shadow-[0px_1px_1px_rgba(16,24,40,0.05)] hover:bg-mint-light",
  "soft-sm": "h-9 bg-selected px-3.5 py-2 text-button text-success shadow-input",
};

const base =
  "inline-flex items-center justify-center gap-2 overflow-clip transition-[filter,opacity] enabled:hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed";

const radius = (variant: Variant) => (variant === "primary-lg" ? "rounded-xl" : "rounded-lg");

function LinkedInIcon({ variant }: { variant: Variant }) {
  if (variant !== "linkedin" && variant !== "linkedin-outline") return null;
  const src = variant === "linkedin" ? "/icons/linkedin-white.svg" : "/icons/linkedin.svg";
  return <Image src={src} alt="" width={20} height={20} />;
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant };

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button className={`${base} ${radius(variant)} ${variants[variant]} ${className}`} {...props}>
      <LinkedInIcon variant={variant} />
      {children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant };

export function ButtonLink({ variant = "primary", className = "", children, ...props }: ButtonLinkProps) {
  return (
    <Link className={`${base} ${radius(variant)} hover:brightness-105 ${variants[variant]} ${className}`} {...props}>
      <LinkedInIcon variant={variant} />
      {children}
    </Link>
  );
}
