"use client";

import { useMemo } from "react";
import { type CompanyState, countryName, useCompany } from "./company";
import { recruiterKey, useOnboarding } from "./onboarding";
import { type JobPost, timeAgo } from "./job-posts";
import { type CompanySummary, type JobListing, JOBS } from "./jobs";

/** Full-time hours, used to put hourly and monthly pay on the annual basis the bid minimum needs. */
const PERIODS_PER_YEAR: Record<string, number> = { Annually: 1, Monthly: 12, Hourly: 40 * 52 };
const PERIOD_SUFFIX: Record<string, string> = { Monthly: "mo", Hourly: "hr" };

/** Company panel details. A new company has no reviews, spend or hires, so none are shown. */
function toCompanySummary({ profile, posts }: CompanyState): CompanySummary {
  return {
    name: profile.name,
    about: profile.bio,
    logo: profile.logo ?? "/company/avatar-placeholder.png",
    mark: profile.logo,
    tile: profile.logo,
    rating: 0,
    allStarReviews: 0,
    location: profile.location?.city ?? "",
    country: countryName(profile.location?.countryCode ?? ""),
    jobsListed: posts.filter((p) => p.status === "active").length,
    spent: "",
    hires: posts.reduce((n, p) => n + p.hired, 0),
  };
}

/** A published company post in the shape recruiters browse. */
function toListing(post: JobPost, account: CompanyState): JobListing {
  const { sections, salaryMin = 0, salaryMax = salaryMin } = post;
  const perYear = PERIODS_PER_YEAR[post.payPeriod] ?? 1;
  const suffix = PERIOD_SUFFIX[post.payPeriod];
  const company = toCompanySummary(account);
  const pay = (n: number) => n.toLocaleString("en-IE");
  const paragraphs = post.description.split("\n").filter((line) => line.trim());
  // The drawer already has an "About the role" heading.
  if (/^about the role:?$/i.test(paragraphs[0]?.trim() ?? "")) paragraphs.shift();

  return {
    id: post.id,
    title: post.title,
    shortTitle: post.title,
    company: { ...company, name: post.hiringFor.trim() || company.name || "Company" },
    currency: post.currency,
    salary: salaryMin * perYear,
    salaryMax: salaryMax * perYear,
    payLabel: suffix
      ? `${post.currency}${salaryMin === salaryMax ? pay(salaryMin) : `${pay(salaryMin)}–${pay(salaryMax)}`}/${suffix}`
      : undefined,
    experience: `${post.level} level`,
    workMode: post.workplace,
    location: post.location,
    employment: post.jobType,
    category: post.field,
    listed: timeAgo(post.listedAt),
    about: sections ? [sections.about] : paragraphs,
    responsibilities: sections?.responsibilities ?? [],
    qualifications: sections?.requirements ?? [],
    benefits: sections?.benefits,
    skills: post.skills,
  };
}

/** Jobs recruiters can see: companies' published posts first, then the sample jobs. */
export function useJobs() {
  const { accounts, bids } = useCompany();
  const recruiter = recruiterKey(useOnboarding().state);

  // Memoised so listings keep their identity between renders; screens use them as effect dependencies.
  return useMemo(() => {
    const published = accounts
      .flatMap((account) => account.posts.map((post) => ({ post, account })))
      .filter(({ post }) => post.status !== "draft")
      .sort((a, b) => (b.post.listedAt ?? "").localeCompare(a.post.listedAt ?? ""))
      .map(({ post, account }) => {
        const onPost = bids.filter((b) => b.postId === post.id);
        // Once a bid is accepted the job is taken, but its bidders can still see the outcome.
        const available = onPost.every((b) => b.status !== "accepted") || onPost.some((b) => b.recruiter === recruiter);
        return { open: post.status === "active" && available, job: toListing(post, account) };
      });
    const all = [...published.map((p) => p.job), ...JOBS];

    return {
      /** Open jobs to browse and bid on. */
      jobs: [...published.filter((p) => p.open).map((p) => p.job), ...JOBS],
      /** Any published job, including closed ones, so bids and contracts keep working. */
      findJob: (id: string | null | undefined) => all.find((j) => j.id === id),
      /** Whether a company on ScootOver posted this job (sample jobs aren't). */
      isCompanyPost: (id: string) => published.some((p) => p.job.id === id),
    };
  }, [accounts, bids, recruiter]);
}
