"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useFirstName } from "@/components/app/topbar";
import { InfoNote, Modal } from "@/components/ui/modal";
import type { Signature } from "@/lib/contracts";
import type { JobListing } from "@/lib/jobs";
import { useOnboarding } from "@/lib/onboarding";
import { type Contract, useWorkspace } from "@/lib/workspace";
import { Agreement } from "./agreement";
import { ContractHeader } from "./contract-header";
import { SignPanel } from "./sign-panel";
import { SignatureDialog } from "./signature-dialog";

/** Figma frame B6 "Frame 845" — confirmation once signed. Dismisses itself. */
function SignedToast({ onDone }: { onDone: () => void }) {
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const t = setTimeout(() => done.current(), 2200);
    return () => clearTimeout(t);
  }, []);
  return (
    <Modal labelledBy="signed-title" onClose={onDone} dim="dark" className="max-w-[473px] p-6 sm:p-10">
      <div role="status" className="flex items-center gap-8">
        <Image src="/dashboard/party-popper.svg" alt="" width={52} height={52} />
        <p id="signed-title" className="text-title text-primary">
          All set! You’ve signed the contract
        </p>
      </div>
    </Modal>
  );
}

/** Figma frames B3–B6 — review the agreement and sign it. */
export function ContractSigning({
  job,
  contract,
  onSigned,
}: {
  job: JobListing;
  contract: Contract;
  onSigned: () => void;
}) {
  const { signContract, companyBidFor } = useWorkspace();
  // Sample companies sign as soon as they accept; companies on ScootOver sign for themselves.
  const companyBid = companyBidFor(job.id);
  const companySigned = companyBid ? companyBid.companySigned : { signedAt: contract.acceptedAt };
  const { state: onboarding } = useOnboarding();
  const firstName = useFirstName();
  const recruiter = onboarding.linkedIn?.fullName ?? onboarding.displayName ?? firstName;
  // The recruiter opens the signature pad themselves; nothing pops up on arrival.
  const [dialog, setDialog] = useState<"sign" | "done" | null>(null);
  const [pending, setPending] = useState<{ signature: Signature; signedAt: string }>();

  return (
    <div className="flex flex-col gap-[55px] px-4 py-8 lg:px-[85px] lg:pt-[85px]">
      <ContractHeader job={job} backHref="/contracts" />

      <div className="flex flex-col-reverse gap-8 lg:flex-row lg:items-start lg:gap-[55px]">
        <Agreement
          job={job}
          amount={contract.amount}
          recruiter={recruiter}
          badge={companySigned && job.company.name}
          companySigned={companySigned}
          recruiterSigned={pending}
        />

        <SignPanel onSign={() => setDialog("sign")}>
          <InfoNote>
            <p className="leading-6">
              Read the agreement first. It protects you and {job.company.name}.{" "}
              {companySigned ? `${job.company.name} has already signed.` : `${job.company.name} signs it too.`} Sign
              whenever you’re ready.
            </p>
          </InfoNote>
        </SignPanel>
      </div>

      {dialog === "sign" && (
        <SignatureDialog
          defaultName={recruiter === "there" ? "" : recruiter}
          onClose={() => setDialog(null)}
          onSign={(signature, signedAt) => {
            setPending({ signature, signedAt });
            setDialog("done");
          }}
        />
      )}
      {dialog === "done" && pending && (
        <SignedToast
          onDone={() => {
            signContract(job.id, pending.signature, pending.signedAt);
            onSigned();
          }}
        />
      )}
    </div>
  );
}
