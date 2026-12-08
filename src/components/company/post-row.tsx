"use client";

import Image from "next/image";
import { ActionMenu, type MenuItem } from "@/components/ui/action-menu";
import { Button, ButtonLink } from "@/components/ui/button";
import { type JobPost, type PostStatus, timeAgo } from "@/lib/job-posts";

function Stat({ icon, label, value }: { icon: string; label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <p className="flex items-center gap-2.5">
        <Image src={icon} alt="" width={16} height={16} />
        <span className="text-trim block text-small whitespace-nowrap text-primary">{label}</span>
      </p>
      <p className="text-trim text-title whitespace-nowrap text-primary">{value}</p>
    </div>
  );
}

/** One job in the listings (Figma frame 374). */
export function PostRow({
  post,
  bids,
  onMove,
  onViewBids,
  onViewJob,
  onEdit,
  onDelete,
}: {
  post: JobPost;
  bids: number;
  onMove: (to: PostStatus) => void;
  onViewBids: () => void;
  onViewJob: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isDraft = post.status === "draft";
  const remove: MenuItem = { label: isDraft ? "Delete draft" : "Delete Job", icon: "/icons/app/delete-red.svg", run: onDelete };
  const view: MenuItem[] = [
    { label: "View bid(s)", run: onViewBids },
    { label: "View Job", run: onViewJob },
  ];
  const move = (label: string, to: PostStatus): MenuItem => ({ label, run: () => onMove(to) });

  // Figma has a long and a short menu for live jobs. Once recruiters have bid on the terms,
  // the job can't be edited or deleted, so it gets the short one.
  const menus: Record<PostStatus, MenuItem[]> = {
    draft: [remove],
    active: bids
      ? [...view, move("Close Job", "closed")]
      : [
          ...view,
          { label: "Edit Job", icon: "/icons/app/pencil-green.svg", run: onEdit },
          move("Close Job", "closed"),
          remove,
        ],
    // A filled job stays closed: its fee has been released.
    closed: [...view, ...(post.hired ? [] : [move("Reopen Job", "active")]), move("Archive", "archived")],
    archived: [...view, move("Restore to closed", "closed")],
  };

  return (
    <article className="relative grid grid-cols-2 items-center gap-x-6 gap-y-8 rounded-2xl bg-surface p-6 sm:grid-cols-3 sm:p-10 min-[90rem]:min-h-[138px] min-[90rem]:grid-cols-[255px_194px_151px_219px_1fr_24px] min-[90rem]:gap-0">
      <div className="flex flex-col items-start gap-5 pr-4 max-[90rem]:col-span-full">
        <h2 className="text-trim text-title break-words text-primary max-[90rem]:pr-10">{post.title}</h2>
        <span className="flex gap-2">
          <span className="rounded-[5px] bg-tag px-[7px] text-[12px] leading-5 text-success">{post.field}</span>
          {isDraft && <span className="rounded-[5px] bg-chip px-[7px] text-[12px] leading-5 text-tertiary">Draft</span>}
        </span>
      </div>
      <Stat icon="/icons/app/medal-dark.svg" label="Active Bid(s)" value={bids} />
      <Stat icon="/icons/app/checkmark-badge-dark.svg" label="Hired" value={post.hired} />
      <Stat icon="/icons/app/calendar-dark.svg" label="Listed" value={timeAgo(post.listedAt)} />
      <div className="max-[90rem]:col-span-full">
        {isDraft ? (
          <Button variant="soft-sm" onClick={onEdit}>
            Continue
          </Button>
        ) : (
          <ButtonLink href={`/company/jobs/${post.id}/bids`} variant="soft-sm">
            View Bid(s)
          </ButtonLink>
        )}
      </div>
      <div className="max-[90rem]:absolute max-[90rem]:top-6 max-[90rem]:right-6">
        <ActionMenu label={`Actions for ${post.title}`} items={menus[post.status]} />
      </div>
    </article>
  );
}
