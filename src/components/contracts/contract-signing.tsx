"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useFirstName } from "@/components/app/topbar";
import { Button } from "@/components/ui/button";
import { CloseX, InfoNote, Modal } from "@/components/ui/modal";
import type { Signature } from "@/lib/contracts";
import type { JobListing } from "@/lib/jobs";
import { useOnboarding } from "@/lib/onboarding";
import { type Contract, useWorkspace } from "@/lib/workspace";
import { Agreement } from "./agreement";
import { ContractHeader } from "./contract-header";
import { SignPanel } from "./sign-panel";
import { SignatureDialog } from "./signature-dialog";

/** Figma frame B3 "Frame 845" — why the recruiter needs to sign. */
function SignIntroModal({
  company,
  companySigned,
  onSign,
  onClose,
}: {
  company: string;
  companySigned: boolean; onSign: () => void; onClose: () => void }) {
  return (
    <Modal labelledBy="sign-intro-title" onClose={onClose} className="max-w-[439px] gap-8 p-6 sm:p-10">
      <div className="flex items-start justify-between gap-4">
        <h2 id="sign-intro-title" className="text-title text-primary">
          Awesome! Before we move forward
        </h2>
        <CloseX onClick={onClose} />
      </div>
      <div className="flex flex-col gap-8">
        <p className="text-body text-tertiary">
          We need to make sure the Scootover Contract is signed. This contract protects both you and the company.{" "}
          {companySigned ? `${company} has already signed theirs, now it’s your turn!` : `${company} will sign it too.`}
        </p>
        <InfoNote>
          <p className="leading-6">It’s a standard agreement that ensures smooth collaboration. Let’s get you started!</p>
        </InfoNote>
      </div>
      <div className="flex items-center justify-between">
        <Button variant="outline-sm" className="opacity-50 hover:opacity-100" onClick={onClose}>
          Complete Later
        </Button>
        <Button variant="primary-sm" onClick={onSign}>
          Sign Contract
        </Button>
      </div>
    </Modal>
  );
}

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
  const { updateContract, signContract, companyBidFor } = useWorkspace();
  // Sample companies sign as soon as they accept; companies on ScootOver sign for themselves.
  const companyBid = companyBidFor(job.id);
  const companySigned = companyBid ? companyBid.companySigned : { signedAt: contract.acceptedAt };
  const { state: onboarding } = useOnboarding();
  const firstName = useFirstName();
  const recruiter = onboarding.linkedIn?.fullName ?? onboarding.displayName ?? firstName;
  const [dialog, setDialog] = useState<"intro" | "sign" | "done" | null>(contract.introSeen ? null : "intro");
  const [pending, setPending] = useState<{ signature: Signature; signedAt: string }>();

  const closeIntro = () => {
    updateContract(job.id, { introSeen: true });
    setDialog(null);
  };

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

        <SignPanel onSign={() => setDialog("sign")} />
      </div>

      {dialog === "intro" && (
        <SignIntroModal
          company={job.company.name}
          companySigned={!!companySigned}
          onClose={closeIntro}
          onSign={() => {
            updateContract(job.id, { introSeen: true });
            setDialog("sign");
          }}
        />
      )}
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
