"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AccountTabs, COMPANY_TABS } from "@/components/account/account-tabs";
import { compactCard, EmailPasswordCard, ProfileCard } from "@/components/account/profile-cards";
import { SelectBox } from "@/components/company/post-fields";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/fields";
import { INDUSTRIES, useCompany } from "@/lib/company";

const BIO_MAX = 5000;
const LOGO_PX = 256;

/** Scales an image down so it fits comfortably in sessionStorage. */
async function shrinkLogo(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, LOGO_PX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/png");
}

function LogoUpload() {
  const { state, updateProfile } = useCompany();
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const { logo } = state.profile;
  const pick = () => fileInput.current?.click();

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again
    if (!file) return;
    try {
      updateProfile({ logo: await shrinkLogo(file) });
      setError("");
    } catch {
      setError("We couldn’t read that image. Try a different PNG or JPG.");
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {logo ? (
        <div className="flex flex-col items-start gap-6">
          <span className="relative size-[86px] drop-shadow-[0px_22px_10px_rgba(121,215,91,0.2)]">
            <Image
              src={logo}
              alt="Company logo"
              fill
              unoptimized
              className="rounded-[15.636px] bg-surface object-contain"
            />
          </span>
          <Button variant="soft-sm" onClick={pick}>
            Change Logo
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          className="flex h-[83px] w-[86px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#d2e0cf] bg-[#f4faf3] hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Image src="/company/upload.svg" alt="" width={16} height={16.6154} />
          <span className="flex flex-col items-center gap-1">
            <span className="text-trim block text-small text-value">Upload</span>
            <span className="text-trim block text-[10px] leading-5 text-upload-hint">.png, .jpg</span>
          </span>
        </button>
      )}
      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg"
        aria-label="Company logo file"
        className="hidden"
        onChange={onFile}
      />
      {error && <p className="text-caption text-red-600">{error}</p>}
      <p className="text-trim max-w-[376px] text-caption text-tertiary">
        Adding your logo helps recruiters and candidates easily recognize your brand. It’s a small step that can make a
        big impact on attracting top talent!
      </p>
    </div>
  );
}

/** Figma frames 376 / 377 / 400 — company profile. Edits save as you go. */
export default function CompanyProfilePage() {
  const { state, ready, updateProfile } = useCompany();
  const { name, bio, email, website, industry, address = "" } = state.profile;

  if (!ready) return null;

  return (
    <div className="flex flex-col gap-12 px-4 py-8 lg:px-[85px] lg:pt-[85px]">
      <AccountTabs tabs={COMPANY_TABS} />

      <div className="flex flex-col gap-8 xl:flex-row xl:items-start xl:gap-12">
        <ProfileCard title="Upload your Logo" className={compactCard}>
          <LogoUpload />
          <div className="flex flex-col gap-10 pt-4">
            <div className="flex flex-col gap-3">
              <label htmlFor="company-name" className="text-trim block text-small text-value">
                Company Name
              </label>
              <input
                id="company-name"
                value={name}
                placeholder="e.g., Tesla Ireland"
                onChange={(e) => updateProfile({ name: e.target.value })}
                className="h-12 rounded-[10px] border border-border-input bg-surface px-4 text-body text-primary shadow-input outline-none placeholder:text-placeholder focus:border-accent"
              />
            </div>
            <div className="flex flex-col gap-3">
              <label htmlFor="company-bio" className="text-trim block text-small text-value">
                Short Bio
              </label>
              <textarea
                id="company-bio"
                maxLength={BIO_MAX}
                value={bio}
                onChange={(e) => updateProfile({ bio: e.target.value })}
                className="h-[173px] resize-none rounded-2xl border border-border-input bg-surface px-[19px] py-2 text-small text-primary shadow-input outline-none focus:border-accent"
              />
              <p className="text-trim text-caption text-placeholder">max: 5000 characters</p>
            </div>
          </div>
        </ProfileCard>

        <div className="flex flex-col gap-8 xl:gap-12">
          <EmailPasswordCard emailLabel="Contact Email" email={email} className={compactCard} />
          <ProfileCard title="Others" className={compactCard}>
            <div className="flex flex-col gap-3">
              <FieldLabel htmlFor="company-website">Website (optional)</FieldLabel>
              <span className="flex h-12 items-center gap-1 rounded-[10px] border border-border-control bg-surface px-[15px] shadow-control focus-within:border-accent">
                <Image src="/icons/app/globe.svg" alt="" width={12} height={12} />
                <input
                  id="company-website"
                  value={website}
                  placeholder="www.example.com"
                  onChange={(e) => updateProfile({ website: e.target.value })}
                  className="min-w-0 flex-1 bg-transparent px-1 text-small text-primary outline-none placeholder:text-placeholder"
                />
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <FieldLabel htmlFor="company-address">Office address (optional)</FieldLabel>
              <input
                id="company-address"
                value={address}
                maxLength={200}
                autoComplete="street-address"
                placeholder="Used for in-person interviews"
                onChange={(e) => updateProfile({ address: e.target.value })}
                className="h-12 rounded-[10px] border border-border-control bg-surface px-[15px] text-small text-primary shadow-control outline-none placeholder:text-placeholder focus:border-accent"
              />
            </div>
            <div className="flex flex-col gap-3">
              <FieldLabel htmlFor="company-industry">Industry</FieldLabel>
              <SelectBox
                id="company-industry"
                value={industry}
                options={INDUSTRIES}
                onChange={(v) => updateProfile({ industry: v })}
              />
            </div>
          </ProfileCard>
        </div>
      </div>
    </div>
  );
}
