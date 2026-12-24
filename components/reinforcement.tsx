"use client";

import { Check, Copy, Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import type { ScenarioId } from "@/lib/types";
import { MicroLabel, card, secondary } from "./ui";

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }
  return (
    <button type="button" onClick={copy} className={`${secondary} text-ink`}>
      {state === "done" ? <Check size={14} className="text-ok" /> : <Copy size={14} />}
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Select and copy" : "Copy for Slack"}</span>
    </button>
  );
}

export function Reinforcement({ slack, scenarioId, debrief }: { slack: string; scenarioId: ScenarioId | null; debrief: string | null }) {
  return (
    <section aria-labelledby="manager" className={`${card} flex flex-col gap-4 p-5 sm:p-6`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <MicroLabel>Manager debrief</MicroLabel>
          <h2 id="manager" className="mt-1 text-[17px]">Coach the rep before the call</h2>
        </div>
        <CopyButton text={slack} />
      </div>
      {scenarioId && debrief && <AudioBar key={scenarioId} id={scenarioId} transcript={debrief} />}
      <p className="text-soft">{slack}</p>
    </section>
  );
}

const clock = (seconds: number) => `0:${String(Math.floor(seconds)).padStart(2, "0")}`;

function AudioBar({ id, transcript }: { id: ScenarioId; transcript: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [progress, setProgress] = useState({ time: 0, share: 0 });

  async function toggle() {
    const el = audio.current;
    if (!el) return;
    if (playing) return el.pause();
    try {
      await el.play();
    } catch {
      setFailed(true);
    }
  }

  return (
    <div>
      <button type="button" onClick={toggle} className="flex h-12 w-full items-center gap-3 rounded-full bg-well pr-5 pl-1.5 text-left hover:bg-track">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white">
          {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="translate-x-px" />}
        </span>
        <span className="shrink-0 text-[13px] font-medium">{playing ? "Pause" : "Play 15s Debrief"}</span>
        <span aria-hidden className="h-0.5 flex-1 overflow-hidden rounded-full bg-black/10">
          <span className="block h-full bg-ink transition-[width] duration-200 ease-linear" style={{ width: `${progress.share * 100}%` }} />
        </span>
        <span aria-hidden className="font-mono text-[12px] text-soft">{clock(progress.time)}</span>
      </button>
      {(playing || failed) && <p className="reveal mt-3 rounded-xl bg-well px-4 py-3 text-[13px] text-soft">{transcript}</p>}
      <audio
        ref={audio}
        src={`/audio/${id}.mp3`}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setProgress({ time: 0, share: 0 });
        }}
        onTimeUpdate={(e) => {
          const { currentTime, duration } = e.currentTarget;
          setProgress({ time: currentTime, share: duration ? currentTime / duration : 0 });
        }}
      />
    </div>
  );
}
