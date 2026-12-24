"use client";

import { ArrowRight, ArrowUp, CircleAlert, CircleCheck, ShieldX } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { CheckResponse, GateReport, WarRoom } from "@/lib/types";
import { CopyButton } from "./reinforcement";
import { GateBadge, MicroLabel, TONE, card, primary, type Tone } from "./ui";

export type Branch = "pitch" | "promise" | "ask";

const ORDER: Branch[] = ["pitch", "promise", "ask"];

const BAR: Record<Branch, { width: string; fill: string; text: string; state: string }> = {
  pitch: { width: "14%", fill: "bg-warn", text: "text-warn", state: "Deal stalls" },
  promise: { width: "30%", fill: "bg-stop", text: "text-stop", state: "Claim blocked" },
  ask: { width: "100%", fill: "bg-ok", text: "text-ok", state: "Champion unlocked" },
};

export function Stage({ result, branch, onBranch }: { result: WarRoom; branch: Branch; onBranch: (branch: Branch) => void }) {
  const bar = BAR[branch];
  const names: Record<Branch, string> = {
    pitch: "Pitch features",
    promise: result.unverified_promise.label,
    ask: "Ask the discovery question",
  };

  return (
    <section aria-label="Meeting fork" className={`${card} p-5 sm:p-6`}>
      <h2 className="mb-4 text-[20px] leading-tight">What happens if I say this?</h2>

      <div role="group" aria-label="Opening move" className="relative grid grid-cols-3 rounded-full bg-track p-1">
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 w-[calc((100%-8px)/3)] rounded-full bg-ink shadow-sm transition-all duration-200 ease-out"
          style={{ transform: `translateX(${ORDER.indexOf(branch) * 100}%)` }}
        />
        {ORDER.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={branch === id}
            onClick={() => onBranch(id)}
            className={`relative min-h-11 rounded-full px-2 text-[13px] leading-tight font-medium sm:text-[14px] ${branch === id ? "text-white" : "text-soft hover:text-ink"}`}
          >
            {names[id]}
          </button>
        ))}
      </div>

      <div className="mt-5 mb-4">
        <div className="mb-2 flex items-center justify-between">
          <MicroLabel>Deal state</MicroLabel>
          <span role="status" className={`text-[13px] font-semibold ${bar.text}`}>{bar.state}</span>
        </div>
        <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-track">
          <div className={`h-full rounded-full transition-all duration-200 ease-out ${bar.fill}`} style={{ width: bar.width }} />
        </div>
      </div>

      <div key={branch} className={`reveal grid gap-4 ${branch === "ask" ? "" : "md:grid-cols-2"}`}>
        {branch === "pitch" && <Pitch result={result} />}
        {branch === "promise" && <Blocked result={result} />}
        <Winning result={result} full={branch === "ask"} onAsk={() => onBranch("ask")} />
      </div>
    </section>
  );
}

const callout = "flex flex-col gap-3 rounded-xl border p-5";
const verdict = "flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em]";

function Pitch({ result: { status_quo: b } }: { result: WarRoom }) {
  return (
    <div className={`${callout} ${TONE.warn}`}>
      <p className={verdict}><CircleAlert size={19} /> Deal stalls</p>
      <p className="text-[16px] leading-snug font-medium text-ink">&ldquo;{b.buyer_reaction}&rdquo;</p>
      <p className="text-[13px] text-soft">Predicted buyer reaction. You: {b.opening_move}</p>
      <p className="mt-auto text-[13px] font-medium">{b.outcome}</p>
    </div>
  );
}

function escalationBadge(gates: GateReport): string {
  const hit = [gates.phrase === "blocked" && "GATE 1", gates.semantic === "blocked" && "GATE 2"].filter(Boolean).join(" / ");
  return `${hit || "NO SOURCE"} · ESCALATED`;
}

const SEMANTIC_NOTE: Record<GateReport["semantic"], string | null> = {
  blocked: null,
  no_risk: "GATE 2 · NO RISK FOUND",
  not_run: "GATE 2 · LIVE MODE ONLY",
  unavailable: "GATE 2 · NO RESPONSE",
};

function Gates({ gates, escalated }: { gates: GateReport; escalated: boolean }) {
  const note = SEMANTIC_NOTE[gates.semantic];
  return (
    <p className="flex flex-wrap gap-1.5">
      {escalated ? <GateBadge tone="stop">{escalationBadge(gates)}</GateBadge> : <GateBadge>GATE 1 · NO MATCH</GateBadge>}
      {note && <GateBadge>{note}</GateBadge>}
    </p>
  );
}

