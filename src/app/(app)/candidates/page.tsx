"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CandidateCard, CandidateMenu, type MenuAction, SmallPhoto, StatusChip } from "@/components/candidates/candidate-bits";
import { CandidateDrawer } from "@/components/candidates/candidate-drawer";
import { Button } from "@/components/ui/button";
import { DotGrid, dotRows } from "@/components/ui/dot-grid";
import { CloseX, Modal } from "@/components/ui/modal";
import { type Candidate, candidateStatus } from "@/lib/candidates";
import { useWorkspace } from "@/lib/workspace";

// Widths are shares of the table so every column fits the page; the last one hugs its menu.
const COLUMNS = [
  { label: "Candidate - Job title", w: "25%", pl: true },
  { label: "Experience", w: "13%" },
  { label: "Location", w: "14%" },
  { label: "Contact", w: "28%" },
  { label: "Status", w: "14%" },
  { label: "Actions", w: "72px" },
]

/** Figma "Frame 845" — confirmation after adding a candidate. */
function AddedModal({ c, onClose }: { c: Candidate; onClose: () => void }) {
  return (
    <Modal labelledBy="cand-added-title" onClose={onClose} dim="dark" className="max-w-[439px] gap-8 p-6 sm:p-10">
      <div className="flex items-start justify-between">
        <span className="relative h-[95px] w-[93px]">
          <DotGrid rows={dotRows("/dashboard/dot-row-light.svg")} rowWidth={100} rowHeight={9} className="inset-0 rounded-xl" />
          <Image src="/dashboard/party-popper.svg" alt="" width={52} height={52} className="absolute top-[21px] left-5" />
        </span>
        <CloseX onClick={onClose} />
      </div>
      <div className="flex flex-col gap-6">
        <h2 id="cand-added-title" className="text-title text-primary">
          Candidate Successfully Added!
        </h2>
        <p className="text-body text-tertiary">
          {c.name} has been added to your candidates list as a {c.title}.
        </p>
      </div>
    </Modal>
  );
}

function ConfirmDelete({ c, onConfirm, onClose }: { c: Candidate; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal labelledBy="cand-delete-title" onClose={onClose} className="max-w-[439px] gap-8 p-6 sm:p-10">
      <div className="flex flex-col gap-4">
        <h2 id="cand-delete-title" className="text-title text-primary">
          Delete {c.name}’s profile?
        </h2>
        <p className="text-body text-tertiary">They’ll be removed from your candidates list.</p>
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="outline-sm" onClick={onClose}>
          Cancel
        </Button>
        <button
          type="button"
          onClick={onConfirm}
          className="flex h-9 items-center rounded-lg bg-[#ca0000] px-3.5 text-button text-white hover:brightness-110"
        >
          Delete Profile
        </button>
      </div>
    </Modal>
  );
}

