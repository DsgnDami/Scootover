import Image from "next/image";
import type { AvatarChoice, LinkedInProfile } from "@/lib/onboarding";

/**
 * Preset avatars are cut from one 2000×2000 sprite (as in Figma "Component 13").
 * Values are the sprite's size and offset relative to the tile, in %.
 */
export const PRESET_AVATARS = [
  { id: "3", w: 410.59, left: -1.18, top: 0 },
  { id: "2", w: 410.59, left: -104.71, top: 0 },
  { id: "4", w: 410.59, left: -205.88, top: 0 },
  { id: "8", w: 410.59, left: -207.06, top: -102.41 },
  { id: "6", w: 410.59, left: -1.18, top: -102.41 },
  { id: "7", w: 410.59, left: -104.71, top: -102.41 },
  { id: "5", w: 405.81, left: -305.81, top: 0 },
] as const;

export function PresetAvatar({ id }: { id: string }) {
  const p = PRESET_AVATARS.find((a) => a.id === id) ?? PRESET_AVATARS[6];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- sprite crop needs raw positioning
    <img
      src="/avatars/sprite.jpg"
      alt=""
      className="absolute max-w-none"
      style={{ width: `${p.w}%`, height: "420.48%", left: `${p.left}%`, top: `${p.top}%` }}
    />
  );
}

/** Renders whichever avatar the user chose, filling its (relative, clipped) parent. */
export function ChosenAvatar({
  avatar,
  linkedIn,
}: {
  avatar?: AvatarChoice;
  linkedIn?: LinkedInProfile;
}) {
  if (avatar?.kind === "upload") {
    return <Image src={avatar.dataUrl} alt="" fill unoptimized className="object-cover" />;
  }
  if (avatar?.kind === "linkedin" && linkedIn) {
    return <Image src={linkedIn.photoUrl} alt="" fill className="object-cover" />;
  }
  return <PresetAvatar id={avatar?.kind === "preset" ? avatar.id : "5"} />;
}
