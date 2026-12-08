"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AccountTabs, mintField } from "@/components/account/account-tabs";
import { describeLocation, LocationKycDialog, LockedLocation } from "@/components/account/location-kyc";
import { EmailPasswordCard, ProfileCard } from "@/components/account/profile-cards";
import { DemoButton } from "@/components/hiring/bits";
import { PRESET_AVATARS, PresetAvatar } from "@/components/onboarding/avatars";
import { COUNTRIES, Flag } from "@/components/onboarding/countries";
import { Button } from "@/components/ui/button";
import { Divider } from "@/components/ui/fields";
import { shortDate } from "@/lib/contracts";
import { SHOW_DEMO_CONTROLS } from "@/lib/demo";
import { type AvatarChoice, useOnboarding } from "@/lib/onboarding";

const BIO_MAX = 5000;

function Tile({
  label,
  selected,
  onSelect,
  wide,
  children,
}: {
  label: string;
  selected: boolean;
  onSelect: () => void;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      onClick={onSelect}
      className={`relative h-[83px] shrink-0 overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        wide ? "w-[86px]" : "w-[85px]"
      }`}
    >
      {children}
      {selected && (
        <>
          <span className="absolute inset-0 bg-black/20" />
          <span className="absolute inset-[41.89%_42.74%_41.24%_40.98%]">
            <Image src="/icons/app/check-circle-avatar.svg" alt="" fill />
          </span>
        </>
      )}
    </button>
  );
}

const same = (a: AvatarChoice | undefined, b: AvatarChoice) =>
  !!a && a.kind === b.kind && (a.kind !== "preset" || (b.kind === "preset" && a.id === b.id));

