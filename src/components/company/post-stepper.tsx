import Image from "next/image";

const STEPS = ["Job Details", "Job Description", "Skills & Salary"];

/** Figma "Frame 468" — progress through the three-step job form. */
export function PostStepper({ current }: { current: number }) {
  return (
    <ol className="flex flex-col gap-3 md:flex-row md:items-center md:gap-2">
      {STEPS.map((label, i) => {
        const reached = i <= current;
        return (
          <li
            key={label}
            aria-current={i === current ? "step" : undefined}
            className="flex items-center gap-2"
          >
            {i > 0 && <Image src="/company/step-line.svg" alt="" width={53} height={1} className="max-md:hidden" />}
            <span
              className={`flex items-center gap-2 rounded-lg p-2 ${reached ? "bg-surface shadow-hover" : "md:p-0"} ${
                i === 0 ? "md:w-[214px]" : ""
              }`}
            >
              <span className="relative flex size-[19px] shrink-0 items-center justify-center">
                <Image
                  src={reached ? "/company/step-green.svg" : "/company/step-grey.svg"}
                  alt=""
                  width={19}
                  height={19}
                  className="absolute inset-0"
                />
                <span className="text-trim relative block text-[10px] leading-5 font-medium text-white">{i + 1}</span>
              </span>
              <span
                className={`text-trim block px-1 whitespace-nowrap ${i < current ? "text-body-medium" : "text-body"} ${
                  reached ? "text-primary" : "text-tertiary"
                }`}
              >
                {label}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
