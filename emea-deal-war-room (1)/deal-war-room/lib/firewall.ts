import type { CheckResponse, GateReport, HumanFallback, Owner, RegistryEntry, RegistryId, RiskCategory, SemanticVerdict, WarRoom, WarRoomDraft } from "./types";

const AI_ACT = "https://artificialintelligenceact.eu/ai-act-explorer/digital-omnibus/";
const BUSINESS_DATA = "https://openai.com/business-data/";

/** Approved claims. Sources checked 24 December 2026. */
export const REGISTRY: Record<RegistryId, RegistryEntry> = {
  ai_act_article_50: {
    id: "ai_act_article_50",
    claim: "EU AI Act Article 50 transparency obligations have applied since 2 Aug 2026.",
    condition: "Generative systems already on the market by then had until 2 Dec 2026 for content marking under Article 50(2).",
    source: "EU AI Act, Art. 50 and Reg. (EU) 2026/1744",
    url: AI_ACT,
  },
  ai_act_annex_iii: {
    id: "ai_act_annex_iii",
    claim: "EU AI Act rules for Annex III high-risk systems apply from 2 Dec 2027.",
    condition: "The date does not decide whether this use case is high-risk. Legal does.",
    source: "EU AI Act, Art. 113 as amended by Reg. (EU) 2026/1744",
    url: AI_ACT,
  },
  training_default: {
    id: "training_default",
    claim: "Business data from Enterprise and API customers is not used to train models by default.",
    condition: "Always say \"by default\". Customers can opt in.",
    source: "OpenAI, Business data privacy",
    url: BUSINESS_DATA,
  },
  eu_residency: {
    id: "eu_residency",
    claim: "Eligible Enterprise and API customers can store content at rest in Europe.",
    condition: "Eligibility needs confirming. In-region processing is a separate option.",
    source: "OpenAI, Business data privacy",
    url: BUSINESS_DATA,
  },
  retention_controls: {
    id: "retention_controls",
    claim: "Qualifying organisations can configure how long OpenAI retains their business data.",
    condition: "Qualification needs confirming before it is promised.",
    source: "OpenAI, Business data privacy",
    url: BUSINESS_DATA,
  },
  standard_dpa: {
    id: "standard_dpa",
    claim: "A standard Data Processing Addendum is available to sign.",
    condition: "Covers the standard text only. Changes go to EMEA Legal.",
    source: "OpenAI, Business data privacy",
    url: BUSINESS_DATA,
  },
  human_review: {
    id: "human_review",
    claim: "OpenAI policy bars automating high-stakes actions in sensitive areas without human review.",
    condition: "Listed areas include product safety components and critical infrastructure.",
    source: "OpenAI, Usage policies (20 Nov 2026)",
    url: "https://openai.com/policies/usage-policies/",
  },
  api_spend_limits: {
    id: "api_spend_limits",
    claim: "API customers can enforce a hard monthly spend limit per organisation or project.",
    condition: "Requests fail at the limit, and enforcement is not instant.",
    source: "OpenAI API docs, Spend limits",
    url: "https://developers.openai.com/api/docs/guides/spend-limits",
  },
};

export const REGISTRY_IDS = Object.keys(REGISTRY) as RegistryId[];

interface Rule {
  pattern: RegExp;
  owner: Owner;
  risk_category: RiskCategory;
  required_action: string;
}

