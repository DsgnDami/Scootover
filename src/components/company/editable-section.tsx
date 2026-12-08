"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** One part of a drafted post. The pencil swaps the text for an editor; lists use one line per bullet. */
export function EditableSection<T extends string | string[]>({
  title,
  value,
  onSave,
  children,
}: {
  title: string;
  value: T;
  onSave: (value: T) => void;
  children?: React.ReactNode;
}) {
  const [text, setText] = useState<string>();
  const editing = text !== undefined;
  const isList = Array.isArray(value);

  const save = () => {
    if (!text?.trim()) return;
    const next = isList
      ? text
          .split("\n")
          .map((line) => line.replace(/^\s*[•*-]\s*/, "").trim())
          .filter(Boolean)
      : text.trim();
    onSave(next as T);
    setText(undefined);
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <h3 className="text-trim text-body-medium text-primary">{title}</h3>
          {editing ? (
            <div className="flex flex-col items-start gap-3">
              <textarea
                autoFocus
                aria-label={title}
                rows={isList ? Math.max(4, value.length + 1) : 5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full rounded-[10px] border border-border-input bg-surface px-4 py-2.5 text-small text-tertiary shadow-input outline-none focus:border-accent"
              />
              {isList && <p className="text-caption text-placeholder">One point per line.</p>}
              <div className="flex gap-3">
                <Button variant="primary-sm" disabled={!text.trim()} onClick={save}>
                  Save
                </Button>
                <Button variant="outline-sm" onClick={() => setText(undefined)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : isList ? (
            <ul className="text-trim text-small text-tertiary">
              {value.map((item, i) => (
                <li key={i} className="pl-1 before:mr-1 before:content-['•']">
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-trim max-w-[562px] text-small text-tertiary">{value}</p>
          )}
        </div>
        {!editing && (
          <button
            type="button"
            aria-label={`Edit ${title}`}
            onClick={() => setText(isList ? value.join("\n") : value)}
            className="flex size-7 shrink-0 items-center justify-center rounded-[3.92px] bg-selected hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Image src="/icons/app/edit-sm.svg" alt="" width={14} height={14} />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}
