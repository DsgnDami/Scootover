"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ContractSignedDialog, PaymentDialog, PaymentSuccess } from "@/components/company/payment-dialogs";
import { PostHeader } from "@/components/company/post-header";
import { useRecruiter } from "@/components/company/recruiter-summary";
import { Agreement } from "@/components/contracts/agreement";
import { SignPanel } from "@/components/contracts/sign-panel";
import { SignatureDialog } from "@/components/contracts/signature-dialog";
import { Button } from "@/components/ui/button";
import { InfoNote, Modal } from "@/components/ui/modal";
import { ScootyHeader } from "@/components/ui/scooty-dialogs";
import { isPaymentDue, type PostBid, useCompany } from "@/lib/company";
import { formatMoney } from "@/lib/job-posts";
import type { JobListing } from "@/lib/jobs";
import { useJobs } from "@/lib/use-jobs";

/** Figma frame 378 "Frame 911" — why the company needs to sign. */
function SignIntro({
  recruiter,
  recruiterSigned,
  onSign,
  onClose,
}: {
  recruiter: string;
  recruiterSigned: boolean;
  onSign: () => void;
  onClose: () => void;
}) {
  return (
    <Modal labelledBy="sign-intro-title" onClose={onClose} dim="dark" className="max-w-[439px] gap-8 p-6 sm:p-10">
      <ScootyHeader onClose={onClose} />
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-6">
          <h2 id="sign-intro-title" className="text-trim text-title text-primary">
            Awesome! Before we move forward
          </h2>
          <p className="text-trim text-body text-tertiary">
            We need to make sure the Scootover Contract is signed. This contract protects both you and the recruiter.{" "}
            {recruiterSigned
              ? `${recruiter} has already signed theirs, now it’s your turn!`
              : `${recruiter} will be asked to sign too.`}
          </p>
        </div>
        <InfoNote>
          <p className="text-trim leading-6">
            It’s a standard agreement that ensures smooth collaboration. Let’s get you started!
          </p>
        </InfoNote>
      </div>
      <div className="flex justify-end">
        <Button variant="primary-sm" onClick={onSign}>
          Sign Contract
        </Button>
      </div>
    </Modal>
  );
}

type Dialog = "intro" | "sign" | "signed" | "pay" | "paid";

/** Figma frames 363, 378–382, 399 and 401 — sign the agreement, then pay into escrow. */
function CompanyContract({ job, bid }: { job: JobListing; bid: PostBid }) {
  const router = useRouter();
  const { state, signBid, payBid } = useCompany();
  const { name } = useRecruiter(bid.recruiter);
  const paymentDue = isPaymentDue(bid);
  const [dialog, setDialog] = useState<Dialog | undefined>(
    !bid.companySigned ? "intro" : paymentDue ? "signed" : undefined,
  );
  const bidsHref = `/company/jobs/${bid.postId}/bids`;
  const close = () => setDialog(undefined);

  return (
    <div className="flex flex-col gap-[60px] px-4 py-8 lg:px-[85px] lg:pt-[81px]">
      <PostHeader title={job.title} backHref={bidsHref} />

      <div className="flex flex-col-reverse gap-8 lg:flex-row lg:items-start lg:gap-[55px]">
        <Agreement
          job={job}
          amount={bid.amount}
          recruiter={name}
          badge={bid.recruiterSigned && name}
          companySigned={bid.companySigned}
          recruiterSigned={bid.recruiterSigned}
        />
        {!bid.companySigned ? (
          <SignPanel compact onSign={() => setDialog("sign")} />
        ) : paymentDue ? (
          <SignPanel compact title="Both sides have signed">
            <p className="text-small text-tertiary">
              Pay {formatMoney(job.currency, bid.amount)} into escrow to activate the agreement. It’s released once your
              hire is made.
            </p>
            <Button variant="primary-md" onClick={() => setDialog("pay")}>
              <Image src="/bids/pay-coin.svg" alt="" width={16} height={16} />
              Make Payment
            </Button>
          </SignPanel>
        ) : bid.payment ? (
          <SignPanel compact title="Agreement active">
            <p className="text-small text-tertiary">
              {formatMoney(job.currency, bid.amount)} is in escrow. {name} can now submit candidates.
            </p>
          </SignPanel>
        ) : (
          <SignPanel compact title="You’ve signed">
            <p className="text-small text-tertiary">
              We’re waiting for {name} to sign. You can make the payment once they have.
            </p>
          </SignPanel>
        )}
      </div>

      {dialog === "intro" && (
        <SignIntro
          recruiter={name}
          recruiterSigned={!!bid.recruiterSigned}
          onSign={() => setDialog("sign")}
          onClose={close}
        />
      )}
      {dialog === "sign" && (
        <SignatureDialog
          defaultName={job.company.name}
          onClose={close}
          onSign={(signature, signedAt) => {
            signBid(bid.postId, bid.recruiter, "company", { signature, signedAt });
            setDialog("signed");
          }}
        />
      )}
      {dialog === "signed" && (
        <ContractSignedDialog
          recruiter={name}
          amount={formatMoney(job.currency, bid.amount)}
          paymentDue={paymentDue}
          onPay={() => setDialog("pay")}
          onClose={close}
        />
      )}
      {dialog === "pay" && (
        <PaymentDialog
          amount={bid.amount}
          currency={job.currency}
          wallet={state.wallet}
          onPay={(method) => {
            payBid(bid.postId, bid.recruiter, method);
            setDialog("paid");
          }}
          onClose={close}
        />
      )}
      {dialog === "paid" && <PaymentSuccess onDone={() => router.push("/company/contracts")} />}
    </div>
  );
}

export default function CompanyContractPage() {
  const { postId } = useParams<{ postId: string }>();
  const { state, ready, bids } = useCompany();
  const { findJob } = useJobs();

  if (!ready) return null;

  const job = state.posts.some((p) => p.id === postId) ? findJob(postId) : undefined;
  const bid = bids.find((b) => b.postId === postId && b.status === "accepted");
  if (!job || !bid) {
    return (
      <div className="flex flex-col items-start gap-4 p-10">
        <p className="text-title text-primary">Contract not found</p>
        <Link href="/company/jobs" className="text-success underline">
          Back to My Jobs
        </Link>
      </div>
    );
  }
  return <CompanyContract job={job} bid={bid} />;
}
