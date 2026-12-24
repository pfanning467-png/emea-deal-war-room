"use client";

import { ArrowRight, ImagePlus } from "lucide-react";
import { useRef, useState } from "react";
import type { AnalyzeRequest } from "@/lib/types";
import { TONE, primary, secondary } from "./ui";

export async function shrinkImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

interface DropzoneProps {
  text: string;
  setText: (value: string) => void;
  image: string | null;
  setImage: (value: string | null) => void;
  busy: boolean;
  error: string | null;
  setError: (value: string | null) => void;
  analyze: (request: AnalyzeRequest) => Promise<void>;
  addImage: (file: File) => Promise<void>;
  onBack: () => void;
}

export function Dropzone({ text, setText, image, setImage, busy, error, setError, analyze, addImage, onBack }: DropzoneProps) {
  const [over, setOver] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const ready = Boolean(text.trim() || image) && !busy;

  const takeFiles = (files: FileList): boolean => {
    const file = files[0];
    if (!file) return false;
    if (file.type.startsWith("image/")) void addImage(file);
    else setError("Only screenshots can be dropped. Paste text or a voice-note transcript instead.");
    return true;
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-5 px-4 py-8 sm:px-6">
      <p className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-balance">
        Drop a stalled EMEA deal artifact—email, RFQ snippet, or voice note. Fork the upcoming meeting before you step into the room.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) void analyze({ artifactText: text, ...(image && { imageBase64: image }) });
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          setOver(false);
          if (takeFiles(e.dataTransfer.files)) e.preventDefault();
        }}
        className={`rounded-2xl border bg-white shadow-card transition-all duration-200 ease-out focus-within:border-black/25 focus-within:shadow-sm ${over ? "border-black/25" : "border-black/[0.1]"}`}
      >
        <textarea
          id="artifact"
          aria-label="Deal artifact"
          value={text}
          maxLength={20000}
          onChange={(e) => setText(e.target.value)}
          onPaste={(e) => takeFiles(e.clipboardData.files) && e.preventDefault()}
          placeholder="Paste an email thread, RFQ text or voice-note transcript. Drop or paste a screenshot."
          className="block h-52 w-full resize-none bg-transparent p-5 text-[16px] leading-relaxed outline-none placeholder:text-muted sm:text-[14px]"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 p-3">
          {image ? (
            <div className="flex items-center gap-2">
              <img src={image} alt="Attached screenshot" className="h-10 w-16 rounded-lg border border-black/[0.07] object-cover" />
              <button type="button" onClick={() => setImage(null)} className="px-1 py-2 text-soft hover:text-ink">
                Remove image
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => picker.current?.click()} className={secondary}>
              <ImagePlus size={16} /> Add screenshot
            </button>
          )}
          <input
            ref={picker}
            id="screenshot"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-label="Screenshot"
            hidden
            onChange={(e) => {
              if (e.target.files) takeFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button type="submit" disabled={!ready} className={primary}>
            {busy ? "Analyzing…" : "Analyze & Fork Next Meeting"} <ArrowRight size={16} />
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className={`rounded-xl border px-4 py-3 text-[13px] ${TONE.stop}`}>
          {error}
        </p>
      )}

      <button type="button" onClick={onBack} className="self-start py-2 text-[13px] font-medium text-soft hover:text-ink">
        Back to the sample deals
      </button>
    </main>
  );
}
