"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCompany } from "@/lib/company";
import { draftWithScooty, newPost, SUGGESTED_ROLES } from "@/lib/job-posts";

const card = "flex w-full max-w-[430px] flex-col items-start gap-[37px] rounded-3xl bg-surface p-6 sm:p-8 lg:min-h-[486px]";

/** Drop zone for a PDF / DOCX, or a dragged link to an existing posting. */
function ImportCard({ onImport }: { onImport: (source: string) => void }) {
  const [source, setSource] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const pickFile = (file?: File) => {
    if (!file) return;
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setError("Choose a PDF or DOCX file.");
      return;
    }
    setError("");
    setSource(file.name);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) {
      pickFile(e.dataTransfer.files[0]);
      return;
    }
    const link = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
    if (/^https?:\/\//i.test(link.trim())) {
      setError("");
      setSource(link.trim());
    }
  };

  return (
    <section className={card}>
      <Image src="/company/import.svg" alt="" width={40} height={40} />
      <div className="flex w-full flex-col items-start gap-10">
        <div className="flex flex-col gap-4">
          <h2 className="text-trim text-body-medium text-primary">Import a Job Description.</h2>
          <p className="text-trim max-w-[237px] text-small text-tertiary">
            Got one handy? Upload it and we’ll turn it into a ScootOver job post.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`relative h-[136px] w-full overflow-clip rounded-2xl border border-[#f3f3f3] bg-[#fbfbfb] shadow-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            dragging ? "ring-2 ring-accent" : ""
          }`}
        >
          <span aria-hidden className="absolute top-[-13px] left-[-250px] h-[243.2px] w-[1094.4px]">
            <span className="absolute inset-[-3.86%_0_0_-0.86%]">
              <Image src="/candidates/upload-hatch.svg" alt="" fill />
            </span>
          </span>
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4">
            <Image
              src={source ? "/icons/app/google-doc.svg" : "/icons/app/upload-box.svg"}
              alt=""
              width={24}
              height={24}
            />
            <span
              className={`block max-w-full text-[12px] leading-[18px] font-medium text-tertiary ${source ? "truncate" : "text-trim"}`}
            >
              {source || "Drop a file here or browse"}
            </span>
            <span className="text-trim block text-caption text-disabled">
              {source ? "Click to choose a different file" : "PDF, DOCX or a link to an existing posting"}
            </span>
          </span>
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".pdf,.docx"
          aria-label="Job description file"
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
        <div className="flex flex-col gap-3">
          <Button
            variant="soft-sm"
            className="w-fit"
            onClick={() => (source ? onImport(source) : fileInput.current?.click())}
          >
            Import Job Description
          </Button>
          {error && <p className="text-caption text-red-600">{error}</p>}
        </div>
      </div>
    </section>
  );
}

function ScootyCard({ company, onDraft }: { company: string; onDraft: (role: string) => void }) {
  const [role, setRole] = useState("");

  return (
    <section className={card}>
      <span className="relative flex w-10 overflow-clip rounded-[35px] border-[1.25px] border-scooty-border bg-scooty py-[1.25px]">
        <span className="relative size-10 shrink-0">
          <Image src="/scooty/scooty-ring.svg" alt="" width={40} height={40} className="absolute inset-0 size-10" />
          <Image
            src="/scooty/scooty-head.png"
            alt=""
            width={32}
            height={32}
            className="absolute top-1 left-[2.75px] size-8 object-cover"
          />
        </span>
        <span className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0px_0px_6.25px_5px_rgba(1,198,78,0.25)]" />
      </span>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (role.trim()) onDraft(role.trim());
        }}
        className="flex w-full flex-col items-start gap-10"
      >
        <div className="flex flex-col gap-4">
          <h2 className="text-trim text-body-medium text-primary">Let Scooty draft it for you</h2>
          <p className="text-trim max-w-[306px] text-small text-tertiary">
            Just tell Scooty the role. It writes the full post using {company} company profile, you review and publish.
          </p>
        </div>
        <div className="flex w-full flex-col gap-4">
          <label htmlFor="role" className="text-trim block text-small text-value">
            What role are you hiring for?
          </label>
          <input
            id="role"
            value={role}
            placeholder="E.g., Sales Manager, Frontend Developer"
            onChange={(e) => setRole(e.target.value)}
            className="h-[38px] w-full rounded-[10px] border border-border-input bg-surface px-4 text-small text-primary shadow-input outline-none placeholder:text-disabled focus:border-accent"
          />
          <div className="flex flex-wrap gap-3">
            {SUGGESTED_ROLES.map((r) => {
              const on = r === role;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setRole(r)}
                  className={`flex h-[34px] items-center rounded-[41px] px-4 text-small whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    on ? "bg-primary text-white" : "bg-[#f2f3f2] text-ink hover:bg-search"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>
        <button
          type="submit"
          disabled={!role.trim()}
          className="flex h-10 items-center gap-2 rounded-lg bg-brand-gradient-soft px-4 text-button text-white shadow-input enabled:hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed"
        >
          <Image src="/icons/app/ai-magic-white.svg" alt="" width={20} height={20} />
          Draft with Scooty
        </button>
      </form>
    </section>
  );
}

/** Figma "MacBook Pro 14" - 325 / 469 / 470" — choose how to post a job. */
export default function NewJobPage() {
  const router = useRouter();
  const { shortName, postContext, setFormDraft, setScootyDraft } = useCompany();

  return (
    <div className="flex flex-col items-center px-4 py-12 lg:pt-[107px]">
      <h1 className="text-trim text-center font-display text-[24px] leading-7 font-medium tracking-[-0.1px] text-primary">
        How would you like to post your job?
      </h1>
      <div className="mt-12 flex w-full flex-col items-center justify-center gap-[31px] lg:mt-[75px] lg:flex-row lg:items-stretch">
        <ImportCard
          onImport={(importedFrom) => {
            setFormDraft({ ...newPost(postContext), importedFrom });
            router.push("/company/jobs/new/form");
          }}
        />
        <ScootyCard
          company={shortName ? `${shortName}’s` : "your"}
          onDraft={(role) => {
            setScootyDraft(draftWithScooty(role, postContext));
            router.push("/company/jobs/new/scooty");
          }}
        />
      </div>
    </div>
  );
}
