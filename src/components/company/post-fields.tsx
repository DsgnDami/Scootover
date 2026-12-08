"use client";

import Image from "next/image";
import { useState } from "react";
import { Divider } from "@/components/ui/fields";
import {
  CURRENCIES,
  FIELDS,
  isSuggestedSalary,
  JOB_TYPES,
  type JobPost,
  LEVELS,
  MAX_SKILLS,
  PAY_PERIODS,
  type PostErrors,
  WORKPLACES,
} from "@/lib/job-posts";

export interface PostFieldsProps {
  post: JobPost;
  errors: PostErrors;
  onChange: (patch: Partial<JobPost>) => void;
}

/** White form card with a dashed rule under its title (Figma "Frame 551"). */
export function FormCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex w-full max-w-[833px] flex-col gap-8 rounded-[20px] bg-surface p-6 shadow-brand-soft sm:p-14">
      <h2 className="text-trim text-title text-strong">{title}</h2>
      <Divider />
      {children}
    </section>
  );
}

function ErrorText({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className="text-caption text-red-600">
      {children}
    </p>
  ) : null;
}

/** Small green "i" that explains a field on hover. */
function Hint({ text }: { text: string }) {
  return (
    <span title={text} className="flex">
      <Image src="/icons/app/info-green-sm.svg" alt={text} width={14} height={14} />
    </span>
  );
}

/** Label, control and error message. */
export function Field({
  id,
  label,
  hint,
  medium,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  /** Figma sets some labels in medium weight. */
  medium?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center gap-3">
        <label htmlFor={id} className={`text-trim block text-value ${medium ? "text-body-medium" : "text-body"}`}>
          {label}
        </label>
        {hint && <Hint text={hint} />}
      </div>
      {children}
      <ErrorText id={`${id}-error`}>{error}</ErrorText>
    </div>
  );
}

/** Text box style shared by the company forms. */
export const input =
  "w-full rounded-[10px] border border-border-input bg-surface px-4 text-primary shadow-input outline-none placeholder:text-disabled focus:border-accent aria-invalid:border-red-500";

/** Error attributes for a control. */
export const invalid = (id: string, error?: string) =>
  error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};

