"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EditableSection } from "@/components/company/editable-section";
import { JobPostedModal } from "@/components/company/job-posted-modal";
import { RefinePanel } from "@/components/company/refine-panel";
import { Button } from "@/components/ui/button";
import { Divider } from "@/components/ui/fields";
import { useCompany } from "@/lib/company";
import { applyTweak, isSuggestedSalary, type PostSections, salaryRange, type Tweak } from "@/lib/job-posts";

const pill = "flex h-[34px] items-center rounded-[41px] bg-[#f2f3f2] px-4 text-small whitespace-nowrap text-ink";

/** Figma "MacBook Pro 14" - 471" — review and refine a post drafted by Scooty. */
export default function ScootyDraftPage() {
  const router = useRouter();
  const { state, ready, postContext, setScootyDraft, savePost } = useCompany();
  const [posted, setPosted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const post = state.scootyDraft;
  const sections = post?.sections;
  const isLive = post?.status === "active";

  useEffect(() => {
    if (ready && !sections && !leaving) router.replace("/company/jobs/new");
  }, [ready, sections, leaving, router]);

  if (!post || !sections) return null;

  const setSection = <K extends keyof PostSections>(key: K, value: PostSections[K]) =>
    setScootyDraft({ ...post, sections: { ...sections, [key]: value } });

  const tweak = (t: Tweak) => {
    const result = applyTweak(post, t);
    setScootyDraft(result.post);
    return result.reply;
  };

  const leave = () => {
    setLeaving(true);
    setScootyDraft(undefined);
    router.push("/company/jobs");
  };

  const details = [[post.location, post.workplace].filter(Boolean).join(" · "), post.jobType, salaryRange(post), `${post.level} level`];

  return (
    <div className="grid gap-6 px-4 py-8 lg:px-10 xl:grid-cols-[744px_354px] xl:gap-x-[38px] xl:py-10">
      <div className="flex h-16 items-center gap-6 rounded-[10px] border border-strong bg-ink px-[19px] shadow-job max-xl:order-1">
        <Link href="/company/jobs/new" aria-label="Back" className="shrink-0 rounded hover:opacity-80">
          <Image src="/icons/app/arrow-left-white.svg" alt="" width={24} height={24} />
        </Link>
        <h1 className="text-trim text-body text-white">Review your job post</h1>
      </div>

      <div className="flex flex-wrap items-center gap-4 max-xl:order-2 xl:items-end xl:justify-end">
        {/* Saving a live job as a draft would take it down, so it can only be updated. */}
        {!isLive && (
          <Button
            variant="outline-md"
            onClick={() => {
              savePost(post, "draft");
              leave();
            }}
          >
            Save Draft
          </Button>
        )}
        <Button
          variant="primary-md"
          onClick={() => {
            savePost(post, "active");
            setPosted(true);
          }}
        >
          {isLive ? "Save Changes" : "Publish Job"}
        </Button>
      </div>

      <article className="flex min-w-0 flex-col gap-6 rounded-lg bg-surface p-6 max-xl:order-4 sm:p-8 xl:ml-[3px]">
        <header className="flex flex-col items-start gap-6">
          <span className="flex h-7 items-center gap-2 rounded-[41px] bg-selected px-3 text-[12px] leading-[18px] font-medium text-success">
            <Image src="/icons/app/ai-magic-green.svg" alt="" width={16} height={16} />
            Drafted by Scooty for {postContext.shortName}
          </span>
          <div className="flex flex-col gap-4">
            <h2 className="text-trim text-h2 text-primary">{post.title}</h2>
            <ul className="flex flex-wrap gap-3 xl:mt-2">
              {details.map((d) => (
                <li key={d} className={pill}>
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </header>
        <Divider className="max-w-[580px]" />
        <div className="flex flex-col gap-[54px]">
          <EditableSection
            title={`About ${postContext.shortName}`}
            value={sections.about}
            onSave={(v) => setSection("about", v)}
          />
          <EditableSection
            title="What you’ll do"
            value={sections.responsibilities}
            onSave={(v) => setSection("responsibilities", v)}
          />
          <EditableSection
            title="What you’ll bring"
            value={sections.requirements}
            onSave={(v) => setSection("requirements", v)}
          />
          <EditableSection title="Salary & benefits" value={sections.benefits} onSave={(v) => setSection("benefits", v)}>
            <p className="w-fit rounded-[41px] bg-[#f2f3f2] px-4 py-1 text-caption text-ink">
              {salaryRange(post)}
              {isSuggestedSalary(post) && " · Scooty’s suggestion based on similar roles in your market"}
            </p>
          </EditableSection>
        </div>
      </article>

      <div className="max-xl:order-3 xl:-mt-1.5">
        <RefinePanel onTweak={tweak} />
      </div>

      {posted && <JobPostedModal updated={isLive} onClose={leave} />}
    </div>
  );
}
