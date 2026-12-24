import type { FeedbackEntry, WarRoom } from "@/lib/types";
import { Chip, GateBadge, MicroLabel, card } from "./ui";

const FEEDBACK: [keyof FeedbackEntry, string][] = [
  ["objection_category", "Objection"],
  ["playbook_gap", "Playbook gap"],
  ["suggested_update", "Suggested update"],
  ["content_owner", "Content owner"],
  ["review_date", "Review date"],
];

export function Triage({ result: r }: { result: WarRoom }) {
  const gap = r.momentum.root_cause_type === "seller_capability_gap";
  return (
    <>
      <section aria-label="Capability versus constraint" className="grid gap-5 md:grid-cols-2">
        <div className={`${card} p-5 sm:px-6 md:col-span-2`}>
          <MicroLabel>Root cause</MicroLabel>
          <p className="mt-1 font-medium">
            {gap ? "Seller capability gap." : "Product, legal or process constraint."} <span className="font-normal text-soft">{r.momentum.root_cause}</span>
          </p>
        </div>
        <div className={`${card} p-5 sm:p-6`}>
          <MicroLabel>Action: coaching</MicroLabel>
          <h2 className="mt-1 mb-4 text-[17px]">Seller skill gap</h2>
          {r.skill_gaps.length === 0 && <p className="text-soft">No seller behaviour is visible in this artifact.</p>}
          <ul className="space-y-4">
            {r.skill_gaps.map((g) => (
              <li key={g.behavior}>
                <p className="font-medium">{g.behavior}</p>
                <p className="mt-1.5 rounded-xl bg-well px-3 py-2 font-mono text-[12px] leading-relaxed text-soft">
                  &ldquo;{g.quote}&rdquo; {!g.verbatim && <GateBadge tone="warn">UNVERIFIED QUOTE</GateBadge>}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${card} p-5 sm:p-6`}>
          <MicroLabel>Action: route to owner</MicroLabel>
          <h2 className="mt-1 mb-4 text-[17px]">Business, legal or product constraint</h2>
          <ul className="space-y-4">
            {r.constraints.map((c) => (
              <li key={c.blocker} className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium">{c.blocker}</p>
                  <p className="mt-0.5 text-[13px] text-soft">{c.action}</p>
                </div>
                <Chip>{c.owner}</Chip>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Field-to-design feedback" className={`${card} p-5 sm:p-6`}>
        <MicroLabel>Field-to-design feedback</MicroLabel>
        <dl className="mt-3 grid gap-x-5 gap-y-3 text-[13px] sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1.6fr_1.2fr_0.8fr]">
          {FEEDBACK.map(([key, name]) => (
            <div key={key}>
              <dt className="text-soft">{name}</dt>
              <dd className={`font-medium ${key === "review_date" ? "font-mono" : ""}`}>{key === "objection_category" ? r.feedback[key].replaceAll("_", " ") : r.feedback[key]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
