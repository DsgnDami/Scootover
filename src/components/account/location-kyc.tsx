"use client";

import Image from "next/image";
import { useState } from "react";
import { COUNTRIES, CountrySelect, Flag } from "@/components/onboarding/countries";
import { Button } from "@/components/ui/button";
import { CloseX, Modal } from "@/components/ui/modal";
import type { LocationChangeRequest, RecruiterLocation } from "@/lib/onboarding";
import { mintField } from "./account-tabs";

const MAX_FILE_MB = 10;
const ACCEPT = "application/pdf,image/png,image/jpeg";

export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code;

export const describeLocation = (l: RecruiterLocation) =>
  [l.city, l.county, countryName(l.countryCode)].filter(Boolean).join(", ");

const sameLocation = (a: RecruiterLocation, b: RecruiterLocation) =>
  a.countryCode === b.countryCode &&
  a.city.trim().toLowerCase() === b.city.trim().toLowerCase() &&
  a.county.trim().toLowerCase() === b.county.trim().toLowerCase();

const input =
  "h-12 w-full rounded-[10px] border border-border-input bg-surface px-4 text-body text-primary shadow-input outline-none placeholder:text-placeholder focus:border-accent";

/** One document upload. Only the file name is kept until a backend stores the file. */
function DocumentField({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  onChange: (name: string) => void;
}) {
  const [error, setError] = useState("");

  return (
    <div className="flex flex-col gap-2">
      <span className="text-small text-label">{label}</span>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-dashed border-[#d2e0cf] bg-[#f4faf3] px-4 py-3 hover:brightness-[0.98] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
      >
        <Image src="/icons/upload.svg" alt="" width={16} height={16.6154} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[14px] leading-6 text-value">{value || "Choose a file"}</span>
          <span className="text-[12px] leading-[18px] text-upload-hint">{hint}</span>
        </span>
        {value && <span className="ml-auto shrink-0 text-caption text-success">Change</span>}
      </label>
      <input
        id={id}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          if (file.size > MAX_FILE_MB * 1024 * 1024) {
            setError(`That file is over ${MAX_FILE_MB} MB.`);
            return;
          }
          setError("");
          onChange(file.name);
        }}
      />
      {error && (
        <p role="alert" className="text-[12px] leading-[18px] text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  );
}

/** Identity and address check (KYC) a recruiter must pass before their location changes. */
export function LocationKycDialog({
  current,
  onClose,
  onSubmit,
}: {
  current: RecruiterLocation;
  onClose: () => void;
  onSubmit: (request: LocationChangeRequest) => void;
}) {
  const [location, setLocation] = useState<RecruiterLocation>(current);
  const [idDocument, setIdDocument] = useState("");
  const [proofOfAddress, setProofOfAddress] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [tried, setTried] = useState(false);

  const problems = [
    !location.city.trim() && "Enter the city you've moved to.",
    location.city.trim() && sameLocation(location, current) && "That's the location you already have.",
    !idDocument && "Add a photo ID.",
    !proofOfAddress && "Add a proof of address.",
    !confirmed && "Confirm the details are yours.",
  ].filter(Boolean) as string[];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (problems.length) return;
    onSubmit({
      location: { countryCode: location.countryCode, city: location.city.trim(), county: location.county.trim() },
      idDocument,
      proofOfAddress,
      submittedAt: new Date().toISOString(),
    });
  };

  return (
    <Modal labelledBy="kyc-title" onClose={onClose} dim="dark" className="max-w-[520px] gap-6 p-6 sm:p-10">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-3">
          <h2 id="kyc-title" className="text-trim text-title text-primary">
            Verify your new location
          </h2>
          <p className="text-[14px] leading-6 text-tertiary">
            Your location decides which jobs you can bid on and how you get paid, so we check who you are and where you
            live before changing it. Your current location stays in place until we approve.
          </p>
        </div>
        <CloseX onClick={onClose} />
      </div>

      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-body-medium text-primary">1. New location</legend>
          <div className="flex flex-col gap-2">
            <label htmlFor="kyc-country" className="text-small text-label">
              Country
            </label>
            <CountrySelect id="kyc-country" value={location.countryCode} onChange={(countryCode) => setLocation((l) => ({ ...l, countryCode }))} />
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex flex-1 flex-col gap-2">
              <label htmlFor="kyc-city" className="text-small text-label">
                City
              </label>
              <input
                id="kyc-city"
                value={location.city}
                onChange={(e) => setLocation((l) => ({ ...l, city: e.target.value }))}
                className={input}
              />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <label htmlFor="kyc-county" className="text-small text-label">
                County <span className="text-placeholder">(optional)</span>
              </label>
              <input
                id="kyc-county"
                value={location.county}
                onChange={(e) => setLocation((l) => ({ ...l, county: e.target.value }))}
                className={input}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-body-medium text-primary">2. Documents</legend>
          <DocumentField
            id="kyc-id"
            label="Photo ID"
            hint="Passport, national ID card or driving licence · PDF, JPG or PNG"
            value={idDocument}
            onChange={setIdDocument}
          />
          <DocumentField
            id="kyc-address"
            label="Proof of address"
            hint="Utility bill, bank statement or tenancy agreement at the new address, dated in the last 3 months"
            value={proofOfAddress}
            onChange={setProofOfAddress}
          />
        </fieldset>

        <label className="flex cursor-pointer items-start gap-3 text-[14px] leading-6 text-tertiary">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-1 size-4 shrink-0 accent-[#00ca4e]"
          />
          I live at this new location, and these documents are mine and up to date.
        </label>

        {tried && problems.length > 0 && (
          <ul role="alert" className="flex flex-col gap-1 rounded-lg bg-red-50 px-4 py-3 text-[13px] leading-5 text-[#5d0002]">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outline-sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary-sm">
            Submit for verification
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/** Read-only location, shown once it has been set. */
export function LockedLocation({ location }: { location: RecruiterLocation }) {
  const rows: [string, React.ReactNode][] = [
    [
      "Country",
      <span key="c" className="flex items-center gap-3">
        <Flag code={location.countryCode} />
        {countryName(location.countryCode)}
      </span>,
    ],
    ["City", location.city || "—"],
    ["County", location.county || "—"],
  ];

  return (
    <>
      {rows.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-3">
          <span className="card-label text-small text-label">{label}</span>
          <span className={`${mintField} flex items-center justify-between gap-3`} aria-readonly="true">
            <span className="flex min-w-0 items-center truncate">{value}</span>
            <Image src="/icons/app/lock.svg" alt="Locked" width={16} height={16} className="shrink-0 opacity-60" />
          </span>
        </div>
      ))}
    </>
  );
}