/** Figma frame 359 — My Profile. Edits save as you go (sessionStorage until a backend exists). */
export default function ProfilePage() {
  const { state, update } = useOnboarding();
  const fileInput = useRef<HTMLInputElement>(null);
  const avatar: AvatarChoice = state.avatar ?? { kind: "preset", id: "5" };
  // Before a location is first saved it's a draft here; after that it changes only through KYC.
  const [location, setDraft] = useState({ countryCode: "IE", city: "", county: "" });
  const setLocation = (patch: Partial<typeof location>) => setDraft((l) => ({ ...l, ...patch }));
  const [kycOpen, setKycOpen] = useState(false);

  /** Demo stand-in for the KYC provider approving the request. */
  const approveKyc = () => {
    const request = state.locationChange;
    if (!request) return;
    update({ location: request.location, locationChange: undefined, locationVerifiedAt: new Date().toISOString() });
  };

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update({ avatar: { kind: "upload", dataUrl: String(reader.result) } });
    reader.readAsDataURL(file);
  };

  // Figma lists preset 5 first on this screen.
  const presets = [...PRESET_AVATARS.filter((p) => p.id === "5"), ...PRESET_AVATARS.filter((p) => p.id !== "5")];

  return (
    <div className="flex flex-col gap-12 px-4 py-8 lg:px-[85px] lg:pt-[57px]">
      <AccountTabs />

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
        <ProfileCard title="Change avatar / Upload picture">
          <div className="flex max-w-[378px] flex-wrap gap-3">
            {/* Figma shows presets only; the LinkedIn photo stays available while it's the chosen avatar. */}
            {state.linkedIn && avatar.kind === "linkedin" && (
              <Tile label="Use your LinkedIn photo" selected={avatar.kind === "linkedin"} onSelect={() => update({ avatar: { kind: "linkedin" } })}>
                <Image src={state.linkedIn.photoUrl} alt="" fill className="object-cover" />
              </Tile>
            )}
            {presets.map((p) => (
              <Tile
                key={p.id}
                label={`Avatar ${p.id}`}
                wide={p.id === "5"}
                selected={same(avatar, { kind: "preset", id: p.id })}
                onSelect={() => update({ avatar: { kind: "preset", id: p.id } })}
              >
                <PresetAvatar id={p.id} />
              </Tile>
            ))}
            {avatar.kind === "upload" && (
              <Tile label="Your uploaded photo" wide selected onSelect={() => undefined}>
                <Image src={avatar.dataUrl} alt="" fill unoptimized className="object-cover" />
              </Tile>
            )}
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex h-[83px] w-[86px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#d2e0cf] bg-[#f4faf3] px-[13px] py-2.5 hover:brightness-[0.98]"
            >
              <Image src="/icons/upload.svg" alt="" width={16} height={16.6154} />
              <span className="flex flex-col items-center gap-1 text-center">
                <span className="text-[14px] leading-6 text-value">Upload</span>
                <span className="text-[10px] leading-5 text-upload-hint">.png, .jpg</span>
              </span>
            </button>
            <input ref={fileInput} type="file" accept="image/png,image/jpeg" className="hidden" onChange={onUpload} />
          </div>

          <Divider />

          <div className="flex max-w-[378px] flex-col gap-10 pt-6">
            <div className="flex flex-col gap-3">
              <label htmlFor="profile-name" className="text-body text-value">
                Give yourself a name
              </label>
              <input
                id="profile-name"
                value={state.displayName ?? ""}
                placeholder="Super hero recruiter"
                onChange={(e) => update({ displayName: e.target.value })}
                className="h-12 rounded-[10px] border border-border-input bg-surface px-4 text-body text-primary shadow-input outline-none placeholder:text-placeholder focus:border-accent"
              />
            </div>
            <div className="flex flex-col gap-3">
              <label htmlFor="profile-bio" className="text-body text-value">
                Tell us about you
              </label>
              <textarea
                id="profile-bio"
                maxLength={BIO_MAX}
                value={state.bio ?? ""}
                placeholder="Help companies get to know you"
                onChange={(e) => update({ bio: e.target.value })}
                className="h-[173px] resize-none rounded-2xl border border-border-input bg-surface px-5 py-4 text-body text-primary shadow-input outline-none placeholder:text-placeholder focus:border-accent"
              />
              <p className="text-[12px] leading-[18px] text-placeholder">max: 5000 characters</p>
            </div>
          </div>
        </ProfileCard>

        <div className="flex flex-col gap-8 lg:gap-0">
          <EmailPasswordCard email={state.linkedIn?.email ?? ""} className="lg:rounded-b-none" />

          <ProfileCard
            title={
              <>
                Location?
                <Image src="/images/globe.png" alt="" width={20} height={19.24} />
              </>
            }
            className="lg:rounded-t-none"
          >
            {state.location ? (
              <div className="flex flex-col gap-6">
                <LockedLocation location={state.location} />
                {state.locationChange ? (
                  <div role="status" className="flex flex-col gap-3 rounded-[10px] border border-border-accent bg-mint p-4">
                    <p className="text-body-medium text-primary">Verification in review</p>
                    <p className="text-[14px] leading-6 text-tertiary">
                      You asked to move to <span className="text-primary">{describeLocation(state.locationChange.location)}</span> on{" "}
                      {shortDate(state.locationChange.submittedAt)}. We&rsquo;ll switch your location once your documents are
                      approved, usually within one working day.
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button variant="outline-sm" onClick={() => update({ locationChange: undefined })}>
                        Cancel request
                      </Button>
                      {SHOW_DEMO_CONTROLS && <DemoButton onClick={approveKyc}>approve verification</DemoButton>}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <p className="card-label max-w-[376px] text-[12px] leading-[18px] text-tertiary">
                      {state.locationVerifiedAt ? `Verified ${shortDate(state.locationVerifiedAt)}. ` : ""}
                      Your location is locked. To change it, you&rsquo;ll need to verify your identity and new address (KYC).
                    </p>
                    <Button variant="outline-sm" className="w-fit" onClick={() => setKycOpen(true)}>
                      Change location
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <label htmlFor="profile-country" className="text-small text-label">
                    Country
                  </label>
                  <span className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-4 z-10 flex -translate-y-1/2">
                      <Flag code={location.countryCode} />
                    </span>
                    <select
                      id="profile-country"
                      value={location.countryCode}
                      onChange={(e) => setLocation({ countryCode: e.target.value })}
                      className={`${mintField} appearance-none pl-10`}
                    >
                      {COUNTRIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <Image
                      src="/icons/app/chevron-dark.svg"
                      alt=""
                      width={20}
                      height={20}
                      className="pointer-events-none absolute top-1/2 right-4 z-10 -translate-y-1/2"
                    />
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  <label htmlFor="profile-city" className="text-small text-label">
                    City
                  </label>
                  <input id="profile-city" value={location.city} onChange={(e) => setLocation({ city: e.target.value })} className={mintField} />
                </div>
                <div className="flex flex-col gap-3">
                  <label htmlFor="profile-county" className="text-small text-label">
                    County
                  </label>
                  <input id="profile-county" value={location.county} onChange={(e) => setLocation({ county: e.target.value })} className={mintField} />
                </div>
                <p className="card-label max-w-[376px] text-[12px] leading-[18px] text-tertiary">
                  Once saved, changing your location needs an identity and address check (KYC).
                </p>
                <Button
                  variant="primary-sm"
                  className="w-fit"
                  disabled={!location.city.trim()}
                  onClick={() => update({ location: { ...location, city: location.city.trim(), county: location.county.trim() } })}
                >
                  Save location
                </Button>
              </div>
            )}
          </ProfileCard>
        </div>
      </div>

      {kycOpen && state.location && (
        <LocationKycDialog
          current={state.location}
          onClose={() => setKycOpen(false)}
          onSubmit={(request) => {
            update({ locationChange: request });
            setKycOpen(false);
          }}
        />
      )}
    </div>
  );
}