function Blocked({ result: { unverified_promise: b } }: { result: WarRoom }) {
  const f = b.human_fallback;
  return (
    <div className={`${callout} ${TONE.stop}`}>
      <p className={verdict}><ShieldX size={19} /> Blocked by firewall</p>
      <p className="text-[16px] leading-snug text-ink">
        <s className="decoration-stop/70 decoration-1">&ldquo;{b.opening_move}&rdquo;</s>
      </p>
      <p className="text-[13px] text-soft">
        <span className="font-semibold text-stop">Escalated to {f.owner}.</span> {f.required_action}
      </p>
      <div className="mt-auto"><Gates gates={b.gates} escalated /></div>
    </div>
  );
}

function Winning({ result: r, full, onAsk }: { result: WarRoom; full: boolean; onAsk: () => void }) {
  const { opening_move, proof, next_step } = r.winning_play;
  return (
    <div className={`${callout} ${TONE.ok}`}>
      <p className={verdict}><CircleCheck size={19} /> Winning play</p>
      <p className={`leading-snug font-semibold tracking-[-0.01em] text-ink ${full ? "text-[19px]" : "text-[16px]"}`}>&ldquo;{opening_move}&rdquo;</p>
      {full ? (
        <>
          <div className="grid gap-5 pt-1 md:grid-cols-2">
            <div>
              <p className="mb-1 text-[13px] font-medium">Buyer commitment to get</p>
              <p className="text-ink">{next_step}</p>
            </div>
            <div>
              <p className="mb-1 text-[13px] font-medium">Verified proof point</p>
              <p className="text-ink">{proof.claim} <span className="text-soft">{proof.condition}</span></p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
                <GateBadge tone="ok">{proof.id}</GateBadge>
                <a href={proof.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:opacity-75">{proof.source}</a>
              </p>
            </div>
          </div>
          <div className="pt-1"><CopyButton text={r.slack_prompt} /></div>
        </>
      ) : (
        <>
          <p className="text-[13px] text-soft"><span className="font-semibold text-ok">Gets you:</span> {next_step}</p>
          <button type="button" onClick={onAsk} className={`${primary} mt-auto self-start`}>Ask it instead <ArrowRight size={15} /></button>
        </>
      )}
    </div>
  );
}

const VERDICT: Record<CheckResponse["verdict"], { text: string; tone: Tone }> = {
  blocked: { text: "Blocked", tone: "stop" },
  use_registry: { text: "Use the approved wording", tone: "ok" },
  no_claim: { text: "No claim made", tone: "ok" },
  not_cleared: { text: "Not cleared", tone: "warn" },
};

export function LineTester() {
  const [line, setLine] = useState("");
  const [busy, setBusy] = useState(false);
  const [check, setCheck] = useState<CheckResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!line.trim() || busy) return;
    setBusy(true);
    setError(null);
    setCheck(null);
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ line }) });
      const body = (await res.json()) as CheckResponse | { error: string };
      if ("error" in body) setError(body.error);
      else setCheck(body);
    } catch {
      setError("The check could not be reached. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="tester" className={`${card} flex flex-col gap-4 p-5 sm:p-6`}>
      <div>
        <MicroLabel>Dual-gate firewall</MicroLabel>
        <h2 id="tester" className="mt-1 text-[17px]">Try your own line</h2>
      </div>
      <form
        onSubmit={submit}
        className="flex items-center gap-2 rounded-2xl border border-black/[0.1] bg-white py-1.5 pr-1.5 pl-4 transition-all duration-200 ease-out focus-within:border-black/25 focus-within:shadow-sm"
      >
        <input
          id="line"
          aria-label="A line you might say to the customer"
          value={line}
          maxLength={300}
          autoComplete="off"
          onChange={(e) => setLine(e.target.value)}
          placeholder="We can knock 15% off if you sign today"
          className="h-10 w-full min-w-0 bg-transparent text-[16px] outline-none placeholder:text-muted sm:text-[14px]"
        />
        <button type="submit" aria-label="Check this line" disabled={busy || !line.trim()} className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white hover:opacity-85 disabled:opacity-30">
          <ArrowUp size={18} />
        </button>
      </form>
      <div role="status">
        {busy && <p className="text-[13px] text-soft">Checking…</p>}
        {error && <p className={`rounded-xl border px-4 py-3 text-[13px] ${TONE.stop}`}>{error}</p>}
        {check && (
          <div className={`reveal flex flex-col gap-2 rounded-xl border px-4 py-3 ${TONE[VERDICT[check.verdict].tone]}`}>
            <p className="font-semibold">{VERDICT[check.verdict].text}{check.owner && `. Escalated to ${check.owner}`}</p>
            <p className="text-[13px] text-soft">{check.reason} {check.proof && `${check.proof.claim} ${check.proof.condition}`}</p>
            <Gates gates={check.gates} escalated={check.owner !== null} />
          </div>
        )}
        {!busy && !error && !check && <p className="text-[13px] text-soft">Only claims in the approved registry get through. Everything else goes to a person.</p>}
      </div>
    </section>
  );
}
