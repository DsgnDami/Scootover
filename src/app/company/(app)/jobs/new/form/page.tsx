"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FormCard,
  JobDescriptionFields,
  JobDetailsFields,
  type PostFieldsProps,
  SkillsSalaryFields,
} from "@/components/company/post-fields";
import { PostStepper } from "@/components/company/post-stepper";
import { Button } from "@/components/ui/button";
import { useCompany } from "@/lib/company";
import { type JobPost, type PostErrors, suggestSalary, validate } from "@/lib/job-posts";

const STEPS: {
  title: string;
  Fields: (props: PostFieldsProps) => React.ReactNode;
  check: (p: JobPost) => PostErrors;
  next: string;
}[] = [
  { title: "Job Details", Fields: JobDetailsFields, check: validate.details, next: "Next" },
  { title: "Job Description", Fields: JobDescriptionFields, check: validate.description, next: "Next" },
  { title: "Skills & Salary Range", Fields: SkillsSalaryFields, check: validate.pay, next: "Review & Publish Job" },
];

/** Figma "MacBook Pro 14" - 328 / 403 / 327" — three-step job form. */
export default function JobFormPage() {
  const router = useRouter();
  const { state, ready, setFormDraft } = useCompany();
  const [step, setStep] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const post = state.formDraft;

  // Opened directly, with nothing started: go back and choose how to post.
  useEffect(() => {
    if (ready && !post) router.replace("/company/jobs/new");
  }, [ready, post, router]);

  if (!post) return null;

  const { title, Fields, check, next } = STEPS[step];
  const errors = check(post);

  const goTo = (n: number) => {
    setShowErrors(false);
    setStep(n);
    window.scrollTo({ top: 0 });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      setShowErrors(true);
      return;
    }
    if (step === STEPS.length - 1) {
      router.push("/company/jobs/new/review");
      return;
    }
    // Suggest a salary on the way into the last step, unless one has been entered.
    if (step === 1 && !post.salaryMin && !post.salaryMax) setFormDraft({ ...post, ...suggestSalary(post) });
    goTo(step + 1);
  };

  return (
    <div className="flex flex-col items-center gap-[50px] px-4 py-12 lg:pt-[67px] lg:pb-16">
      <PostStepper current={step} />
      <form onSubmit={submit} noValidate className="flex w-full justify-center">
        <FormCard title={title}>
          <Fields
            post={post}
            errors={showErrors ? errors : {}}
            onChange={(patch) => setFormDraft({ ...post, ...patch })}
          />
          <div className={`flex flex-wrap justify-end ${step === 2 ? "gap-4 pt-4" : "gap-2.5"}`}>
            <Button
              type="button"
              variant="outline-md"
              onClick={() => (step === 0 ? router.push("/company/jobs/new") : goTo(step - 1))}
            >
              Back
            </Button>
            <Button type="submit" variant="primary-md">
              {next}
            </Button>
          </div>
        </FormCard>
      </form>
    </div>
  );
}
