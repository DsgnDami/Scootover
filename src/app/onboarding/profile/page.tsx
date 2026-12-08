"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { PRESET_AVATARS, PresetAvatar } from "@/components/onboarding/avatars";
import { Button } from "@/components/ui/button";
import { Divider, StepBadge } from "@/components/ui/fields";
import { PageShell } from "@/components/ui/page-shell";
import { type AvatarChoice, useOnboarding } from "@/lib/onboarding";

const BIO_MAX = 5000;

function sameAvatar(a: AvatarChoice | undefined, b: AvatarChoice) {
  if (!a || a.kind !== b.kind) return false;
  return a.kind !== "preset" || (b.kind === "preset" && a.id === b.id);
}

/** Avatar tile wrapper: selection overlay + check, as in Figma "Component 13". */
function AvatarTile({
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
          <span className="absolute inset-0 bg-black/30" />
          <Image
            src="/icons/check-circle.svg"
            alt=""
            width={16}
            height={16}
            className="absolute top-[calc(50%+0.5px)] left-[calc(50%+0.5px)] -translate-x-1/2 -translate-y-1/2"
          />
        </>
      )}
    </button>
  );
}

/** Figma: "Profile 1 / 6 / 7" — Step 2/3, create profile. */
export default function ProfilePage() {
  const router = useRouter();
  const { state, update } = useOnboarding();
  const fileInput = useRef<HTMLInputElement>(null);
  const linkedIn = state.linkedIn;

  const [avatar, setAvatar] = useState<AvatarChoice>(
    state.avatar ?? (linkedIn ? { kind: "linkedin" } : { kind: "preset", id: "5" }),
  );
  const [uploaded, setUploaded] = useState<string | undefined>(
    state.avatar?.kind === "upload" ? state.avatar.dataUrl : undefined,
  );
  const [name, setName] = useState(state.displayName ?? "");
  const [bio, setBio] = useState(state.bio ?? "");

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setUploaded(dataUrl);
      setAvatar({ kind: "upload", dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    update({ avatar, displayName: name.trim(), bio: bio.trim() });
    router.push("/onboarding/complete");
  };

  return (
    <PageShell>
      <div className="mx-auto mt-[59px] w-full max-w-[553px] pb-16">
        <header className="flex items-start gap-4 sm:gap-6">
          <StepBadge step={2} total={3} />
          <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-[55px] gap-y-2 sm:flex-none sm:flex-nowrap">
            <h1 className="max-w-[272px] text-h1 text-heading sm:w-[272px]">
              Let’s create a great profile for you!
            </h1>
            <Link
              href="/onboarding/complete"
              className="flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-[14px] leading-5 font-medium text-success hover:bg-progress"
            >
              Skip for later
              <Image src="/icons/arrow-right.svg" alt="" width={16} height={16} className="rotate-180 -scale-y-100" />
            </Link>
          </div>
        </header>

        <form
          onSubmit={submit}
          className="mt-[59px] flex w-full max-w-[458px] flex-col gap-16 rounded-[20px] bg-surface p-6 shadow-brand-soft sm:ml-[63px] sm:p-10"
        >
          <div className="flex flex-col gap-6">
            <h2 className="text-title text-strong">Pick avatar</h2>

            <div className="flex flex-wrap gap-3">
              {linkedIn && (
                <AvatarTile
                  label="Use your LinkedIn photo"
                  selected={avatar.kind === "linkedin"}
                  onSelect={() => setAvatar({ kind: "linkedin" })}
                >
                  <Image src={linkedIn.photoUrl} alt="" fill className="object-cover" />
                  {/* LinkedIn "in" mark, cropped from the wordmark as in Figma */}
                  <span className="absolute top-[9.64%] left-[9.41%] z-10 h-[12px] w-[12px] overflow-clip">
                    <span className="absolute inset-[0_0_1.79%_-292.86%]">
                      <Image src="/icons/linkedin-badge.svg" alt="" fill />
                    </span>
                  </span>
                  <span className="absolute inset-x-0 bottom-[2.41%] z-10 text-center text-[10px] leading-5 text-white">
                    From LinkedIn
                  </span>
                </AvatarTile>
              )}

              {PRESET_AVATARS.map((p) => (
                <AvatarTile
                  key={p.id}
                  label={`Avatar ${p.id}`}
                  wide={p.id === "5"}
                  selected={sameAvatar(avatar, { kind: "preset", id: p.id })}
                  onSelect={() => setAvatar({ kind: "preset", id: p.id })}
                >
                  <PresetAvatar id={p.id} />
                </AvatarTile>
              ))}

              {uploaded ? (
                <AvatarTile
                  label="Your uploaded photo"
                  wide
                  selected={avatar.kind === "upload"}
                  onSelect={() => setAvatar({ kind: "upload", dataUrl: uploaded })}
                >
                  <Image src={uploaded} alt="" fill unoptimized className="object-cover" />
                </AvatarTile>
              ) : null}

              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex h-[83px] w-[86px] shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-accent bg-selected p-2 hover:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Image src="/icons/upload.svg" alt="" width={16} height={16.6154} />
                <span className="flex flex-col items-center gap-1 text-center [&>span]:[text-box-edge:cap_alphabetic] [&>span]:[text-box-trim:trim-both]">
                  <span className="text-[14px] leading-6 text-value">Upload</span>
                  <span className="text-[10px] leading-5 text-upload-hint">.png, .jpg</span>
                </span>
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={onUpload}
              />
            </div>

            <Divider />

            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <label htmlFor="displayName" className="text-body text-value">
                  Give yourself a name
                </label>
                <input
                  id="displayName"
                  placeholder="Super hero recruiter"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 rounded-[10px] border border-border-input bg-surface px-4 py-2 text-body text-primary shadow-input outline-none placeholder:text-placeholder focus:border-accent"
                />
              </div>
              <div className="flex flex-col gap-3">
                <label htmlFor="bio" className="text-body text-value">
                  Tell us about you
                </label>
                <textarea
                  id="bio"
                  placeholder="Help companies get to know  you"
                  maxLength={BIO_MAX}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="h-[173px] resize-none rounded-2xl border border-border-input bg-surface px-5 py-4 text-body text-primary shadow-input outline-none placeholder:text-placeholder focus:border-accent"
                />
                <p className="text-[12px] leading-[18px] text-placeholder">max: 5000 characters</p>
              </div>
            </div>
          </div>

          <Button type="submit" disabled={name.trim() === ""}>
            Continue
          </Button>
        </form>
      </div>
    </PageShell>
  );
}
