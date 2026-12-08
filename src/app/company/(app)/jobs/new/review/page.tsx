"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { JobPostedModal } from "@/components/company/job-posted-modal";
import {
  FormCard,
  JobDescriptionFields,
  JobDetailsFields,
  SkillsSalaryFields,
} from "@/components/company/post-fields";
import { Button } from "@/components/ui/button";
import { useCompany } from "@/lib/company";
import { type JobPost, validate } from "@/lib/job-posts";

/** Figma "MacBook Pro 14" - 372 / 373" — review every section, then publish. */
export default function ReviewJobPage() {
  const router = useRouter();
  const { state, ready, setFormDraft, savePost } = useCompany();
  const [showErrors, setShowErrors] = useState(false);
  const [posted, setPosted] = useState(false);
  const post = state.formDraft;

  useEffect(() => {
    if (ready && !post && !posted) router.replace("/company/jobs/new");
  }, [ready, post, posted, router]);

  if (!post) return null;

  const errors = { ...validate.details(post), ...validate.description(post), ...validate.pay(post) };
  const hasErrors = Object.keys(errors).length > 0;
  const fields = {
    post,
    errors: showErrors ? errors : {},
    onChange: (patch: Partial<JobPost>) => setFormDraft({ ...post, ...patch }),
  };

  const publish = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasErrors) {
      setShowErrors(true);
      return;
    }
    savePost(post, "active");
    setPosted(true);
  };

  const finish = () => {
    setFormDraft(undefined);
    router.push("/company/jobs");
  };

  return (
    <>
      <form onSubmit={publish} noValidate className="mx-auto flex w-full max-w-[865px] flex-col px-4 py-12 lg:pt-[79px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-trim font-display text-[24px] leading-7 font-medium tracking-[-0.1px] text-strong sm:pl-1">
            Review Job Post
          </h1>
          <Button type="submit" variant="primary-md">
            {post.status === "active" ? "Save Changes" : "Publish Job"}
          </Button>
        </div>
        <div className="flex flex-col items-end gap-8">
          <FormCard title="Job Details">
            <JobDetailsFields {...fields} />
          </FormCard>
          <FormCard title="Job Description">
            <JobDescriptionFields {...fields} />
          </FormCard>
          <FormCard title="Skills & Salary Range">
            <SkillsSalaryFields {...fields} />
          </FormCard>
          <div className="flex flex-wrap items-center justify-end gap-4">
            {showErrors && hasErrors && (
              <p role="alert" className="text-caption text-red-600">
                Fix the highlighted fields before publishing.
              </p>
            )}
            <Button type="submit" variant="primary-md">
              {post.status === "active" ? "Save Changes" : "Publish Job"}
            </Button>
          </div>
        </div>
      </form>
      {posted && <JobPostedModal updated={post.status === "active"} onClose={finish} />}
    </>
  );
}
