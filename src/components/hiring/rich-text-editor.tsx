"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { escapeHtml, sanitizeHtml } from "@/lib/sanitize-html";
import { LETTER_STYLE } from "./letter-text";

/** Letters are kept in this browser's small storage, so images must be small. */
const MAX_IMAGE_BYTES = 300_000;

const STYLES = [
  ["Normal text", "P"],
  ["Heading 1", "H1"],
  ["Heading 2", "H2"],
] as const;
const ALIGNMENTS = [
  ["Left", "justifyLeft"],
  ["Centre", "justifyCenter"],
  ["Right", "justifyRight"],
] as const;

const icon = (name: string) => `/hiring/editor/${name}.svg`;
const tool = "flex h-7 items-center justify-center gap-0.5 rounded px-1 hover:bg-canvas";

function Tool({ name, title, onClick }: { name: string; title: string; onClick: () => void }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      // Keep the selection in the letter.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={tool}
    >
      {name === "rule" ? (
        <span aria-hidden className="relative block size-5">
          <span className="absolute inset-[46.88%_12.5%] bg-[#212529]" />
        </span>
      ) : (
        <Image src={icon(name)} alt="" width={20} height={20} />
      )}
    </button>
  );
}

/** Dropdown drawn over a native select so it works on touch and with the keyboard. */
function ToolSelect({
  label,
  options,
  onPick,
  children,
}: {
  label: string;
  options: readonly (readonly [string, string])[];
  onPick: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <span className={`relative pl-2 ${tool} focus-within:outline-2 focus-within:outline-accent`}>
      {children}
      <Image src={icon("chevron")} alt="" width={16} height={16} />
      <select
        aria-label={label}
        value=""
        onChange={(e) => onPick(e.target.value)}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      >
        <option value="" disabled>
          {label}
        </option>
        {options.map(([name, value]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
    </span>
  );
}

/**
 * Figma "text-editor". Uses the browser's built-in editing commands, which are
 * deprecated but still supported everywhere. TODO: swap for an editor library.
 */
export function RichTextEditor({
  label,
  initialHtml,
  onChange,
}: {
  label: string;
  /** Read once, when the editor opens. */
  initialHtml: string;
  onChange: (html: string) => void;
}) {
  const area = useRef<HTMLDivElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const start = useRef(initialHtml);
  /** Last cursor position in the letter; toolbar fields take focus away from it. */
  const range = useRef<Range | undefined>(undefined);
  const [link, setLink] = useState<string>();
  const [error, setError] = useState("");

  useEffect(() => {
    if (area.current) area.current.innerHTML = sanitizeHtml(start.current);
    document.execCommand("defaultParagraphSeparator", false, "p");
    const remember = () => {
      const selection = document.getSelection();
      if (selection?.rangeCount && area.current?.contains(selection.anchorNode)) {
        range.current = selection.getRangeAt(0).cloneRange();
      }
    };
    document.addEventListener("selectionchange", remember);
    return () => document.removeEventListener("selectionchange", remember);
  }, []);

  const changed = () => area.current && onChange(area.current.innerHTML);

  const run = (command: string, value?: string) => {
    area.current?.focus();
    const selection = document.getSelection();
    if (range.current && selection) {
      selection.removeAllRanges();
      selection.addRange(range.current);
    }
    document.execCommand(command, false, value);
    changed();
  };

  const addLink = () => {
    const url = link?.trim() ?? "";
    if (!/^https:\/\/\S+$/i.test(url)) return setError("Enter a link starting with https://");
    setError("");
    setLink(undefined);
    if (range.current && !range.current.collapsed) run("createLink", url);
    else run("insertHTML", `<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`);
  };

  const addImage = (file?: File) => {
    if (!file) return;
    if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type)) return setError("Choose a PNG, JPG, GIF or WebP image.");
    if (file.size > MAX_IMAGE_BYTES) return setError("Choose an image smaller than 300 KB.");
    setError("");
    const reader = new FileReader();
    reader.onload = () => run("insertImage", String(reader.result));
    reader.readAsDataURL(file);
  };

  const inlineCode = () => {
    const text = range.current?.toString();
    if (text) run("insertHTML", `<code>${escapeHtml(text)}</code>`);
  };

  return (
    <div className="flex w-full max-w-[715px] flex-col gap-2">
      <div className="overflow-clip rounded-md border border-[#e9ecef] bg-surface focus-within:border-accent">
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-2 p-2">
          <span className="flex gap-0.5">
            <Tool name="undo" title="Undo" onClick={() => run("undo")} />
            <Tool name="redo" title="Redo" onClick={() => run("redo")} />
          </span>
          <ToolSelect label="Text style" options={STYLES} onPick={(v) => run("formatBlock", v)}>
            <span className="text-[14px] leading-[1.4] whitespace-nowrap text-[#212529]">Normal text</span>
          </ToolSelect>
          <ToolSelect label="Alignment" options={ALIGNMENTS} onPick={(v) => run(v)}>
            <Image src={icon("align")} alt="" width={20} height={20} />
          </ToolSelect>
          <label className={`relative pl-2 ${tool} cursor-pointer focus-within:outline-2 focus-within:outline-accent`}>
            <span aria-hidden className="size-5 rounded bg-[#212529]" />
            <Image src={icon("chevron")} alt="" width={16} height={16} />
            <input
              type="color"
              aria-label="Text colour"
              defaultValue="#212529"
              onChange={(e) => run("foreColor", e.target.value)}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </label>
          <span className="flex gap-0.5">
            <Tool name="bold" title="Bold" onClick={() => run("bold")} />
            <Tool name="italic" title="Italic" onClick={() => run("italic")} />
            <Tool name="underline" title="Underline" onClick={() => run("underline")} />
            <Tool name="strike" title="Strikethrough" onClick={() => run("strikeThrough")} />
            <Tool name="inline-code" title="Inline code" onClick={inlineCode} />
            <Tool name="clear" title="Clear formatting" onClick={() => run("removeFormat")} />
          </span>
          <span className="flex gap-0.5">
            <Tool name="bullets" title="Bulleted list" onClick={() => run("insertUnorderedList")} />
            <Tool name="numbers" title="Numbered list" onClick={() => run("insertOrderedList")} />
          </span>
          <span className="flex gap-0.5">
            <Tool name="link" title="Add a link" onClick={() => setLink((l) => (l === undefined ? "https://" : undefined))} />
            <Tool name="image" title="Add an image" onClick={() => imageInput.current?.click()} />
            <Tool name="code" title="Code block" onClick={() => run("formatBlock", "PRE")} />
            <Tool name="quotes" title="Quote" onClick={() => run("formatBlock", "BLOCKQUOTE")} />
            <Tool name="rule" title="Divider" onClick={() => run("insertHorizontalRule")} />
          </span>
        </div>
        {link !== undefined && (
          <div className="flex gap-2 px-4 py-1">
            <input
              autoFocus
              aria-label="Link address"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addLink();
                }
              }}
              className="h-8 min-w-0 flex-1 rounded-md border border-border-control px-2 text-small outline-none focus:border-accent"
            />
            <button type="button" onClick={addLink} className="text-button text-success hover:underline">
              Add link
            </button>
          </div>
        )}
        <input
          ref={imageInput}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            addImage(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <div
          ref={area}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          onInput={changed}
          onPaste={(e) => {
            // Plain text only, so other pages' formatting doesn't come with it.
            e.preventDefault();
            document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
          }}
          onDrop={(e) => e.preventDefault()}
          className={`min-h-[309px] px-4 pt-[54px] pb-4 outline-none ${LETTER_STYLE}`}
        />
      </div>
      {error && (
        <p role="alert" className="text-caption text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
