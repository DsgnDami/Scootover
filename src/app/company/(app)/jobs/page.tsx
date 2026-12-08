"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PostRow } from "@/components/company/post-row";
import { JobDrawer } from "@/components/jobs/job-drawer";
import { ButtonLink } from "@/components/ui/button";
import { ScootyConfirm, ScootyTip } from "@/components/ui/scooty-dialogs";
import { useCompany } from "@/lib/company";
import type { JobPost, PostStatus } from "@/lib/job-posts";
import { useJobs } from "@/lib/use-jobs";

const TIP = "my-jobs";

const TABS: { key: PostStatus; label: string; heading: string; shows: PostStatus[]; empty: string }[] = [
  {
    key: "active",
    label: "Active Jobs",
    heading: "Your Active Job Listings",
    // Saved drafts have no tab in the design, so they sit with active jobs.
    shows: ["active", "draft"],
    empty: "You haven’t posted any jobs yet.",
  },
  { key: "closed", label: "Closed Jobs", heading: "Your Closed Job Listings", shows: ["closed"], empty: "No closed jobs." },
  { key: "archived", label: "Archive", heading: "Your Archived Job Listings", shows: ["archived"], empty: "Nothing archived." },
];

/** Figma "MacBook Pro 14" - 374" — the company's job listings. */
export default function MyJobsPage() {
  const router = useRouter();
  const { state, ready, bids, setPostStatus, deletePost, setScootyDraft, setFormDraft, dismissTip } = useCompany();
  const [tabKey, setTabKey] = useState<PostStatus>("active");
  const { findJob } = useJobs();
  const [viewingId, setViewingId] = useState<string>();
  const [deleting, setDeleting] = useState<JobPost>();
  const viewing = findJob(viewingId);
  const tab = TABS.find((t) => t.key === tabKey) ?? TABS[0];
  const posts = state.posts.filter((p) => tab.shows.includes(p.status));

  if (!ready) return null;

  /** Reopens a draft or live job in the editor it was written in. */
  const edit = (post: JobPost) => {
    if (post.sections) setScootyDraft(post);
    else setFormDraft(post);
    router.push(post.sections ? "/company/jobs/new/scooty" : "/company/jobs/new/form");
  };

  return (
    <div className="mx-auto flex w-full max-w-[1106px] flex-col px-4 py-12 lg:pt-[81px]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-trim text-h2 text-primary">{tab.heading}</h1>
        <ButtonLink href="/company/jobs/new" variant="primary-sm" className="h-10 px-4">
          Post a New Job
        </ButtonLink>
      </div>

      <div role="tablist" aria-label="Job listings" className="mt-6 flex w-full max-w-[541px]">
        {TABS.map((t, i) => {
          const on = t.key === tab.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTabKey(t.key)}
              className={`flex h-10 flex-1 items-center gap-3 px-2 whitespace-nowrap ${i === 0 ? "rounded-l-lg" : ""} ${
                i === TABS.length - 1 ? "rounded-r-lg" : ""
              } ${on ? "bg-surface text-button text-primary max-sm:justify-center" : "justify-center bg-[#f2f2f2] text-small text-tertiary hover:text-primary"}`}
            >
              {on && (
                <span className="flex size-6 items-center justify-center rounded bg-selected max-sm:hidden">
                  <Image src="/icons/app/activity.svg" alt="" width={16} height={16} />
                </span>
              )}
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {posts.map((post) => (
          <PostRow
            key={post.id}
            post={post}
            bids={bids.filter((b) => b.postId === post.id && b.status !== "rejected").length}
            onMove={(to) => setPostStatus(post.id, to)}
            onViewBids={() => router.push(`/company/jobs/${post.id}/bids`)}
            onViewJob={() => setViewingId(post.id)}
            onEdit={() => edit(post)}
            onDelete={() => setDeleting(post)}
          />
        ))}
        {posts.length === 0 && (
          <p className="rounded-2xl bg-surface p-10 text-center text-body text-tertiary">{tab.empty}</p>
        )}
      </div>

      {viewing && (
        <JobDrawer
          job={viewing}
          tokens={0}
          readOnly
          onBid={() => false}
          onClose={() => setViewingId(undefined)}
        />
      )}
      {deleting && (
        <ScootyConfirm
          title={
            <>
              Are you sure you want to delete <strong className="font-bold">{deleting.title}</strong>?
            </>
          }
          body="This can’t be undone."
          confirmLabel={deleting.status === "draft" ? "Delete draft" : "Delete Job"}
          onConfirm={() => {
            deletePost(deleting.id);
            setDeleting(undefined);
          }}
          onClose={() => setDeleting(undefined)}
        />
      )}
      {state.posts.length > 0 && !viewing && !deleting && !state.seenTips.includes(TIP) && (
        <ScootyTip
          title="Here you’ll find all your job listings."
          body="You can see which jobs are live, view incoming bids from recruiters, and manage candidates all in one place."
          onClose={() => dismissTip(TIP)}
        />
      )}
    </div>
  );
}
