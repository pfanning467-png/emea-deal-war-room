"use client";

import { CirclePlay, X } from "lucide-react";
import { useRef, useState } from "react";

export function Explainer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  function show() {
    setOpen(true);
    dialog.current?.showModal();
  }

  return (
    <>
      <button type="button" onClick={show} className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#E5C100] bg-[#FFDD33] px-4 text-[14px] font-semibold text-ink shadow-sm hover:bg-[#FFD000]">
        <CirclePlay size={17} /> Watch the 6-minute explainer
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="explainer-title"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(960px,calc(100vw-24px))] max-w-none overflow-hidden rounded-2xl border border-black/[0.07] bg-white text-ink shadow-card backdrop:bg-ink/50"
      >
        <div className="flex items-center justify-between gap-3 py-2 pr-2 pl-5">
          <h2 id="explainer-title" className="text-[15px]">EMEA Deal War Room, by Paul Fanning</h2>
          <button type="button" aria-label="Close video" onClick={() => dialog.current?.close()} className="grid size-10 shrink-0 place-items-center rounded-full text-soft hover:bg-well hover:text-ink">
            <X size={17} />
          </button>
        </div>
        {open && (
          <video controls autoPlay playsInline poster="/video/explainer-poster.jpg" src="/video/explainer.mp4" className="block aspect-video w-full bg-ink">
            Your browser can&apos;t play this video.
          </video>
        )}
        <p className="px-5 py-3 text-[13px] text-soft">Narration and visuals are AI-generated from Paul&apos;s project notes. Unofficial prototype, fictional deals.</p>
      </dialog>
    </>
  );
}