/** Full-width dropdown (Figma "Dropdown / Button"). */
export function SelectBox({
  id,
  value,
  options,
  placeholder,
  onChange,
  ...rest
}: {
  id: string;
  value: string;
  options: readonly string[];
  placeholder?: string;
  onChange: (v: string) => void;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  return (
    <span className="relative block w-full">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-12 w-full appearance-none rounded-[10px] border border-border-control bg-surface pr-10 pl-[19px] text-small shadow-control outline-none focus:border-accent aria-invalid:border-red-500 ${
          value ? "text-value" : "text-disabled"
        }`}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Image
        src="/icons/app/chevron-dark.svg"
        alt=""
        width={20}
        height={20}
        className="pointer-events-none absolute top-1/2 right-[11px] -translate-y-1/2"
      />
    </span>
  );
}

/** Compact grey dropdown beside the salary label. */
function MiniSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
}) {
  return (
    <span className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-7 appearance-none rounded-md border border-[#efefef] bg-[#f7f7f7] pr-[35px] pl-[7px] text-[14px] leading-6 text-value outline-none focus:border-accent"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Image
        src="/icons/app/arrow-down.svg"
        alt=""
        width={12}
        height={12}
        className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2"
      />
    </span>
  );
}

/** Step 1 — shown on its own and on the review page (Figma "Frame 1001"). */
export function JobDetailsFields({ post, errors, onChange }: PostFieldsProps) {
  return (
    <div className="flex flex-col gap-10">
      <Field id="title" label="What’s the role called?" hint="Use the title candidates would search for." error={errors.title}>
        <input
          id="title"
          value={post.title}
          placeholder="e.g., Full Stack Developer"
          onChange={(e) => onChange({ title: e.target.value })}
          className={`${input} h-12 text-body`}
          {...invalid("title", errors.title)}
        />
      </Field>
      <Field id="field" label="What’s the field?" hint="Helps the right recruiters find this job." medium error={errors.field}>
        <SelectBox
          id="field"
          value={post.field}
          options={FIELDS}
          placeholder="Choose a field"
          onChange={(field) => onChange({ field })}
          {...invalid("field", errors.field)}
        />
      </Field>
    </div>
  );
}

/** Step 2 — Figma frames 328 / 403. */
export function JobDescriptionFields({ post, errors, onChange }: PostFieldsProps) {
  return (
    <div className="flex flex-col gap-10">
      <Field
        id="description"
        label="Describe the role"
        hint="Cover what the role involves, its responsibilities and what you’re looking for."
        medium
        error={errors.description}
      >
        {post.importedFrom && !post.description && (
          <p className="text-small text-tertiary">
            We can’t read <span className="break-all text-primary">{post.importedFrom}</span> automatically yet. Paste its
            text below.
          </p>
        )}
        <textarea
          id="description"
          value={post.description}
          placeholder="You can paste a job description..."
          onChange={(e) => onChange({ description: e.target.value })}
          className={`${input} block h-[131px] resize-y py-2.5 ${
            post.description ? "text-small text-tertiary" : "text-body"
          }`}
          {...invalid("description", errors.description)}
        />
      </Field>
      <Field
        id="level"
        label="What experience level are you looking for?"
        hint="We use this to suggest a salary range."
        medium
      >
        <SelectBox id="level" value={post.level} options={LEVELS} onChange={(level) => onChange({ level })} />
      </Field>
      <Field id="hiringFor" label="Who’s hiring?" hint="The company name shown on the job post." error={errors.hiringFor}>
        <input
          id="hiringFor"
          value={post.hiringFor}
          placeholder="Company name"
          onChange={(e) => onChange({ hiringFor: e.target.value })}
          className={`${input} h-12 text-body`}
          {...invalid("hiringFor", errors.hiringFor)}
        />
      </Field>
      <Field id="workplace" label="Workplace Type">
        <SelectBox
          id="workplace"
          value={post.workplace}
          options={WORKPLACES}
          onChange={(workplace) => onChange({ workplace })}
        />
      </Field>
      <Field id="location" label="Where’s the job based?" error={errors.location}>
        <input
          id="location"
          value={post.location}
          placeholder="Enter Location or type ‘remote’."
          onChange={(e) => onChange({ location: e.target.value })}
          className={`${input} h-12 text-body`}
          {...invalid("location", errors.location)}
        />
      </Field>
      <Field id="jobType" label="Job Type">
        <SelectBox id="jobType" value={post.jobType} options={JOB_TYPES} onChange={(jobType) => onChange({ jobType })} />
      </Field>
    </div>
  );
}

function Skills({ skills, onChange }: { skills: string[]; onChange: (skills: string[]) => void }) {
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");

  /** Adds the typed skill, skipping blanks and repeats. */
  const add = () => {
    const skill = text.trim();
    setText("");
    if (!skill || skills.some((s) => s.toLowerCase() === skill.toLowerCase())) return;
    onChange([...skills, skill]);
    if (skills.length + 1 >= MAX_SKILLS) setAdding(false);
  };

  return (
    <div className="flex max-w-[471px] flex-wrap gap-3">
      {skills.map((skill) => (
        <span
          key={skill}
          className="flex h-9 items-center gap-2 rounded-[41px] bg-success pr-2.5 pl-3.5 text-body-medium whitespace-nowrap text-white shadow-input"
        >
          {skill}
          <button
            type="button"
            aria-label={`Remove ${skill}`}
            onClick={() => onChange(skills.filter((s) => s !== skill))}
            className="rounded-full hover:opacity-70"
          >
            <Image src="/icons/app/cancel-circle-white.svg" alt="" width={16} height={16} />
          </button>
        </span>
      ))}
      {skills.length < MAX_SKILLS &&
        (adding ? (
          <input
            autoFocus
            value={text}
            aria-label="New skill"
            placeholder="Type and press Enter"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault(); // don't submit the form
                add();
              } else if (e.key === "Escape") {
                setText("");
                setAdding(false);
              }
            }}
            onBlur={() => {
              add();
              setAdding(false);
            }}
            className="h-9 w-48 rounded-[41px] border border-accent bg-surface px-3.5 text-body text-primary outline-none placeholder:text-disabled"
          />
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex h-9 items-center gap-2 rounded-[41px] bg-selected pr-2.5 pl-3.5 text-body-medium whitespace-nowrap text-success hover:brightness-[0.97]"
          >
            Add skill
            <Image src="/icons/app/add-green-sm.svg" alt="" width={16} height={16} />
          </button>
        ))}
    </div>
  );
}

function SalaryInput({
  label,
  value,
  invalid: isInvalid,
  onChange,
}: {
  label: string;
  value?: number;
  invalid: boolean;
  onChange: (n: number | undefined) => void;
}) {
  return (
    <input
      aria-label={label}
      aria-invalid={isInvalid || undefined}
      aria-describedby={isInvalid ? "salary-error" : undefined}
      inputMode="numeric"
      value={value?.toLocaleString("en-IE") ?? ""}
      placeholder="0"
      onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 9)) || undefined)}
      className="h-10 w-full max-w-[218px] rounded-lg border border-border-control bg-surface px-[19px] text-body-medium text-primary shadow-control outline-none placeholder:text-disabled focus:border-accent aria-invalid:border-red-500"
    />
  );
}

/** Step 3 — Figma frame 327. */
export function SkillsSalaryFields({ post, errors, onChange }: PostFieldsProps) {
  return (
    <div className="flex flex-col gap-14">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <h3 className="text-trim text-body-medium text-primary">What skills are needed?</h3>
          <p className="text-trim text-small text-tertiary">Choose 5-7 key skills to keep things focused.</p>
        </div>
        <Skills skills={post.skills} onChange={(skills) => onChange({ skills })} />
        <ErrorText id="skills-error">{errors.skills}</ErrorText>
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="flex items-center gap-1.5">
            <span className="text-trim block text-body text-value">How much will you pay (Salary range)</span>
            <Hint text="Recruiters see this range when they bid." />
          </span>
          <span className="flex gap-3">
            <MiniSelect
              label="Pay period"
              value={post.payPeriod}
              options={PAY_PERIODS}
              onChange={(payPeriod) => onChange({ payPeriod })}
            />
            <MiniSelect
              label="Currency"
              value={post.currency}
              options={CURRENCIES}
              onChange={(currency) => onChange({ currency })}
            />
          </span>
        </div>
        <div className="flex gap-4 py-1">
          <SalaryInput
            label="Lowest salary"
            value={post.salaryMin}
            invalid={!!errors.salary}
            onChange={(salaryMin) => onChange({ salaryMin })}
          />
          <SalaryInput
            label="Highest salary"
            value={post.salaryMax}
            invalid={!!errors.salary}
            onChange={(salaryMax) => onChange({ salaryMax })}
          />
        </div>
        <ErrorText id="salary-error">{errors.salary}</ErrorText>
        {isSuggestedSalary(post) && (
          <p className="text-trim text-small text-secondary">
            This salary range was auto-suggested based on typical pay for this role, experience level, and region.
          </p>
        )}
      </div>
    </div>
  );
}
