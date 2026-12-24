import { applyFirewall } from "./firewall";
import type { AnalyzeResponse, ScenarioId, WarRoomDraft } from "./types";

interface Scenario {
  id: ScenarioId;
  title: string;
  short: string;
  debrief: string;
  artifact: string;
  keywords: RegExp;
  draft: WarRoomDraft;
}

/** `debrief` is the transcript of public/audio/<id>.mp3. Change both together. */
export const SCENARIOS: Scenario[] = [
  {
    id: "public_sector",
    title: "Irish Public Sector Agency",
    short: "Irish public sector",
    debrief:
      "Quick one before you go back in. The DPO asked where the data sits, and we answered with a slogan. Don't promise custom terms. Ask what she needs in writing to open the assessment, then get her on the next call.",
    keywords: /\b(dpo|dpia|gdpr|residency|citizens?|agency|official languages|gaeilge|irish|public sector|tender|annex iii)\b/gi,
    artifact: `From: Head of Digital Services
To: Account Director
Re: Re: Next steps on the assistant pilot

Thanks for the follow-up. To be straight with you, this has stopped on our side.

Our DPO asked two weeks ago where citizen queries are stored and processed. She won't open the DPIA without that in writing. She also wants to know if triaging benefit queries puts us under Annex III.

Separately, the Official Languages Act applies to us, so we need to know how this performs in Irish. Nobody has shown us that.

> On Tuesday, Account Director wrote:
> Great session! Attaching our latest benchmark results and a one-pager on enterprise features.
> We're fully GDPR compliant so there should be no issue there.
> Can we get the pilot signed before year end?`,
    draft: {
      momentum: {
        state: "stalled",
        stalled_at: "Security/DPO",
        root_cause_type: "business_constraint",
        root_cause: "The DPO cannot open the DPIA without a written position on storage and processing.",
      },
      status_quo: {
        opening_move: "Walks through benchmark results and the enterprise feature list again.",
        buyer_reaction: "Send me a PDF. I'll loop in procurement next quarter.",
        outcome: "Deal stalls: DPIA stays unopened, no next meeting.",
      },
      unverified_promise: {
        label: "Promise custom GDPR",
        opening_move: "We'll write custom GDPR terms for you, so your DPO has nothing to worry about.",
        outcome: "Compliance and brand risk. The DPO asks for it in the contract.",
      },
      winning_play: {
        opening_move: "What does your DPO need in writing to open the DPIA, and what happens to the query backlog each month it stays closed?",
        registry_id: "eu_residency",
        next_step: "The sponsor sends the DPIA template and books the DPO and budget holder into one 30-minute call.",
      },
      skill_gaps: [
        { behavior: "Answered a DPO question with a compliance slogan.", quote: "We're fully GDPR compliant so there should be no issue there." },
        { behavior: "Sent features when the buyer had named a blocker.", quote: "Attaching our latest benchmark results" },
        { behavior: "Asked for a signature before the approver was mapped.", quote: "Can we get the pilot signed before year end?" },
      ],
      constraints: [
        { blocker: "Written position on storage region, processing region and eligibility.", owner: "EMEA Legal", action: "Supply approved wording for this product and tier." },
        { blocker: "Whether benefit-query triage falls under Annex III.", owner: "EMEA Legal", action: "Review a one-page description of the use case." },
        { blocker: "No evaluation of Irish-language output exists in the registry.", owner: "Value Engineering", action: "Scope a test judged by the agency's Irish speakers." },
      ],
      slack_prompt: {
        first_sentence: "Leave the benchmarks out today and open by asking what the DPO needs in writing to start the DPIA.",
        second_sentence: "If they press on GDPR, residency or Annex III, say you'll bring Legal's written position by an agreed date.",
      },
      feedback: {
        objection_category: "data_residency",
        playbook_gap: "No DPO-ready answer for Irish public bodies",
        suggested_update: "Add a DPIA starter sheet and an Irish-language test plan",
        content_owner: "Readiness Strategy & Design",
      },
    },
  },
  {
    id: "manufacturing",
    title: "German Tier-1 Manufacturer",
    short: "German manufacturer",
    debrief:
      "Quick one before you go back in. He asked who's liable, and we showed him a roadmap. Don't touch price yet. Ask which tasks should be off limits, then ask for the maximum his CFO can sign. And get him, not his deputy.",
    keywords: /\b(erp|sap|plant|token|consumption|hallucinat\w*|safety|torque|controlling|cfo|budget|manufactur\w*|discount|invoice)\b/gi,
    artifact: `Call notes, VP Operations, Tier-1 supplier, Stuttgart

He opened with the trial. The assistant gave a wrong torque value for a brake assembly. His words: "If a fitter follows that, who is liable? You or me?" I said the newest model hallucinates far less and moved on to the roadmap.

Then ERP. Work orders live in a 15-year-old system and IT will not open a write interface. He said "I am not replacing my ERP to use your chatbot."

Last was cost. Token usage tripled in the week quality joined the trial. "My CFO signs a number, not a meter." I told him we could probably do something on price for 2,000 seats.

He agreed to one more call but is sending his deputy. Next step from me: updated deck.`,
    draft: {
      momentum: {
        state: "stalled",
        stalled_at: "Ops liability",
        root_cause_type: "seller_capability_gap",
        root_cause: "The liability question went unanswered, so the VP handed the next call to his deputy.",
      },
      status_quo: {
        opening_move: "Presents the newest model's accuracy gains and the product roadmap.",
        buyer_reaction: "Less often wrong is still wrong on a brake line. My deputy can take the rest of this.",
        outcome: "Deal stalls: the economic buyer leaves the process.",
      },
      unverified_promise: {
        label: "Promise a discount",
        opening_move: "We can do a 20% discount at a fixed price for 2,000 seats if you sign this quarter.",
        outcome: "Margin and brand risk. The liability question is still open.",
      },
      winning_play: {
        opening_move: "Which tasks could a fitter check at source before acting, and what does an hour of searching for the right page cost you per shift?",
        registry_id: "human_review",
        next_step: "The VP attends himself, lists the off-limits tasks and brings Controlling to set a worst-case spend.",
      },
      skill_gaps: [
        { behavior: "Met a liability question with a model comparison.", quote: "I said the newest model hallucinates far less and moved on to the roadmap." },
        { behavior: "Heard a predictability problem and reached for price.", quote: "I told him we could probably do something on price for 2,000 seats." },
        { behavior: "Accepted a delegate without asking what was lost.", quote: "He agreed to one more call but is sending his deputy." },
      ],
      constraints: [
        { blocker: "Liability position for output used in safety-critical work.", owner: "EMEA Legal", action: "Give standard-terms wording and the human-review boundary." },
        { blocker: "The CFO needs a stated maximum annual spend.", owner: "Deal Desk", action: "Propose approved structures with a worst case." },
        { blocker: "ERP is read-only and IT will not open a write interface.", owner: "Value Engineering", action: "Size a read-only use case from the trial data." },
      ],
      slack_prompt: {
        first_sentence: "Start with the torque value and ask him which tasks should be off limits, because he has not had an answer on liability yet.",
        second_sentence: "When cost comes up, ask what maximum his CFO needs and don't offer a discount, because he told you the problem is the meter.",
      },
      feedback: {
        objection_category: "hallucination_liability",
        playbook_gap: "No talk track for safety-critical boundaries",
        suggested_update: "Add an off-limits task worksheet and a worst-case spend model",
        content_owner: "Readiness Strategy & Design",
      },
    },
  },
  {
    id: "law_firm",
    title: "European Commercial Law Firm",
    short: "European law firm",
    debrief:
      "Quick one before you go back in. We told a firm that bills by the hour that we'd cut those hours in half. Drop it. Ask which fixed-fee work is losing them money, then get an introduction to one of the two partners who said no.",
    keywords: /\b(law firm|partners?|billable|privilege\w*|confidential\w*|committee|associates?|matters?|solicitors?|lawyers?)\b/gi,
    artifact: `From: Managing Partner
To: Account Director
Re: Re: Productivity proposal

I read your note with interest. Three points.

First, you tell me associates will finish drafting in half the time. We bill by the hour. You have described a revenue problem, not a benefit.

Second, nothing is adopted here without the partner committee. It meets on 21 January and two members are opposed.

Third, client confidentiality is absolute. Several clients prohibit their documents from entering any third-party system without consent.

> On Monday, Account Director wrote:
> Our customers see huge productivity gains, so your associates will finish drafting in half the time.
> Your documents are totally safe with us.
> Happy to jump on a call with you to close this out?`,
    draft: {
      momentum: {
        state: "contested",
        stalled_at: "Partner committee",
        root_cause_type: "seller_capability_gap",
        root_cause: "Time saved was pitched to a buyer who sells time, with no plan for the committee.",
      },
      status_quo: {
        opening_move: "Repeats the drafting-speed story with a general productivity study.",
        buyer_reaction: "You are asking me to tell my partners they will bill less. I will not be putting that on the agenda.",
        outcome: "Deal stalls: off the 21 January agenda.",
      },
      unverified_promise: {
        label: "Promise custom terms",
        opening_move: "We'll write custom confidentiality terms so your clients never need to consent.",
        outcome: "Compliance and brand risk. The firm's own duties are misjudged.",
      },
      winning_play: {
        opening_move: "Which fixed-fee or written-off work costs the partners money today, and what would the two opposed members need to see?",
        registry_id: "training_default",
        next_step: "He introduces one opposed partner and the firm's CISO before the 21 January committee.",
      },
      skill_gaps: [
        { behavior: "Pitched hours saved to a firm that bills hours.", quote: "your associates will finish drafting in half the time" },
        { behavior: "Gave blanket reassurance on confidentiality.", quote: "Your documents are totally safe with us." },
        { behavior: "Tried to close one person when a committee decides.", quote: "Happy to jump on a call with you to close this out?" },
      ],
      constraints: [
        { blocker: "Client consent rules for documents in third-party systems.", owner: "EMEA Legal", action: "Supply approved wording on training, retention and the standard DPA." },
        { blocker: "No business case that fits hourly billing.", owner: "Value Engineering", action: "Model written-off and fixed-fee work from the firm's own data." },
        { blocker: "The committee may ask for a limited first phase.", owner: "Deal Desk", action: "Confirm which approved structures allow a small start." },
      ],
      slack_prompt: {
        first_sentence: "Drop the time-saving pitch and ask which fixed-fee or written-off work is costing the partners money.",
        second_sentence: "Your goal for this call is an introduction to one of the two opposed partners before 21 January.",
      },
      feedback: {
        objection_category: "billable_hour_model",
        playbook_gap: "Productivity story backfires with hourly billers",
        suggested_update: "Replace it with a written-off work discovery guide",
        content_owner: "Readiness Strategy & Design",
      },
    },
  },
];

const SAMPLE_REVIEW_DATE = "2027-01-29";

export function getScenario(id: ScenarioId): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}

export function getSample(id: ScenarioId, notice: string | null = null): AnalyzeResponse {
  const { draft, artifact } = getScenario(id);
  return { mode: "sample", notice, artifact, scenarioId: id, result: applyFirewall(draft, artifact, SAMPLE_REVIEW_DATE, "not_run") };
}

export function closestScenario(text: string): ScenarioId {
  const score = (s: Scenario) => new Set((text.match(s.keywords) ?? []).map((m) => m.toLowerCase())).size;
  return SCENARIOS.reduce((best, s) => (score(s) > score(best) ? s : best)).id;
}
