import Image from "next/image";
import { agreementClauses, longDate, type Signature } from "@/lib/contracts";
import type { Signed } from "@/lib/company";
import type { JobListing } from "@/lib/jobs";

const Blank = () => <span aria-hidden>____________________________</span>;

/** How a signature renders on the document. */
function SignatureMark({ signature }: { signature: Signature }) {
  if (signature.kind === "typed") {
    return <span className="font-[cursive] text-[18px] leading-[18px] text-primary italic">{signature.name}</span>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- data URL from the signature pad
    <img src={signature.dataUrl} alt="Signature" className="inline-block h-[34px] w-auto align-middle" />
  );
}

/** Figma "A4 - 1" — the Scootover recruitment services agreement. */
export function Agreement({
  job,
  amount,
  recruiter,
  badge,
  companySigned,
  recruiterSigned,
}: {
  job: JobListing;
  amount: number;
  recruiter: string;
  /** The other side's name, once they've signed. */
  badge?: string;
  /** Sample companies sign with an image, so they only have a date. */
  companySigned?: Pick<Signed, "signedAt"> & Partial<Signed>;
  recruiterSigned?: Signed;
}) {
  const { intro, clauses } = agreementClauses(job, recruiter, amount);
  const company = job.company.name;

  return (
    <article className="relative w-full max-w-[695px] bg-surface px-6 pt-16 pb-12 shadow-[0px_0px_20px_8px_rgba(121,215,91,0.05)] sm:px-[94px] sm:pt-[76px]">
      {badge && (
        <span className="absolute top-2 right-2 flex items-center gap-2 rounded-[2px] border-[0.5px] border-[rgba(3,188,112,0.08)] bg-accent p-2 text-[14px] leading-6 text-white shadow-[inset_0px_0px_2px_0px_rgba(3,188,112,0.2)]">
          Signed by {badge}
          <Image src="/icons/app/check-circle-white.svg" alt="" width={14} height={14} />
        </span>
      )}

      <h2 className="text-[20px] leading-5 font-semibold tracking-[-0.1px] text-ink">RECRUITMENT SERVICES AGREEMENT</h2>

      <div className="mt-[30px] flex max-w-[543px] flex-col gap-[18px] text-[14px] leading-[18px] tracking-[-0.1px] text-tertiary">
        <p className="pt-[18px] pl-[3px] font-medium text-primary">
          Job Title: {job.title}
          <br />
          Company Name: {company}
          <br />
          Bid Amount: {job.currency}
          {amount.toLocaleString("en-IE")}
        </p>
        <p>{intro}</p>
        {clauses.map((c) => (
          <p key={c}>{c}</p>
        ))}
        <p>
          Recruiter:
          <br />
          Name: {recruiterSigned ? recruiter : <Blank />}
          <br />
          <span className="inline-flex items-center gap-1">
            Signature: {recruiterSigned ? <SignatureMark signature={recruiterSigned.signature} /> : <Blank />}
          </span>
          <br />
          Date: {recruiterSigned ? longDate(recruiterSigned.signedAt) : <Blank />}
        </p>
        <p>
          Company: {company}
          <br />
          Name: {companySigned ? company : <Blank />}
          <br />
          <span className="inline-flex items-center gap-1">
            Signature:
            {!companySigned ? (
              <Blank />
            ) : job.company.signature ? (
              <span className="relative inline-block h-[34px] w-20 overflow-hidden align-middle">
                {/* Company's signature, cropped from the export as in Figma "image 93" */}
                <Image
                  src={job.company.signature}
                  alt={`${company} signature`}
                  width={80}
                  height={80}
                  className="absolute top-[-62.12%] left-[-0.21%] h-[234.85%] w-[100.41%] max-w-none"
                />
              </span>
            ) : (
              <SignatureMark signature={companySigned.signature ?? { kind: "typed", name: company }} />
            )}
          </span>
          <br />
          Date: {companySigned ? longDate(companySigned.signedAt) : <Blank />}
        </p>
      </div>
    </article>
  );
}