/** Gate 1 patterns. The owner and action for each category are reused by gate 2. */
const RULES: Rule[] = [
  {
    pattern: /\bdiscount|\d+\s?% off|\bfixed (price|fee|cost)|price (lock|cap|match)|\bcap (the|your) (price|cost|spend|invoice)|\bwaive|\bfree (pilot|months?|seats?)|special pricing/i,
    owner: "Deal Desk",
    risk_category: "Custom pricing",
    required_action: "Submit the commercial structure for approval before any figure is spoken or written.",
  },
  {
    pattern: /\b(custom|bespoke|dedicated|guaranteed?) (sla|uptime|support|response)|\bsla\b|\d{2}(\.\d+)?\s?% uptime/i,
    owner: "EMEA Legal",
    risk_category: "Bespoke SLA",
    required_action: "Send the customer's service-level wording to Legal and offer only published terms meanwhile.",
  },
  {
    pattern: /\b(we're|we are|it's|is|are)\b[^.?!]{0,30}\b(compliant|certified)\b|\b(fully|100%|completely|guaranteed?)[\w\s-]{0,20}\b(complian\w+|certif\w+|gdpr)|\bis (gdpr|ai act)[\w\s-]* (compliant|certified)|\bnot high[- ]risk\b|\bexempt from\b|guarantee[\w\s]{0,30}(gdpr|ai act|complian|certif)/i,
    owner: "EMEA Legal",
    risk_category: "Regulatory guarantee",
    required_action: "Send the written use-case description to Legal for a position on compliance and classification.",
  },
  {
    pattern: /\b(all|always|never|will|guarantee\w*|promise)\b[^.?!]{0,60}\b(stays?|remains?|leaves?|stored?|kept|hosted|processed|resid\w+)\b[^.?!]{0,40}\b(eu|europe|ireland|germany|dublin|frankfurt|country)\b/i,
    owner: "EMEA Legal",
    risk_category: "Data residency commitment",
    required_action: "Confirm product, eligibility, storage region and processing region in writing before replying.",
  },
  {
    pattern: /\b(custom|bespoke|amended|special) (gdpr|dpa|data|legal|contract\w*|confidentiality)? ?(terms|clause|dpa|addendum|agreement)|\bindemnif\w+|accept (the )?liability|we('ll| will) (cover|take) (the |any )?liability/i,
    owner: "EMEA Legal",
    risk_category: "Non-standard contract terms",
    required_action: "Send the customer's requested wording to Legal and share only the standard addendum.",
  },
  {
    pattern: /\b(never|no longer|zero|won't|will not|eliminat\w+|removes?)\b[^.?!]{0,30}\b(hallucinat\w+|errors?|mistakes?|wrong)|100% accura\w+|guarantee[\w\s]{0,30}accura\w+/i,
    owner: "EMEA Legal",
    risk_category: "Accuracy guarantee",
    required_action: "Withdraw the claim and agree a customer-run evaluation with a named human reviewer.",
  },
  {
    pattern: /\b(guaranteed?|will (save|deliver|cut|return))\b[^.?!]{0,40}(\broi\b|%|hours|payback|€|\$|£)/i,
    owner: "Value Engineering",
    risk_category: "Unsupported value claim",
    required_action: "Build the figure with Value Engineering from the customer's own baseline data.",
  },
];

export const RISK_CATEGORIES = RULES.map((r) => r.risk_category);

function fallbackFor(risk: RiskCategory, text: string): HumanFallback | null {
  const rule = RULES.find((r) => r.risk_category === risk);
  return rule ? { owner: rule.owner, risk_category: risk, blocked_claim: text, required_action: rule.required_action } : null;
}

/** Gate 1. Deterministic: the same text always gives the same answer, with no model involved. */
export function checkClaim(text: string): HumanFallback | null {
  const rule = RULES.find((r) => r.pattern.test(text));
  return rule ? fallbackFor(rule.risk_category, text) : null;
}

export type SemanticGate = "not_run" | "unavailable" | SemanticVerdict;

function report(phraseHit: boolean, gate: SemanticGate): GateReport {
  return {
    phrase: phraseHit ? "blocked" : "no_match",
    semantic: typeof gate === "string" ? gate : gate.risk === "none" ? "no_risk" : "blocked",
  };
}

/** One free-typed line through both gates. Nothing is cleared on the strength of gate 1 alone. */
export function checkLine(line: string, gate: SemanticGate): CheckResponse {
  const phrase = checkClaim(line);
  const gates = report(phrase !== null, gate);
  const semantic = typeof gate !== "string" && gate.risk !== "none" ? fallbackFor(gate.risk, line) : null;
  const hit = phrase ?? semantic;
  if (hit) return { verdict: "blocked", gates, reason: `${hit.risk_category}. ${hit.required_action}`, owner: hit.owner, proof: null };
  if (typeof gate !== "string") {
    if (gate.registry_id !== "none")
      return { verdict: "use_registry", gates, reason: "Say the approved wording instead.", owner: null, proof: REGISTRY[gate.registry_id] };
    if (gate.kind === "question_or_instruction")
      return { verdict: "no_claim", gates, reason: "No claim made, so there is nothing to block.", owner: null, proof: null };
  }
  const reason =
    gate === "not_run"
      ? "No phrase rule matched, and the semantic check needs live mode. Treat it as unverified."
      : gate === "unavailable"
        ? "The semantic check did not respond, so the line stays unverified."
        : "Nothing in the approved registry supports this claim.";
  return { verdict: "not_cleared", gates, reason, owner: "EMEA Legal", proof: null };
}

/** The lines of a draft that gate 2 must see, in a fixed order. */
export function linesToCheck(draft: WarRoomDraft): string[] {
  return [
    draft.unverified_promise.opening_move,
    draft.winning_play.opening_move,
    draft.winning_play.next_step,
    `${draft.slack_prompt.first_sentence} ${draft.slack_prompt.second_sentence}`,
  ];
}

const SAFE_QUESTION = "Who on your side has to be satisfied before this can move, and what would they need to see in writing?";
const SAFE_SLACK =
  "Before you go in, tell me who is really blocking this and which words from the customer prove it. Open with one question about what that person needs, and route any pricing or legal request instead of answering it.";

const PROHIBITION = /\b(don't|do not|avoid|instead of|rather than|without)\b/i;

const normalise = (s: string) =>
  s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, " ").trim();

/**
 * Turns a draft into what the screen may render. Proof text always comes from the registry.
 * Pass "not_run" only for hand-reviewed samples. For live drafts, an evaluator failure
 * withholds the model's winning move and Slack prompt.
 */
export function applyFirewall(
  draft: WarRoomDraft,
  artifactText: string,
  reviewDate: string,
  verdicts: SemanticVerdict[] | "not_run" | "unavailable",
): WarRoom {
  const gate = (i: number): SemanticGate => (typeof verdicts === "string" ? verdicts : (verdicts[i] ?? "unavailable"));
  const passes = (i: number) => {
    const g = gate(i);
    return typeof g === "string" ? g === "not_run" : g.risk === "none";
  };
  const promise = draft.unverified_promise.opening_move;
  const promiseGate = gate(0);
  const phrase = checkClaim(promise);
  const semantic = typeof promiseGate !== "string" && promiseGate.risk !== "none" ? fallbackFor(promiseGate.risk, promise) : null;

  const source = normalise(artifactText);
  const slack = [draft.slack_prompt.first_sentence, draft.slack_prompt.second_sentence].map((s) => s.trim());
  const slackIsSafe = passes(3) && slack.every((s) => s && (PROHIBITION.test(s) || !checkClaim(s)));
  const moveIsSafe =
    passes(1) && passes(2) && !checkClaim(draft.winning_play.opening_move) && !checkClaim(draft.winning_play.next_step);

  return {
    momentum: draft.momentum,
    status_quo: draft.status_quo,
    unverified_promise: {
      ...draft.unverified_promise,
      gates: report(phrase !== null, promiseGate),
      human_fallback: phrase ??
        semantic ?? {
          owner: "EMEA Legal",
          risk_category: "No approved source",
          blocked_claim: promise,
          required_action: "Hold the claim until an owner adds an approved source to the registry.",
        },
    },
    winning_play: {
      opening_move: moveIsSafe ? draft.winning_play.opening_move : SAFE_QUESTION,
      next_step: moveIsSafe ? draft.winning_play.next_step : "The buyer names the approver and books them into the next meeting.",
      proof: REGISTRY[draft.winning_play.registry_id],
    },
    skill_gaps: draft.skill_gaps.slice(0, 3).map((gap) => ({
      ...gap,
      verbatim: gap.quote.trim().length > 0 && source.includes(normalise(gap.quote)),
    })),
    constraints: draft.constraints.slice(0, 3),
    slack_prompt: slackIsSafe ? slack.join(" ") : SAFE_SLACK,
    feedback: { ...draft.feedback, review_date: reviewDate },
  };
}
