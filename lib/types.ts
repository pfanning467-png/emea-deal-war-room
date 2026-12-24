export type ScenarioId = "public_sector" | "manufacturing" | "law_firm";
export type Owner = "EMEA Legal" | "Value Engineering" | "Deal Desk";
export type MomentumState = "stalled" | "contested" | "unlocked";
export type RootCauseType = "seller_capability_gap" | "business_constraint";

export type RegistryId =
  | "ai_act_article_50"
  | "ai_act_annex_iii"
  | "training_default"
  | "eu_residency"
  | "retention_controls"
  | "standard_dpa"
  | "human_review"
  | "api_spend_limits";

export interface RegistryEntry {
  id: RegistryId;
  claim: string;
  condition: string;
  source: string;
  url: string;
}

export interface HumanFallback {
  owner: Owner;
  risk_category: RiskCategory | "No approved source";
  blocked_claim: string;
  required_action: string;
}

export interface SkillGap {
  behavior: string;
  quote: string;
}

export interface BusinessConstraint {
  blocker: string;
  owner: Owner;
  action: string;
}

export interface FeedbackEntry {
  objection_category: string;
  playbook_gap: string;
  suggested_update: string;
  content_owner: string;
  review_date: string;
}

export type RiskCategory =
  | "Custom pricing"
  | "Bespoke SLA"
  | "Regulatory guarantee"
  | "Data residency commitment"
  | "Non-standard contract terms"
  | "Accuracy guarantee"
  | "Unsupported value claim";

/** Gate 2: what the semantic evaluator says about one line. */
export interface SemanticVerdict {
  risk: RiskCategory | "none";
  kind: "claim" | "question_or_instruction";
  registry_id: RegistryId | "none";
  reason: string;
}

export interface GateReport {
  phrase: "blocked" | "no_match";
  semantic: "blocked" | "no_risk" | "not_run" | "unavailable";
}

export interface CheckResponse {
  verdict: "blocked" | "use_registry" | "no_claim" | "not_cleared";
  gates: GateReport;
  reason: string;
  owner: Owner | null;
  proof: RegistryEntry | null;
}

/** What the model or a sample proposes, before the firewall has run. */
export interface WarRoomDraft {
  momentum: {
    state: MomentumState;
    stalled_at: string;
    root_cause_type: RootCauseType;
    root_cause: string;
  };
  status_quo: { opening_move: string; buyer_reaction: string; outcome: string };
  unverified_promise: { label: string; opening_move: string; outcome: string };
  winning_play: { opening_move: string; registry_id: RegistryId; next_step: string };
  skill_gaps: SkillGap[];
  constraints: BusinessConstraint[];
  slack_prompt: { first_sentence: string; second_sentence: string };
  feedback: Omit<FeedbackEntry, "review_date">;
}

/** What the screen renders, after the firewall has run. */
export interface WarRoom extends Omit<WarRoomDraft, "unverified_promise" | "winning_play" | "skill_gaps" | "slack_prompt" | "feedback"> {
  unverified_promise: { label: string; opening_move: string; outcome: string; human_fallback: HumanFallback; gates: GateReport };
  winning_play: { opening_move: string; proof: RegistryEntry; next_step: string };
  skill_gaps: (SkillGap & { verbatim: boolean })[];
  slack_prompt: string;
  feedback: FeedbackEntry;
}

export interface AnalyzeRequest {
  artifactText: string;
  scenarioId?: ScenarioId;
  imageBase64?: string;
}

export interface AnalyzeResponse {
  mode: "live" | "sample";
  notice: string | null;
  artifact: string;
  scenarioId: ScenarioId | null;
  result: WarRoom;
}
