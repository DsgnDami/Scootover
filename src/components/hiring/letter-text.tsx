"use client";

import Image from "next/image";
import type { Letter } from "@/lib/hiring";
import { sanitizeHtml } from "@/lib/sanitize-html";

/** Formatting shared by the editor and the letters it makes. */
export const LETTER_STYLE =
  "break-words text-[14px] leading-[1.5] text-[#212529] [&_a]:text-success [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border-divider [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-canvas [&_code]:px-1 [&_h1]:text-[22px] [&_h1]:font-bold [&_h2]:text-[18px] [&_h2]:leading-[1.25] [&_h2]:font-bold [&_h3]:font-bold [&_hr]:my-3 [&_img]:max-w-full [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:whitespace-pre-wrap [&_pre]:rounded [&_pre]:bg-canvas [&_pre]:p-2 [&_ul]:list-disc [&_ul]:pl-5";

/** A sent letter: its text, or the name of the uploaded file. */
export function LetterText({ letter }: { letter: Pick<Letter, "html" | "fileName"> }) {
  if (letter.html) {
    return <div className={LETTER_STYLE} dangerouslySetInnerHTML={{ __html: sanitizeHtml(letter.html) }} />;
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-body text-primary">
        <Image src="/icons/app/google-doc.svg" alt="" width={16} height={16} />
        <span className="min-w-0 break-all">{letter.fileName}</span>
      </p>
      <p className="text-small text-tertiary">Uploaded files can’t be opened here yet.</p>
    </div>
  );
}
