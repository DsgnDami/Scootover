"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CloseX, Modal } from "@/components/ui/modal";
import { parseDayMonthYear, type Signature } from "@/lib/contracts";

type Mode = "type" | "draw" | "upload";

/** Freehand signature pad. Reports a PNG data URL after each stroke. */
function DrawPad({ onChange }: { onChange: (dataUrl: string | undefined) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * ratio;
    c.height = c.offsetHeight * ratio;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#191919";
  }, []);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <div className="relative h-[75px] w-full">
      <canvas
        ref={canvas}
        aria-label="Draw your signature"
        className="size-full touch-none rounded-xl border border-border-input bg-surface shadow-input"
        onPointerDown={(e) => {
          const ctx = e.currentTarget.getContext("2d");
          if (!ctx) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = true;
          ctx.beginPath();
          ctx.moveTo(...point(e));
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = e.currentTarget.getContext("2d");
          ctx?.lineTo(...point(e));
          ctx?.stroke();
        }}
        onPointerUp={(e) => {
          drawing.current = false;
          setEmpty(false);
          onChange(e.currentTarget.toDataURL("image/png"));
        }}
      />
      {!empty && (
        <button
          type="button"
          className="absolute top-2 right-3 text-caption text-tertiary hover:text-primary"
          onClick={() => {
            const c = canvas.current;
            c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
            setEmpty(true);
            onChange(undefined);
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
}

/** Figma "Component 23" (frames B6) — type, draw or upload a signature, date it and consent. */
export function SignatureDialog({
  defaultName,
  onSign,
  onClose,
}: {
  defaultName: string;
  onSign: (signature: Signature, signedAt: string) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<Mode>("type");
  const [typed, setTyped] = useState(defaultName);
  const [image, setImage] = useState<{ dataUrl: string; source: "draw" | "upload" }>();
  const [date, setDate] = useState("");
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState(false);

  const signedAt = parseDayMonthYear(date);
  const signature: Signature | undefined =
    mode === "type"
      ? typed.trim()
        ? { kind: "typed", name: typed.trim() }
        : undefined
      : image && image.source === mode
        ? { kind: "image", ...image }
        : undefined;
  const ready = Boolean(signature && signedAt && consent);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage({ dataUrl: String(reader.result), source: "upload" });
    reader.readAsDataURL(file);
  };

  const tab = (m: Mode, label: string) => (
    <button
      key={m}
      type="button"
      role="tab"
      aria-selected={mode === m}
      onClick={() => setMode(m)}
      className={`flex h-9 items-center rounded-lg px-3.5 py-2 text-[14px] text-success ${
        mode === m
          ? "bg-selected leading-5 font-medium shadow-input"
          : "border border-border-accent leading-6 shadow-[0px_1px_1px_rgba(16,24,40,0.05)] hover:bg-mint-light"
      }`}
    >
      {label}
    </button>
  );

  return (
    <Modal labelledBy="signature-title" onClose={onClose} dim="dark" className="max-w-[444px] rounded-2xl p-6 sm:p-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (signature && signedAt && consent) onSign(signature, signedAt);
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <h2 id="signature-title" className="flex items-center gap-2 text-title text-primary">
              <Image src="/icons/app/signature.svg" alt="" width={24} height={24} />
              Add your signature
            </h2>
            <CloseX onClick={onClose} />
          </div>

          <div className="flex flex-col gap-4">
            <div role="tablist" aria-label="Signature method" className="flex gap-4">
              {tab("type", "Type")}
              {tab("draw", "Draw")}
              {tab("upload", "Upload")}
            </div>

            {mode === "type" && (
              <input
                aria-label="Type your full name"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                className="h-[75px] w-full rounded-xl border border-border-input bg-surface px-4 pb-8 text-[14px] leading-6 text-primary shadow-input outline-none focus:border-accent"
              />
            )}
            {mode === "draw" && <DrawPad onChange={(d) => setImage(d ? { dataUrl: d, source: "draw" } : undefined)} />}
            {mode === "upload" && (
              <label className="flex h-[75px] w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed border-accent bg-selected px-4 text-[14px] text-success">
                {image?.source === "upload" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
                  <img src={image.dataUrl} alt="Uploaded signature" className="max-h-[59px] w-auto" />
                ) : (
                  <>
                    <Image src="/icons/upload.svg" alt="" width={16} height={16.6154} />
                    Upload an image of your signature (.png, .jpg)
                  </>
                )}
                <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={onUpload} />
              </label>
            )}

            <div className="flex flex-col gap-3">
              <label htmlFor="sign-date" className="text-small text-value">
                Enter today’s date
              </label>
              <input
                id="sign-date"
                inputMode="numeric"
                placeholder="DD/MM/YYYY"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-invalid={touched && !signedAt}
                className="h-12 w-full rounded-[10px] border border-border-control bg-surface px-4 text-[14px] leading-6 text-primary shadow-control outline-none placeholder:text-placeholder focus:border-accent aria-invalid:border-red-400"
              />
              {touched && !signedAt && <p className="text-caption text-red-600">Enter a valid date as DD/MM/YYYY.</p>}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-8">
          <label className="flex w-full cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="relative mt-px flex size-4 shrink-0 items-center justify-center rounded-[3.84px] border-[0.64px] border-strong bg-surface peer-focus-visible:outline-2 peer-focus-visible:outline-accent"
            >
              {consent && <Image src="/icons/app/check-box.svg" alt="" width={11} height={11} />}
            </span>
            <span className="text-caption text-ink">
              By clicking, I confirm and consent to use of my electronic signature to sign this document and I
              acknowledge that it’s legally binding.
            </span>
          </label>
          <Button type="submit" variant="primary-sm" disabled={!ready && touched}>
            Sign Contract
          </Button>
        </div>
      </form>
    </Modal>
  );
}
