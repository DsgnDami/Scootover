import Image from "next/image";
import { Divider } from "@/components/ui/fields";
import { mintField } from "./account-tabs";

/** Trims card titles and labels to cap height, as the company profile frames do. */
export const compactCard = "[&_h2]:text-trim [&_h2]:block [&_label]:text-trim [&_label]:block [&_.card-label]:text-trim [&_.card-label]:block";

/** White card used on the recruiter and company profile pages. */
export function ProfileCard({
  title,
  children,
  className = "",
}: {
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex w-full flex-col gap-6 rounded-[20px] bg-surface p-6 drop-shadow-[0px_22px_10px_rgba(121,215,91,0.04)] sm:p-10 lg:w-[507px] ${className}`}
    >
      <h2 className="flex items-center gap-3 text-title text-strong">{title}</h2>
      <Divider />
      {children}
    </section>
  );
}

/** Read-only email and password (Figma "Frame 911"). */
export function EmailPasswordCard({
  emailLabel = "Email",
  email,
  className,
}: {
  emailLabel?: string;
  email: string;
  className?: string;
}) {
  return (
    <ProfileCard title="Email & password" className={className}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <label htmlFor="profile-email" className="text-small text-label">
            {emailLabel}
          </label>
          <input id="profile-email" readOnly value={email} placeholder="—" className={mintField} />
        </div>
        <div className="flex flex-col gap-3">
          <span className="card-label text-small text-label">Password</span>
          <div className="flex gap-2">
            <span className={`${mintField} flex items-center gap-3`}>
              <Image src="/icons/app/lock.svg" alt="" width={20} height={20} />
              Password has been set
            </span>
            <button
              type="button"
              title="Changing your password is coming soon"
              aria-label="Change password"
              className="relative size-12 shrink-0 rounded-[10px] bg-selected"
            >
              <Image src="/icons/app/edit.svg" alt="" width={24} height={24} className="absolute top-3 left-3" />
            </button>
          </div>
          <p className="card-label max-w-[376px] text-[12px] leading-[18px] text-tertiary">
            You currently use LinkedIn Sign-in to login. We will only ask for your scootover password if we need to
            verify your identity.
          </p>
        </div>
      </div>
    </ProfileCard>
  );
}
