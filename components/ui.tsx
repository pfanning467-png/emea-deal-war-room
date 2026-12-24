import type { ReactNode } from "react";

export type Tone = "ok" | "warn" | "stop";

export const TONE: Record<Tone, string> = {
  ok: "border-ok-line bg-ok-bg/80 text-ok",
  warn: "border-warn-line bg-warn-bg/90 text-warn",
  stop: "border-stop-line bg-stop-bg/90 text-stop",
};

export const card = "rounded-2xl border border-black/[0.07] bg-white shadow-card";
export const primary =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-4 font-medium text-white hover:opacity-85 disabled:opacity-35";
export const secondary =
  "inline-flex h-9 items-center justify-center gap-2 rounded-full border border-black/[0.1] bg-white px-3.5 text-[13px] font-medium hover:bg-well";

export function MicroLabel({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-medium tracking-[0.06em] text-muted uppercase">{children}</p>;
}

export function Chip({ children }: { children: ReactNode }) {
  return <span className="inline-flex shrink-0 items-center rounded-full bg-well px-2.5 py-1 text-[12px] font-medium text-soft">{children}</span>;
}

export function GateBadge({ tone, children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[11px] leading-4 font-medium ${tone ? TONE[tone] : "border-black/[0.07] bg-white/70 text-soft"}`}>
      {children}
    </span>
  );
}
