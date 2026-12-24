"use client";

import { Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { Dropzone, shrinkImage } from "@/components/dropzone";
import { Explainer } from "@/components/explainer";
import { Reinforcement } from "@/components/reinforcement";
import { LineTester, Stage, type Branch } from "@/components/stage";
import { Triage } from "@/components/triage";
import { TONE, secondary } from "@/components/ui";
import { SCENARIOS, getSample, getScenario } from "@/lib/scenarios";
import type { AnalyzeRequest, AnalyzeResponse } from "@/lib/types";

const NOTES: [string, string][] = [
  ["Structured Outputs", "The Responses API returns one strict JSON schema, so the layout holds. The schema fixes the shape of the answer, not its truth, which is why two gates run afterwards."],
  ["Dual-gate firewall", "Gate 1 is fixed phrase rules: instant, repeatable, easy to audit. Gate 2 is a separate model call that judges meaning, so an implied discount is caught without the word. Either gate can block. If gate 2 fails, the model's suggested lines are withheld. Proof text is read from the registry by ID, so no model can write a proof point."],
  ["Zero vanity metrics", "There are no readiness scores or win rates. The momentum bar shows a state, not a measurement. Each coaching point carries a quote, and quotes that can't be found in the pasted text are marked unverified."],
  ["Pre-air error tracking", "Live broadcast teams catch the error before air, because a correction afterwards costs more. This applies the same check to a customer meeting."],
];

export default function Page() {
  const [data, setData] = useState<AnalyzeResponse>(() => getSample("public_sector"));
  const [branch, setBranch] = useState<Branch>("promise");
  const [intake, setIntake] = useState(false);
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [panel, setPanel] = useState<"notes" | "artifact">("notes");
  const dialog = useRef<HTMLDialogElement>(null);

  const openPanel = (next: "notes" | "artifact") => {
    setPanel(next);
    dialog.current?.showModal();
  };

  function show(next: AnalyzeResponse) {
    setData(next);
    setBranch("promise");
    setIntake(false);
    window.scrollTo(0, 0);
  }

  function openIntake() {
    setText("");
    setImage(null);
    setError(null);
    setIntake(true);
  }

  async function analyze(request: AnalyzeRequest) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const body = (await res.json()) as AnalyzeResponse | { error: string };
      if ("error" in body) setError(body.error);
      else show(body);
    } catch {
      setError("The analysis could not be reached. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function addImage(file: File) {
    setError(null);
    try {
      setImage(await shrinkImage(file));
    } catch {
      setError("That image could not be read. Use a PNG, JPEG or WebP.");
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-black/[0.06] bg-[#F9F9FB]/80 backdrop-blur-md">
        <div className="grid min-h-14 grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-4 py-2 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:py-0">
          <h1 className="text-[15px]">EMEA Deal War Room</h1>
          <nav aria-label="Sample deals" className="flex justify-self-start overflow-x-auto rounded-full bg-track p-1 max-lg:order-last max-lg:col-span-2 max-lg:max-w-full">
            {SCENARIOS.map((s) => {
              const active = !intake && data.scenarioId === s.id;
              return (
                <button key={s.id} type="button" aria-pressed={active} onClick={() => show(getSample(s.id))} className={`h-8 shrink-0 rounded-full px-3.5 text-[13px] font-medium ${active ? "bg-white text-ink shadow-sm" : "text-soft hover:text-ink"}`}>
                  {s.short}
                </button>
              );
            })}
          </nav>
          <p className="justify-self-end text-right text-[11px] whitespace-nowrap sm:text-[12px] text-soft">Unofficial Prototype · Dec 2026</p>
        </div>
      </header>

      {intake ? (
        <Dropzone {...{ text, setText, image, setImage, busy, error, setError, analyze, addImage }} onBack={() => setIntake(false)} />
      ) : (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-8 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
            <p className="max-w-[48ch] text-[16px] leading-snug font-medium tracking-[-0.01em]">
              Pre-air error tracking applied to EMEA enterprise deals—blocking unverified claims before they leave the room.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Explainer />
              <button type="button" onClick={openIntake} className={secondary}><Plus size={15} /> Drop your own deal</button>
            </div>
          </div>
          {data.notice && <p role="status" className={`rounded-xl border px-4 py-3 text-[13px] font-medium ${TONE.warn}`}>{data.notice}</p>}

          <Stage result={data.result} branch={branch} onBranch={setBranch} />
          <div className="grid gap-5 md:grid-cols-2">
            <LineTester />
            <Reinforcement slack={data.result.slack_prompt} scenarioId={data.scenarioId} debrief={data.scenarioId && getScenario(data.scenarioId).debrief} />
          </div>
          <Triage result={data.result} />

          <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1 pt-1 text-[13px] text-soft">
            <p>
              {data.mode === "live" ? "Live analysis." : "Fictional sample deal."} Buyer reactions are predictions.{data.scenarioId && " Debrief voice is AI-generated."}
              <br />
              Owner: Paul Fanning. Sources verified Dec 2026. Not affiliated with OpenAI.
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => openPanel("artifact")} className={`${secondary} text-ink`}>View source artifact</button>
              <button type="button" onClick={() => openPanel("notes")} className={`${secondary} text-ink`}>Architecture Notes</button>
            </div>
          </footer>
        </main>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="panel-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[440px] border-l border-black/[0.07] bg-white text-ink backdrop:bg-ink/20"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-black/[0.06] px-5">
            <h2 id="panel-title" className="text-[16px]">{panel === "notes" ? "Architecture Notes" : "Source artifact"}</h2>
            <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="grid size-9 place-items-center rounded-full text-soft hover:bg-well hover:text-ink"><X size={16} /></button>
          </div>
          <div className="overflow-y-auto p-5 text-[14px]">
            {panel === "notes" ? (
              <>
                <ul className="space-y-4">
                  {NOTES.map(([title, body]) => (
                    <li key={title}>
                      <p className="font-semibold">{title}</p>
                      <p className="text-soft">{body}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 border-t border-black/[0.06] pt-4 text-[13px] text-soft">
                  Independent work, not an OpenAI product and not endorsed by OpenAI. Sample deals are fictional. With live analysis on, pasted text, images and checked lines are sent to the OpenAI API, so leave out confidential material.
                </p>
              </>
            ) : (
              <p className="font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap">{data.artifact}</p>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}