/** Figma "Candidate Management" — list / grid of the recruiter's candidates. */
export default function CandidatesPage() {
  const router = useRouter();
  const { state, candidates, addCandidate, editCandidate, deleteCandidate, toggleShortlist } = useWorkspace();
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");
  const [drawer, setDrawer] = useState<{ editing?: Candidate } | null>(null);
  const [added, setAdded] = useState<Candidate>();
  const [deleting, setDeleting] = useState<Candidate>();

  const released = state.contracts.flatMap((c) => c.released);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? candidates.filter((c) => `${c.name} ${c.title} ${c.location}`.toLowerCase().includes(q)) : candidates;
  }, [query, candidates]);

  const onAction = (c: Candidate) => (a: MenuAction) => {
    if (a === "edit") setDrawer({ editing: c });
    if (a === "shortlist") toggleShortlist(c.id);
    if (a === "delete") setDeleting(c);
    if (a === "track") {
      const contract = state.contracts.find((k) => k.released.some((p) => p.candidateId === c.id));
      if (contract) router.push(`/contracts/${contract.jobId}`);
    }
  };

  const menu = (c: Candidate, placement?: string) => (
    <CandidateMenu
      status={candidateStatus(c.id, released)}
      shortlisted={state.shortlisted.includes(c.id)}
      onAction={onAction(c)}
      placement={placement}
    />
  );

  return (
    <div className="flex flex-col px-4 py-8 lg:pt-[39px] lg:pr-[45px] lg:pl-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4 lg:ml-[2px]">
          <span className="relative h-[54.25px] w-14 shrink-0">
            <span className="absolute inset-[0_-14.29%_-55.3%_-14.29%]">
              <Image src="/icons/app/candidate-person-lg.svg" alt="" fill />
            </span>
          </span>
          <div className="flex flex-col gap-[26px]">
            <h1 className="text-trim font-display text-[24px] leading-7 font-medium tracking-[-0.1px] text-primary">
              Manage Everything Candidates.
            </h1>
            <p className="text-trim text-[16px] leading-7 tracking-[-0.1px] text-tertiary">Add, manage and track your candidates</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDrawer({})}
          className="mt-0.5 flex h-10 items-center gap-2 rounded-lg bg-brand-gradient px-4 text-button text-white shadow-input hover:brightness-105"
        >
          <Image src="/icons/app/add-white.svg" alt="" width={20} height={20} />
          Add New Candidate
        </button>
      </div>

      <div className="mt-7 flex flex-wrap items-start gap-4 sm:gap-6">
        <div className="flex flex-wrap items-start gap-4 sm:gap-8">
          <label className="flex h-9 w-full items-center gap-2 rounded-lg bg-field px-3 py-1 sm:w-[313px]">
            <Image src="/icons/app/search.svg" alt="" width={15.556} height={15.556} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search candidates"
              className="w-full bg-transparent px-1 text-[14px] leading-6 text-primary outline-none placeholder:text-tertiary"
            />
          </label>
          <button
            type="button"
            title="Filters are coming soon"
            className="flex h-9 items-center gap-2 rounded-lg border border-border-soft bg-surface px-2.5 py-1.5"
          >
            <span className="px-1 text-button tracking-[-0.1px] text-label">Filter search</span>
            <Image src="/icons/app/sliders.svg" alt="" width={20} height={17.499} />
          </button>
        </div>
        <div className="flex h-9 items-center gap-4 rounded-lg border border-border-soft bg-page py-1.5 pr-1 pl-3" role="group" aria-label="Display">
          <span className="text-button tracking-[-0.1px] text-label">Display</span>
          <span className="flex items-center gap-1">
            {(["list", "grid"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                aria-label={v === "list" ? "List view" : "Grid view"}
                onClick={() => setView(v)}
                className={`flex rounded-lg border p-1.5 ${view === v ? "border-border-soft bg-surface" : "border-transparent"}`}
              >
                <Image src={v === "list" ? "/icons/app/list-view.svg" : "/icons/app/grid.svg"} alt="" width={16} height={16} />
              </button>
            ))}
          </span>
        </div>
      </div>

      {view === "list" ? (
        <div className="mt-6 overflow-x-auto pb-[130px]">
          <table className="w-full min-w-[760px] table-fixed border-collapse text-left text-[14px] leading-6 lg:min-w-0 lg:max-w-[1158px] [&_td]:py-2 [&_td]:pr-3 [&_th]:pr-3">
            <thead>
              <tr className="h-8 bg-[#f4f4f4] text-disabled">
                {COLUMNS.map((col) => (
                  <th key={col.label} scope="col" className={`font-normal ${col.pl ? "pl-3" : ""}`} style={{ width: col.w }}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-primary">
              {rows.map((c) => (
                <tr key={c.id} className="h-14">
                  <td className="pl-3">
                    <span className="flex items-center gap-3">
                      <SmallPhoto c={c} />
                      <span className="flex flex-col gap-2.5">
                        <span className="text-trim text-button text-label">{c.name}</span>
                        <span className="text-trim text-caption text-tertiary">{c.title}</span>
                      </span>
                    </span>
                  </td>
                  <td>{c.experience}</td>
                  <td>{c.location}</td>
                  <td>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <a href={`mailto:${c.email}`} className="flex min-w-0 items-center gap-0.5 break-all hover:underline">
                        {c.email}
                        <Image src="/icons/app/arrow-up-right.svg" alt="" width={12} height={12} />
                      </a>
                      <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="whitespace-nowrap hover:underline">
                        {c.phone}
                      </a>
                    </span>
                  </td>
                  <td>
                    <StatusChip status={candidateStatus(c.id, released)} />
                  </td>
                  <td>{menu(c)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="py-10 text-center text-small text-tertiary">No candidates match “{query}”.</p>}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-3 pb-16 sm:grid-cols-2 lg:grid-cols-[repeat(4,281px)]">
          {rows.map((c) => (
            <CandidateCard
              key={c.id}
              c={c}
              status={candidateStatus(c.id, released)}
              menu={menu(c, "top-[24px] right-[-8px]")}
            />
          ))}
        </div>
      )}

      {drawer && (
        <CandidateDrawer
          key={drawer.editing?.id ?? "new"}
          initial={drawer.editing}
          onClose={() => setDrawer(null)}
          onSave={(fields) => {
            if (drawer.editing) {
              editCandidate(drawer.editing.id, fields);
            } else {
              const c: Candidate = {
                id: `c-${Date.now().toString(36)}`,
                ...fields,
                location: fields.location || "—",
                phone: fields.phone || "—",
                experience: "—",
                available: true,
              };
              addCandidate(c);
              setAdded(c);
            }
            setDrawer(null);
          }}
        />
      )}
      {added && <AddedModal c={added} onClose={() => setAdded(undefined)} />}
      {deleting && (
        <ConfirmDelete
          c={deleting}
          onClose={() => setDeleting(undefined)}
          onConfirm={() => {
            deleteCandidate(deleting.id);
            setDeleting(undefined);
          }}
        />
      )}
    </div>
  );
}
