import { createHash } from "node:crypto";

export const PATHS = Object.freeze({
  contract: "ops/next-steps-2026-07-23/bluedot-t1-precontact-preparation-v1.json",
  timingProtocol: "ops/next-steps-2026-07-23/bluedot-timing-price-validation-v1.json",
  approval: "ops/next-steps-2026-07-23/bluedot-t1-precontact-owner-approval-2026-08-23.md",
  decisionRegister: "ops/next-steps-2026-07-23/decision-register-D032.json",
  packetDocument: "docs/bluedot-t1-precontact-preparation-v1.md",
  participantInformation: "docs/bluedot-t1-participant-information-v1.md",
  qualificationDocument: "docs/bluedot-t1-qualification-and-selection-v1.md",
  consentTemplate: "ops/next-steps-2026-07-23/bluedot-t1-consent-record-template-v1.json",
  candidateTemplate: "ops/next-steps-2026-07-23/bluedot-t1-candidate-selection-template-v1.json",
  privateEvidenceSchema: "ops/next-steps-2026-07-23/bluedot-t1-private-evidence-schema-v1.json",
  taskPacket: "ops/next-steps-2026-07-23/bluedot-t1-synthetic-task-packet-v1.json",
});
export const SLOTS = ["T1_RATER_A", "T1_RATER_B", "T1_CODER_A", "T1_CODER_B"];
export const DIMS = ["centrality", "strength", "correctness", "clarity", "dead_weight", "single_issue", "overall"];
export const CAUSES = [
  "compatible_interpretations", "material_position_conclusion_difference",
  "material_critique_target_or_claim_difference", "priced_in_disagreement",
  "background_assumption_disagreement", "score_calibration_or_rubric_allocation_only",
  "substantive_object_level_disagreement", "mixed_cause", "unresolved_or_indeterminate",
];
export const AUTH_KEYS = [
  "authorizes_real_candidate_research", "authorizes_candidate_selection",
  "authorizes_contact_route_collection", "authorizes_external_outreach",
  "authorizes_participant_access", "authorizes_human_timing_collection",
  "authorizes_price_acceptance_collection", "authorizes_research_ratings",
  "authorizes_research_start", "authorizes_payment_offer_or_promise",
  "authorizes_payment", "authorizes_grant_amount_selection",
  "authorizes_grant_submission", "authorizes_publication_of_private_evidence",
  "authorizes_merge", "authorizes_deployment", "authorizes_production_or_staging_data_mutation",
];
export const CANDIDATE_AUTH_KEYS = [
  "authorizes_candidate_research", "authorizes_candidate_selection",
  "authorizes_contact_route_collection", "authorizes_external_outreach",
  "authorizes_participant_access", "authorizes_human_timing_collection",
  "authorizes_price_acceptance_collection", "authorizes_payment",
  "authorizes_research_ratings", "authorizes_research_start",
  "authorizes_grant_amount_selection", "authorizes_grant_submission",
  "authorizes_merge", "authorizes_deployment", "authorizes_production_or_staging_data_mutation",
];
export const PARTICIPANT_MARKERS = [
  "not approved for distribution or use", "This exercise is not the 48-critique",
  "safety caps, not estimates or promises", "No T1 participation honorarium has been selected",
  "No person may be contacted or asked to accept", "full pilot role", "nonbinding",
  "no audio, no video, and no screen recording", "decline, pause, stop, or withdraw",
  "cannot be sent until a later owner gate",
];
export const QUALIFICATION_MARKERS = [
  "no person assessed, selected, or contacted", "Exactly four distinct people are required",
  "One person may fill only one slot", "Passing requires all six controls",
  "Passing requires all five controls", "Willingness to quote a low amount is not a selection criterion",
  "External outreach: not authorized",
];
export const PACKET_MARKERS = [
  "T1 pre-contact preparation only", "precontact_preparation_complete_contact_blocked",
  "No candidate research, shortlist, selection", "T1 participation honorarium",
  "private controlled storage", "Prepared artifacts are not human evidence",
];
export function countCritiques(task) {
  return (Array.isArray(task.measurement_positions) ? task.measurement_positions : [])
    .reduce((n, p) => n + (Array.isArray(p?.critiques) ? p.critiques.length : 0), 0);
}
export function findPropertyNames(value, forbidden, path = "$", found = []) {
  if (!value || typeof value !== "object") return found;
  if (value.properties && typeof value.properties === "object") {
    for (const key of Object.keys(value.properties)) if (forbidden.has(key)) found.push(`${path}.properties.${key}`);
  }
  if (Array.isArray(value)) value.forEach((entry, i) => findPropertyNames(entry, forbidden, `${path}[${i}]`, found));
  else for (const [key, entry] of Object.entries(value)) findPropertyNames(entry, forbidden, `${path}.${key}`, found);
  return found;
}
export function sha256(value) { return createHash("sha256").update(String(value), "utf8").digest("hex"); }
export function obj(value) { return value && typeof value === "object" && !Array.isArray(value) ? value : {}; }
export function sameSet(a, b) { return JSON.stringify([...new Set(a ?? [])].sort()) === JSON.stringify([...new Set(b ?? [])].sort()); }
export function expect(condition, message, errors) { if (!condition) errors.push(message); }
