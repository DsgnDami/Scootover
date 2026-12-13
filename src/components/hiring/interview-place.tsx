"use client";

import Image from "next/image";
import { useState } from "react";
import { input, invalid } from "@/components/company/post-fields";
import { useCompany } from "@/lib/company";

/**
 * Where an in-person interview happens: the company's office (saved on its profile)
 * or another address typed for this interview.
 */
export function useInterviewPlace(initial?: string) {
  const { state, updateProfile } = useCompany();
  const saved = state.profile.address?.trim() ?? "";
  const [useOffice, setUseOffice] = useState(!initial || initial === saved);
  const [office, setOffice] = useState(saved);
  const [other, setOther] = useState(initial && initial !== saved ? initial : "");
  const address = (useOffice ? office : other).trim();

  return {
    address,
    /** Keeps a newly typed office address on the profile for next time. */
    save: () => {
      if (useOffice && address && address !== saved) updateProfile({ address });
    },
    fields: { useOffice, setUseOffice, office, setOffice, other, setOther, saved },
  };
}

type Fields = ReturnType<typeof useInterviewPlace>["fields"];

function Choice({ on, onPick, title, children }: { on: boolean; onPick: () => void; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <label className="flex w-fit cursor-pointer items-center gap-3 rounded text-[14px] leading-6 text-strong focus-within:outline-2 focus-within:outline-accent">
        <input type="radio" name="interview-place" checked={on} onChange={onPick} className="sr-only" />
        <Image src={`/hiring/radio-${on ? "on" : "off"}.svg`} alt="" width={18} height={18} />
        {title}
      </label>
      {on && children && <div className="pl-[30px]">{children}</div>}
    </div>
  );
}

export function InterviewPlace({ fields: f, error }: { fields: Fields; error?: string }) {
  const field = `${input} h-12 text-body`;
  return (
    <fieldset className="flex max-w-[613px] flex-col gap-4">
      <legend className="mb-4 text-body text-value">Where is the interview?</legend>
      <Choice on={f.useOffice} onPick={() => f.setUseOffice(true)} title="Company office">
        {f.saved ? (
          <p className="text-[14px] leading-[22px] break-words text-ink">{f.saved}</p>
        ) : (
          <div className="flex flex-col gap-2">
            <input
              id="office-address"
              aria-label="Office address"
              value={f.office}
              maxLength={200}
              autoComplete="street-address"
              placeholder="e.g. 4 Grand Canal Square, Dublin 2, D02 X525"
              onChange={(e) => f.setOffice(e.target.value)}
              className={field}
              {...invalid("place", error)}
            />
            <p className="text-caption text-tertiary">Saved to your company profile for next time.</p>
          </div>
        )}
      </Choice>
      <Choice on={!f.useOffice} onPick={() => f.setUseOffice(false)} title="Another address">
        <input
          id="other-address"
          aria-label="Interview address"
          autoFocus
          value={f.other}
          maxLength={200}
          autoComplete="off"
          placeholder="Street, town and Eircode / postcode"
          onChange={(e) => f.setOther(e.target.value)}
          className={field}
          {...invalid("place", error)}
        />
      </Choice>
      {error && (
        <p id="place-error" className="text-caption text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}
