"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Candidate } from "@/lib/candidates";

type Fields = Pick<Candidate, "name" | "email" | "phone" | "location" | "title">;

const EMPTY: Fields = { name: "", email: "", phone: "", location: "", title: "" };

const ACCEPT = ".doc,.docx,.pdf,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function Field({
  id,
  label,
  icon,
  value,
  placeholder,
  type = "text",
  onChange,
}: {
  id: keyof Fields;
  label: string;
  icon?: string;
  value: string;
  placeholder: string;
  type?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor={`cand-${id}`} className="flex items-center gap-2 text-small text-value">
        {icon && <Image src={icon} alt="" width={14} height={14} />}
        {label}
      </label>
      <input
        id={`cand-${id}`}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-[10px] border border-border-input bg-surface px-4 text-body text-primary shadow-input outline-none placeholder:text-disabled focus:border-accent"
      />
    </div>
  );
}

/**
 * Figma frames "Add new candidate" (empty + filled) — side panel to add or edit a candidate.
 * TODO: parse the uploaded résumé to pre-fill fields once the Scooty/backend service exists.
 */
export function CandidateDrawer({
  initial,
  onSave,
  onClose,
}: {
  /** Present when editing an existing candidate. */
  initial?: Candidate;
  onSave: (fields: Fields & { resumeName?: string }) => void;
  onClose: () => void;
}) {
  const [fields, setFields] = useState<Fields>(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [resume, setResume] = useState<{ name: string; url: string } | undefined>(
    initial?.resumeName ? { name: initial.resumeName, url: "" } : undefined,
  );
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => () => {
    if (resume?.url) URL.revokeObjectURL(resume.url);
  }, [resume]);

  const set = (k: keyof Fields) => (v: string) => setFields((f) => ({ ...f, [k]: v }));
  const pick = (file?: File) => {
    if (!file || !/\.(docx?|pdf)$/i.test(file.name)) return;
    setResume({ name: file.name, url: URL.createObjectURL(file) });
  };

  const valid = fields.name.trim() !== "" && fields.title.trim() !== "" && /\S+@\S+\.\S+/.test(fields.email);

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby="cand-drawer-title"
      className="fixed inset-y-0 right-0 z-50 w-full max-w-[547px] overflow-y-auto bg-surface shadow-[0px_22px_20px_-12px_rgba(121,215,91,0.04)] max-sm:shadow-card"
    >
      <div className="flex items-center gap-6 px-6 pt-6 sm:pl-[39px]">
        <button type="button" onClick={onClose} aria-label="Close panel">
          <Image src="/icons/app/collapse.svg" alt="" width={28.5} height={28} />
        </button>
        <h2 id="cand-drawer-title" className="flex items-center gap-3 text-title text-ink">
          <Image src="/icons/app/candidate-person.svg" alt="" width={20} height={20} />
          {initial ? "Edit candidate" : "Add new candidate"}
        </h2>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (valid) onSave({ ...fields, resumeName: resume?.name });
        }}
        className="flex flex-col items-center gap-8 px-4 pt-[41px] pb-10 sm:px-[29px]"
      >
        <div className="flex w-full flex-col items-end gap-8">
          {/* Résumé drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files[0]);
            }}
            className={`relative h-[104px] w-full overflow-clip rounded-2xl ${
              resume ? "border border-dashed border-[#d7d7d7]" : "border border-[#f3f3f3] shadow-faint"
            } ${dragging ? "ring-2 ring-accent" : ""}`}
          >
            <div aria-hidden className="absolute inset-0 bg-[#fbfbfb]" />
            <div aria-hidden className="absolute top-[-13px] left-[-250px] h-[243.2px] w-[1094.4px]">
              <span className="absolute inset-[-3.86%_0_0_-0.86%]">
                <Image src="/candidates/upload-hatch.svg" alt="" fill />
              </span>
            </div>
            {resume ? (
              <>
                <span className="absolute top-0 left-0 flex h-[26px] items-center bg-selected px-3 text-button text-success">
                  {resume.url ? (
                    <a href={resume.url} target="_blank" rel="noreferrer" className="hover:underline">
                      View Resume
                    </a>
                  ) : (
                    "Resume"
                  )}
                </span>
                <div className="absolute top-[44px] left-1/2 flex h-[60px] w-[342px] max-w-[calc(100%-32px)] -translate-x-1/2 items-center gap-3 bg-surface px-5 shadow-card">
                  <Image src="/icons/app/google-doc.svg" alt="" width={20} height={20} />
                  <span className="truncate text-body text-primary">{resume.name}</span>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="absolute top-1/2 left-1/2 flex h-9 -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-lg bg-selected px-3.5 text-button whitespace-nowrap text-success shadow-input hover:brightness-[0.97]"
              >
                Upload Candidate Resume
                <Image src="/icons/app/google-doc.svg" alt="" width={16} height={16} />
              </button>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => pick(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="flex w-full max-w-[464px] flex-col items-center gap-[17px] self-center"
          >
            <span className="text-body-medium text-success hover:underline">Click to upload or drag and drop</span>
            <span className="text-caption text-tertiary">(Upload only doc, docx, pdf)</span>
          </button>
        </div>

        <div className="flex w-full max-w-[373px] flex-col gap-8">
          <div className="flex flex-col gap-6">
            <Field id="name" label="Full name" value={fields.name} placeholder="Enter full name" onChange={set("name")} />
            <Field
              id="email"
              label="Email Address"
              icon="/icons/app/mail.svg"
              type="email"
              value={fields.email}
              placeholder="Enter Email Address"
              onChange={set("email")}
            />
            <Field
              id="phone"
              label="Phone Number"
              icon="/icons/app/call.svg"
              type="tel"
              value={fields.phone}
              placeholder="Enter Phone Number"
              onChange={set("phone")}
            />
            <Field
              id="location"
              label="Current Address"
              icon="/icons/app/location.svg"
              value={fields.location}
              placeholder="Enter Address"
              onChange={set("location")}
            />
            <Field
              id="title"
              label="Job Title"
              icon="/icons/app/user-sm.svg"
              value={fields.title}
              placeholder="Enter Candidate Current Job Title"
              onChange={set("title")}
            />
          </div>
          {touched && !valid && (
            <p className="text-caption text-red-600">Add a name, a valid email and a job title.</p>
          )}
          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center rounded-lg bg-brand-gradient px-[18px] text-body-medium text-white shadow-input hover:brightness-105"
          >
            {initial ? "Save Changes" : "Add Candidate"}
          </button>
        </div>
      </form>
    </aside>
  );
}
