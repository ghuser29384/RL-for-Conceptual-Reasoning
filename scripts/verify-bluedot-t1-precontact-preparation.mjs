import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

export const T1_PRECONTACT_CONTRACT_PATH = "ops/next-steps-2026-07-23/bluedot-t1-precontact-preparation-v1.json";
export const PARENT_PROTOCOL_PATH = "ops/next-steps-2026-07-23/bluedot-timing-price-validation-v1.json";
export const T1_PARTICIPANT_INFORMATION_PATH = "docs/bluedot-t1-participant-information-v1.md";
export const T1_CONSENT_DOCUMENT_PATH = "docs/bluedot-t1-consent-and-record-v1.md";
export const T1_PRICE_QUESTION_PATH = "docs/bluedot-t1-nonbinding-price-question-v1.md";
export const T1_QUALIFICATION_DOCUMENT_PATH = "docs/bluedot-t1-qualification-and-selection-v1.md";
export const T1_STORAGE_DOCUMENT_PATH = "docs/bluedot-t1-private-storage-retention-v1.md";
export const T1_OPERATOR_CHECKLIST_PATH = "docs/bluedot-t1-precontact-operator-checklist-v1.md";
export const T1_CONSENT_TEMPLATE_PATH = "internal/bluedot-t1-consent-record-template-v1.json";
export const T1_SELECTION_TEMPLATE_PATH = "internal/bluedot-t1-candidate-selection-template-v1.json";
export const T1_EVIDENCE_SCHEMA_PATH = "internal/bluedot-t1-private-evidence-v1.schema.json";
export const T1_EVIDENCE_TEMPLATE_PATH = "internal/bluedot-t1-private-evidence-template-v1.json";
export const T1_PACKET_MANIFEST_PATH = "internal/bluedot-t1-synthetic-task-packet-manifest-v1.json";
export const T1_READBACK_PATH = "docs/bluedot-t1-precontact-readback-v1.md";

const REQUIRED_PREPARATION_TRUE = Object.freeze([
  "authorizes_precontact_document_drafting",
  "authorizes_blank_private_template_preparation",
  "authorizes_private_synthetic_packet_preparation",
  "authorizes_hash_binding_and_local_nonmutating_verification",
  "authorizes_public_precontact_readback",
]);

const REQUIRED_PREPARED_ARTIFACT_PATHS = Object.freeze([
  "docs/bluedot-t1-participant-information-v1.md",
  "docs/bluedot-t1-consent-and-record-v1.md",
  "docs/bluedot-t1-nonbinding-price-question-v1.md",
  "docs/bluedot-t1-qualification-and-selection-v1.md",
  "docs/bluedot-t1-private-storage-retention-v1.md",
  "docs/bluedot-t1-precontact-operator-checklist-v1.md",
  "internal/bluedot-t1-consent-record-template-v1.json",
  "internal/bluedot-t1-candidate-selection-template-v1.json",
  "internal/bluedot-t1-private-evidence-v1.schema.json",
  "internal/bluedot-t1-private-evidence-template-v1.json",
  "internal/bluedot-t1-synthetic-task-packet-manifest-v1.json",
  "scripts/verify-bluedot-t1-precontact-preparation.mjs",
  "test/bluedot-t1-precontact-preparation.test.mjs",
  "docs/bluedot-t1-precontact-readback-v1.md",
]);

const REQUIRED_EXTERNAL_FALSE = Object.freeze([
  "authorizes_candidate_discovery_or_identity_collection",
  "authorizes_external_outreach",
  "authorizes_participant_identification",
  "authorizes_participant_selection",
  "authorizes_alternate_selection",
  "authorizes_invitation_creation_or_sending",
  "authorizes_participant_access",
  "authorizes_packet_distribution",
  "authorizes_consent_request_or_signature",
  "authorizes_calibration_with_people",
  "authorizes_human_timing_collection",
  "authorizes_price_acceptance_collection",
  "authorizes_research_ratings",
  "authorizes_research_start",
  "authorizes_payment_or_payment_promise",
  "authorizes_grant_amount_selection",
  "authorizes_grant_submission",
  "authorizes_publication_of_private_evidence",
  "authorizes_commit_or_push",
  "authorizes_merge",
  "authorizes_deployment",
  "authorizes_production_or_staging_mutation",
]);

const PARENT_REQUIRED_FALSE = Object.freeze([
  "authorizes_external_outreach",
  "authorizes_participant_selection",
  "authorizes_participant_access",
  "authorizes_human_timing_collection",
  "authorizes_price_acceptance_collection",
  "authorizes_research_ratings",
  "authorizes_research_start",
  "authorizes_payment",
  "authorizes_grant_submission",
  "authorizes_grant_amount_selection",
  "authorizes_publication_of_private_evidence",
  "authorizes_merge",
  "authorizes_deployment",
  "authorizes_production_or_staging_data_mutation",
]);

const EXACT_GEOMETRY = Object.freeze({
  positions: 2,
  critiques_per_position: 4,
  paired_critique_units: 8,
  rater_people: 2,
  cause_coder_people: 2,
  minimum_distinct_people: 4,
  position_conclusion_records: 4,
  critique_interpretation_records: 16,
  initial_rating_records: 16,
  blind_self_check_records: 4,
  initial_cause_code_records: 16,
  reconciliation_rehearsal_cases: 2,
  reconciliation_person_records: 4,
  expected_total_timing_records: 72,
});

const INFORMATION_MARKERS = Object.freeze([
  "DRAFT — NOT AN INVITATION",
  "This preparation run has not identified or selected any T1 candidate.",
  "not use protected study items",
  "nonbinding view about an acceptable fixed honorarium",
  "not create a payment promise",
  "There is not yet reliable human evidence for the expected duration",
  "No contact channel is supplied in this draft",
  "does not authorize candidate discovery",
]);

const CONSENT_MARKERS = Object.freeze([
  "DRAFT — NOT FOR SIGNATURE",
  "Consent status:** NOT REQUESTED",
  "Consent must not be inferred",
  "consent_status: \"not_requested\"",
  "signed_or_affirmed_at: null",
  "does not authorize a consent request",
]);

const PRICE_QUESTION_MARKERS = Object.freeze([
  "DRAFT — NOT AUTHORIZED FOR USE",
  "applies only to the exact completed scope",
  "must not be extrapolated automatically",
  "usable_amount_evidence",
  "declines_fixed_honorarium_model",
  "needs_scope_revision",
  "No response selects a BlueDot amount",
]);

const QUALIFICATION_MARKERS = Object.freeze([
  "no candidate has been identified, screened, contacted, selected",
  "exactly two rater slots and two different cause-coder slots",
  "project owner cannot fill a T1 evidence slot",
  "There is no automatic numerical pass threshold",
  "No T1 candidate is selected by this preparation record.",
  "do not authorize candidate discovery",
]);

const STORAGE_MARKERS = Object.freeze([
  "proposed controls only",
  "no effective storage location",
  "A repository directory named `internal` is not private storage",
  "pending_owner_selection",
  "pending_owner_approval",
  "human collection authorized: `false`",
]);

const CHECKLIST_MARKERS = Object.freeze([
  "every external gate is closed",
  "No item may be inferred from this preparation package",
  "Do not search for or collect candidate identities",
  "A passing static check does not authorize contact",
]);

const READBACK_MARKERS = Object.freeze([
  "PRECONTACT_PREPARATION_COMPLETE_EXTERNAL_GATE_CLOSED",
  "This preparation run did not identify, select, contact, invite, consent, calibrate, or give access to any T1 participant.",
  "No human timing or price evidence was created by this preparation run.",
  "No BlueDot amount has been selected.",
  "does not authorize contact, access, collection, payment, merge, deployment, or grant submission",
]);

const FORBIDDEN_PII_KEYS = new Set([
  "name", "legal_name", "email", "email_address", "phone", "phone_number",
  "profile_url", "linkedin", "jurisdiction", "payment_details", "bank_account",
  "signature", "contact", "contact_details",
]);

const PII_LIKE_TEXT = [
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i,
  /https?:\/\/(?:www\.)?(?:linkedin\.com|orcid\.org)\//i,
];

export function validateBlueDotT1PrecontactPreparation({
  contract,
  parentContract,
  participantInformation,
  consentDocument,
  priceQuestion,
  qualificationDocument,
  storageDocument,
  operatorChecklist,
  consentTemplate,
  selectionTemplate,
  evidenceSchema,
  evidenceTemplate,
  packetManifest,
  readback,
  privatePacketBytes = null,
}) {
  const errors = [];
  const c = object(contract);
  const parent = object(parentContract);
  const deps = object(c.dependencies);
  const prep = object(c.authorized_preparation_scope);
  const state = object(c.current_state);
  const finance = object(c.financial_boundary);
  const ethics = object(c.research_and_ethics_boundary);
  const gate = object(c.next_owner_gate);
  const auth = object(c.authorization_boundary);

  expect(c.contract_id === "mp-bluedot-t1-precontact-preparation-v1", "precontact contract id must remain mp-bluedot-t1-precontact-preparation-v1", errors);
  expect(c.contract_version === 1, "precontact contract version must equal 1", errors);
  expect(c.status === "owner_approved_precontact_preparation_only_not_effective_for_contact_or_collection", "precontact status must remain preparation-only and ineffective for contact or collection", errors);
  expect(c.approved_at === "2026-08-23" && c.approved_by === "Ellen Sun", "owner and approval date must remain frozen", errors);
  expect(c.approval_record?.owner_instruction === "Approve T1 pre-contact preparation only.", "owner instruction must remain exact", errors);

  expect(parent.contract_id === "mp-bluedot-timing-price-validation-v1", "parent protocol id is wrong", errors);
  expect(parent.contract_version === 1, "parent protocol version is wrong", errors);
  expect(parent.status === "owner_approved_protocol_design_only_evidence_not_collected", "parent protocol must still record evidence uncollected", errors);
  expect(parent.owner_decision?.decision === "B", "parent owner decision must remain B", errors);
  expect(parent.owner_decision?.bluedot_request_amount_usd === null, "parent BlueDot amount must remain unset", errors);
  expect(parent.owner_decision?.individual_role_allocations_usd === null, "parent individual allocations must remain unset", errors);
  for (const key of PARENT_REQUIRED_FALSE) expect(parent.authorization_boundary?.[key] === false, `parent authorization_boundary.${key} must remain false`, errors);

  expect(deps.parent_protocol_contract_id === parent.contract_id, "precontact dependency must bind the parent protocol id", errors);
  expect(deps.parent_protocol_contract_version === parent.contract_version, "precontact dependency must bind the parent protocol version", errors);
  expect(deps.parent_protocol_path === PARENT_PROTOCOL_PATH, "precontact dependency path is wrong", errors);
  expect(deps.parent_protocol_blob_sha === "a9224d9275077e4036636cc4b34ad0a751734b81", "parent protocol blob SHA must remain exact", errors);
  expect(deps.parent_protocol_repository_head === "deb610d86c7ead0e530e81c0ed8492cf49772e3c", "parent protocol repository head must remain exact", errors);
  expect(deps.pilot_endpoint_implementation_head === "6a579c957b22719d52dc7c681a4107f517bb70eb", "endpoint implementation head must remain exact", errors);

  for (const key of REQUIRED_PREPARATION_TRUE) expect(prep[key] === true, `authorized_preparation_scope.${key} must equal true`, errors);
  expect(Object.keys(prep).length === REQUIRED_PREPARATION_TRUE.length, "authorized preparation scope contains an unapproved capability", errors);
  const preparedArtifacts = Array.isArray(c.prepared_artifacts) ? c.prepared_artifacts : [];
  expect(preparedArtifacts.length === REQUIRED_PREPARED_ARTIFACT_PATHS.length, "prepared artifact registry must contain exactly the approved public artifacts", errors);
  expect(sameSet(preparedArtifacts.map((artifact) => artifact?.path), REQUIRED_PREPARED_ARTIFACT_PATHS), "prepared artifact registry paths changed or are incomplete", errors);
  for (const artifact of preparedArtifacts) expect(nonEmpty(artifact?.status) && !String(artifact.status).includes("approved_for_use"), `prepared artifact ${artifact?.path ?? "unknown"} must have a non-effective status`, errors);
  for (const key of REQUIRED_EXTERNAL_FALSE) expect(auth[key] === false, `authorization_boundary.${key} must remain false`, errors);
  for (const [key, value] of Object.entries(auth)) expect(value === false, `authorization_boundary.${key} must remain false`, errors);

  for (const [key, value] of Object.entries(EXACT_GEOMETRY)) expect(c.measurement_geometry?.[key] === value, `measurement_geometry.${key} must equal ${value}`, errors);
  expect(c.measurement_geometry?.same_person_cross_role_prohibited === true, "same person must not fill rater and cause-coder roles", errors);

  expect(state.participant_information_prepared === true && state.participant_information_approved_for_distribution === false, "participant-information status must remain prepared but not approved for distribution", errors);
  expect(state.consent_template_prepared === true && state.consent_requested === false && state.consent_recorded === false, "consent must remain unrequested and unrecorded", errors);
  expect(state.post_task_price_question_prepared === true && state.post_task_price_question_approved_for_use === false, "post-task price question must remain prepared but not approved for use", errors);
  expect(state.qualification_criteria_prepared === true && state.candidates_identified === false && state.candidates_selected === false && state.alternates_identified === false, "no candidate or alternate may be identified or selected", errors);
  for (const key of ["private_storage_location_selected", "private_access_list_selected", "retention_period_approved", "deletion_process_approved"]) expect(state[key] === false, `current_state.${key} must remain false`, errors);
  expect(state.synthetic_task_packet_prepared_privately === true && state.synthetic_task_packet_distributed === false, "private packet must be prepared but undistributed", errors);
  expect(state.human_evidence_records === 0 && state.price_evidence_records === 0 && state.research_ratings_created === 0, "precontact package must contain zero human, price, and research-rating records", errors);

  expect(finance.bluedot_request_amount_usd === null, "BlueDot request amount must remain unset", errors);
  expect(finance.individual_role_allocations_usd === null, "individual role allocations must remain unset", errors);
  expect(finance.T1_exercise_compensation_model === null && finance.T1_exercise_compensation_amounts_usd === null, "T1 compensation terms must remain undecided", errors);
  expect(finance.payment_or_reimbursement_promise_created === false && finance.existing_pilot_honoraria_plan_amended === false, "precontact package must not create a payment promise or amend the pilot budget", errors);
  expect(finance.later_owner_financial_decision_required_before_contact === true, "later owner financial decision must be required before contact", errors);

  expect(ethics.T1_is_not_the_48_critique_research_study === true, "T1 must remain separate from the 48-critique study", errors);
  expect(ethics.T1_human_activity_classification_determined === false, "human-activity classification must remain undetermined", errors);
  expect(ethics.applicable_ethics_legal_or_institutional_review_complete === false, "applicable review must not be represented as complete", errors);
  expect(ethics.no_exemption_claimed === true && ethics.future_collection_must_resolve_applicable_review_requirements === true, "precontact package must not claim an exemption", errors);
  expect(ethics.synthetic_rehearsal_outputs_excluded_from_research_dataset === true && ethics.synthetic_rehearsal_outputs_excluded_from_model_evaluation === true, "synthetic rehearsal outputs must remain excluded from research and model evaluation", errors);

  expect(gate.gate_id === "BLUEDOT_T1_CONTACT_AND_ACCESS_GATE_V1" && gate.status === "closed", "contact-and-access gate must remain closed", errors);
  expect(Array.isArray(gate.must_approve_together_before_any_contact_or_access) && gate.must_approve_together_before_any_contact_or_access.length >= 10, "later owner gate is incomplete", errors);
  expect(gate.partial_approval_authorizes_contact === false && gate.preparation_completion_authorizes_contact === false, "partial or preparation approval must not authorize contact", errors);

  for (const marker of INFORMATION_MARKERS) expect(String(participantInformation ?? "").includes(marker), `participant-information document must preserve marker: ${marker}`, errors);
  for (const marker of CONSENT_MARKERS) expect(String(consentDocument ?? "").includes(marker), `consent document must preserve marker: ${marker}`, errors);
  for (const marker of PRICE_QUESTION_MARKERS) expect(String(priceQuestion ?? "").includes(marker), `price-question document must preserve marker: ${marker}`, errors);
  for (const marker of QUALIFICATION_MARKERS) expect(String(qualificationDocument ?? "").includes(marker), `qualification document must preserve marker: ${marker}`, errors);
  for (const marker of STORAGE_MARKERS) expect(String(storageDocument ?? "").includes(marker), `storage document must preserve marker: ${marker}`, errors);
  for (const marker of CHECKLIST_MARKERS) expect(String(operatorChecklist ?? "").includes(marker), `operator checklist must preserve marker: ${marker}`, errors);
  for (const marker of READBACK_MARKERS) expect(String(readback ?? "").includes(marker), `readback must preserve marker: ${marker}`, errors);

  validateConsentTemplate(consentTemplate, errors);
  validateSelectionTemplate(selectionTemplate, errors);
  validateEvidenceSchema(evidenceSchema, errors);
  validateEvidenceTemplate(evidenceTemplate, errors);
  const packet = validatePacketManifest(packetManifest, c, errors);

  const selectedCandidateCount = Array.isArray(selectionTemplate?.slots)
    ? selectionTemplate.slots.filter((slot) => slot?.selected === true || nonEmpty(slot?.controlled_candidate_id)).length
    : 0;

  let privatePacketHashVerified = false;
  let privatePacketContentVerified = false;
  if (privatePacketBytes !== null) {
    const actual = createHash("sha256").update(privatePacketBytes).digest("hex");
    expect(actual === packet.byte_sha256, "private packet byte SHA-256 does not match the public manifest", errors);
    privatePacketHashVerified = actual === packet.byte_sha256;
    try {
      const privatePacket = JSON.parse(privatePacketBytes.toString("utf8"));
      privatePacketContentVerified = validatePrivatePacket(privatePacket, packet, errors);
    } catch (error) {
      errors.push(`private packet is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return {
    status: errors.length ? "fail" : "pass",
    contract_id: c.contract_id ?? null,
    parent_protocol_contract_id: deps.parent_protocol_contract_id ?? null,
    parent_protocol_repository_head: deps.parent_protocol_repository_head ?? null,
    prepared_artifact_count: Array.isArray(c.prepared_artifacts) ? c.prepared_artifacts.length : 0,
    role_slot_count: Array.isArray(selectionTemplate?.slots) ? selectionTemplate.slots.length : 0,
    selected_candidate_count: selectedCandidateCount,
    consent_status: consentTemplate?.controlled_record?.consent_status ?? null,
    storage_effective: false,
    private_packet_sha256: packet.byte_sha256 ?? null,
    private_packet_hash_verified: privatePacketHashVerified,
    private_packet_content_verified: privatePacketContentVerified,
    human_evidence_records: state.human_evidence_records ?? null,
    price_evidence_records: state.price_evidence_records ?? null,
    research_ratings_created: state.research_ratings_created ?? null,
    bluedot_request_amount_usd: finance.bluedot_request_amount_usd ?? null,
    external_authorization_false_count: REQUIRED_EXTERNAL_FALSE.filter((key) => auth[key] === false).length,
    contact_and_access_gate: gate.status ?? null,
    errors,
  };
}

function validateConsentTemplate(template, errors) {
  const t = object(template);
  const r = object(t.controlled_record);
  expect(t.template_id === "mp-bluedot-t1-consent-record-template-v1" && t.template_version === 1, "consent template identity/version is wrong", errors);
  expect(t.status === "blank_precontact_template_not_for_use", "consent template must remain blank and not for use", errors);
  expect(r.consent_record_id === null && r.evidence_person_id === null && r.role === null, "consent template must not contain a person or role assignment", errors);
  expect(r.consent_status === "not_requested", "consent status must remain not_requested", errors);
  for (const key of ["participant_information_received", "questions_answered", "all_required_affirmations", "aggregate_use_consent"]) expect(r[key] === false, `consent controlled_record.${key} must remain false`, errors);
  for (const key of ["signed_or_affirmed_at", "recording_method", "recorded_by_controlled_id", "withdrawn_at", "withdrawal_scope", "withdrawal_processed_at"]) expect(r[key] === null, `consent controlled_record.${key} must remain null`, errors);
  expect(Array.isArray(t.required_affirmation_keys) && t.required_affirmation_keys.length >= 15, "consent affirmation set is incomplete", errors);
  expect(Object.keys(object(t.affirmations)).length === 0, "blank consent template must not contain affirmations", errors);
  expect(t.repository_boundary?.filled_copy_must_not_be_committed === true && t.repository_boundary?.consent_requested_by_this_template === false && t.repository_boundary?.consent_recorded_by_this_template === false, "consent repository boundary changed", errors);
  rejectPII(t, "consent template", errors);
}

function validateSelectionTemplate(template, errors) {
  const t = object(template);
  expect(t.template_id === "mp-bluedot-t1-candidate-selection-template-v1" && t.template_version === 1, "selection template identity/version is wrong", errors);
  expect(t.status === "blank_precontact_template_no_candidates", "selection template must remain blank with no candidates", errors);
  expect(t.selection_record_id === null && t.packet_sha256 === null && t.approval_record_id === null && t.approved_at === null, "selection template must not contain an approval or packet assignment", errors);
  const slots = Array.isArray(t.slots) ? t.slots : [];
  expect(slots.length === 4, "selection template must contain exactly four empty role slots", errors);
  const expected = new Map([["T1_RATER_1","rater"],["T1_RATER_2","rater"],["T1_CODER_1","cause_coder"],["T1_CODER_2","cause_coder"]]);
  for (const slot of slots) {
    expect(expected.get(slot?.slot_id) === slot?.role, `selection slot ${slot?.slot_id ?? "unknown"} has the wrong role`, errors);
    expect(slot?.controlled_candidate_id === null, `${slot?.slot_id ?? "slot"} must not contain a candidate id`, errors);
    for (const key of ["identified","screened","selected","alternate","adult_confirmed","qualification_documented_privately","conflict_review_complete","prior_exposure_review_complete","calibration_complete","participant_information_approved_and_received","consent_recorded","private_storage_ready","packet_access_authorized"]) expect(slot?.[key] === false, `${slot?.slot_id ?? "slot"}.${key} must remain false`, errors);
    expect(slot?.manual_acceptance_decision === null, `${slot?.slot_id ?? "slot"}.manual_acceptance_decision must remain null`, errors);
  }
  expect(Array.isArray(t.alternates) && t.alternates.length === 0, "selection template must contain no alternates", errors);
  expect(t.role_separation?.distinct_people_required === 4 && t.role_separation?.same_person_cross_role_prohibited === true && t.role_separation?.project_owner_may_fill_slot === false, "selection role-separation rules changed", errors);
  for (const value of Object.values(object(t.current_counts))) expect(value === 0, "selection current counts must all remain zero", errors);
  for (const [key, value] of Object.entries(object(t.authorization))) expect(value === false, `selection authorization.${key} must remain false`, errors);
  expect(t.repository_boundary?.filled_copy_must_not_be_committed === true && t.repository_boundary?.names_emails_phones_profile_urls_jurisdictions_and_payment_details_prohibited === true, "selection repository boundary changed", errors);
  rejectPII(t, "selection template", errors);
}

function validateEvidenceSchema(schema, errors) {
  const s = object(schema);
  expect(s.$schema === "https://json-schema.org/draft/2020-12/schema", "private evidence schema draft is wrong", errors);
  expect(s.$id === "https://www.metaphilosophy.org/schemas/bluedot-t1-private-evidence-v1.schema.json", "private evidence schema id is wrong", errors);
  expect(s.type === "object" && s.additionalProperties === false, "private evidence schema must be a closed object", errors);
  for (const key of ["people","work_units","price_records","authorization","claim_boundary"]) expect(s.properties?.[key], `private evidence schema is missing ${key}`, errors);
  expect(s.properties?.people?.minItems === 4 && s.properties?.people?.maxItems === 4, "private evidence schema must require exactly four people", errors);
  expect(s.properties?.work_units?.minItems === 72 && s.properties?.work_units?.maxItems === 72, "private evidence schema must require exactly 72 timing records", errors);
  expect(s.properties?.price_records?.minItems === 4 && s.properties?.price_records?.maxItems === 4, "private evidence schema must require exactly four price records", errors);
  expect(s.$defs?.workUnit?.properties?.timing_method?.const === "monotonic_active_timer_v1", "private evidence schema timing method is wrong", errors);
  expect(s.$defs?.workUnit?.properties?.imputed?.const === false, "private evidence schema must prohibit imputation", errors);
  expect(s.$defs?.priceRecord?.properties?.nonbinding?.const === true, "private evidence schema must preserve nonbinding price records", errors);
  for (const key of ["research_ratings_created","research_start_authorized","payment_authorized","grant_submission_authorized","grant_amount_selected","public_participant_level_data_authorized"]) expect(s.$defs?.claimBoundary?.properties?.[key]?.const === false, `private evidence schema claimBoundary.${key} must remain false`, errors);
  expect(s["x-metaphilosophy-privacy-boundary"]?.filled_instances_must_not_be_committed === true && s["x-metaphilosophy-privacy-boundary"]?.legal_names_contact_details_jurisdictions_payment_details_and_identity_link_keys_prohibited === true, "private evidence schema privacy boundary changed", errors);
}

function validateEvidenceTemplate(template, errors) {
  const t = object(template);
  expect(t.template_id === "mp-bluedot-t1-private-evidence-template-v1" && t.template_version === 1, "private evidence template identity/version is wrong", errors);
  expect(t.status === "blank_precontact_template_no_human_evidence", "private evidence template must remain blank", errors);
  expect(t.private_packet_sha256 === null && t.evidence_id === null && t.started_at === null && t.completed_at === null, "private evidence template must not bind a live evidence run", errors);
  for (const [key, value] of Object.entries(object(t.authorization))) {
    if (key === "approval_record_ids") expect(Array.isArray(value) && value.length === 0, "private evidence template must contain no approval record ids", errors);
    else if (key === "approved_at") expect(value === null, "private evidence template approved_at must remain null", errors);
    else expect(value === false, `private evidence template authorization.${key} must remain false`, errors);
  }
  for (const key of ["people","work_units","price_records","defects"]) expect(Array.isArray(t[key]) && t[key].length === 0, `private evidence template ${key} must remain empty`, errors);
  expect(sameSet(t.self_check_selection?.selected_slots, ["P1/C2","P2/C3"]), "private evidence template self-check selection changed", errors);
  for (const [key, value] of Object.entries(object(t.claim_boundary))) expect(value === false, `private evidence template claim_boundary.${key} must remain false`, errors);
  expect(t.repository_boundary?.template_only === true && t.repository_boundary?.filled_instance_must_not_be_committed === true && t.repository_boundary?.human_evidence_records === 0 && t.repository_boundary?.price_evidence_records === 0, "private evidence template repository boundary changed", errors);
  rejectPII(t, "private evidence template", errors);
}

function validatePacketManifest(manifest, contract, errors) {
  const m = object(manifest);
  const p = object(m.packet);
  expect(m.manifest_id === "mp-bluedot-t1-synthetic-task-packet-manifest-v1" && m.manifest_version === 1, "packet manifest identity/version is wrong", errors);
  expect(m.status === "private_packet_hash_bound_not_committed_not_distributed", "packet manifest status must remain private and undistributed", errors);
  expect(m.parent_precontact_contract_id === contract.contract_id, "packet manifest must bind the precontact contract", errors);
  expect(p.packet_id === "mp-bluedot-t1-synthetic-task-packet-v1" && p.packet_version === 1, "private packet identity/version is wrong", errors);
  expect(/^[a-f0-9]{64}$/.test(String(p.byte_sha256 ?? "")), "private packet manifest must contain a SHA-256", errors);
  expect(p.byte_sha256 === contract.private_packet?.byte_sha256, "private packet SHA differs between contract and manifest", errors);
  for (const key of ["contains_only_original_synthetic_material","stored_outside_repository"]) expect(p[key] === true, `packet.${key} must remain true`, errors);
  for (const key of ["committed_to_repository","distributed","approved_for_T1_access"]) expect(p[key] === false, `packet.${key} must remain false`, errors);
  for (const [key, value] of Object.entries(EXACT_GEOMETRY)) expect(m.geometry?.[key] === value, `packet geometry.${key} must equal ${value}`, errors);
  expect(sameSet(m.slot_inventory?.position_slots, ["P1","P2"]), "packet position slots changed", errors);
  expect(sameSet(m.slot_inventory?.critique_slots, ["P1/C1","P1/C2","P1/C3","P1/C4","P2/C1","P2/C2","P2/C3","P2/C4"]), "packet critique slots changed", errors);
  expect(sameSet(m.slot_inventory?.self_check_slots, ["P1/C2","P2/C3"]), "packet self-check slots changed", errors);
  expect(sameSet(m.slot_inventory?.reconciliation_slots, ["REC_01","REC_02"]), "packet reconciliation slots changed", errors);
  for (const key of ["position_or_critique_text_in_manifest","calibration_text_in_manifest","reconciliation_text_in_manifest","human_scores_or_expected_answers_in_manifest"]) expect(m.content_boundary?.[key] === false, `packet content_boundary.${key} must remain false`, errors);
  expect(m.content_boundary?.private_packet_required_for_future_access === true && m.content_boundary?.hash_must_be_reverified_before_future_access === true && m.content_boundary?.packet_replacement_requires_new_manifest_and_owner_decision === true, "packet future-access controls changed", errors);
  expect(m.content_boundary?.master_operator_packet_direct_distribution_prohibited === true && m.content_boundary?.participant_specific_private_projection_required === true && m.content_boundary?.generated_bundle_hash_required === true, "packet manifest must require private role-specific projections and prohibit master-packet distribution", errors);
  expect(m.scope_limitations?.representative_sample_of_full_pilot_topics_or_difficulty === false && m.scope_limitations?.automatic_linear_extrapolation_authorized === false, "packet manifest must not authorize representativeness or automatic extrapolation", errors);
  expect(m.scope_limitations?.price_evidence_scope_specific === true && m.scope_limitations?.packet_hash_required_in_any_later_timing_or_price_claim === true, "packet manifest evidence must remain scope- and hash-specific", errors);
  for (const [key, value] of Object.entries(object(m.authorization))) expect(value === false, `packet authorization.${key} must remain false`, errors);
  return p;
}


function validatePrivatePacket(privatePacket, manifestPacket, errors) {
  const before = errors.length;
  const p = object(privatePacket);
  expect(p.packet_id === manifestPacket.packet_id && p.packet_version === manifestPacket.packet_version, "private packet identity/version does not match the manifest", errors);
  expect(p.data_class === "private_synthetic_workload_measurement_packet", "private packet data class is wrong", errors);
  expect(p.status === "prepared_for_owner_review_not_authorized_for_distribution", "private packet status must remain prepared but undistributed", errors);
  expect(p.parent_protocol_contract_id === "mp-bluedot-timing-price-validation-v1", "private packet parent protocol id is wrong", errors);
  expect(p.parent_protocol_repository_head === "deb610d86c7ead0e530e81c0ed8492cf49772e3c", "private packet parent repository head is wrong", errors);
  for (const key of ["creates_research_ratings","counts_as_scientific_validation","counts_as_expert_evidence_before_qualified_people_complete","authorized_for_distribution","authorized_for_human_timing_collection","authorized_for_price_collection","authorized_for_payment_or_payment_promise"]) expect(p.claim_boundary?.[key] === false, `private packet claim_boundary.${key} must remain false`, errors);
  expect(p.claim_boundary?.synthetic_only === true, "private packet must remain synthetic only", errors);
  for (const [key, value] of Object.entries(EXACT_GEOMETRY)) expect(p.geometry?.[key] === value, `private packet geometry.${key} must equal ${value}`, errors);
  expect(sameSet(p.rating_dimensions, ["centrality","strength","correctness","clarity","dead_weight","single_issue","overall"]), "private packet rating dimensions changed", errors);
  expect(Array.isArray(p.cause_codes) && p.cause_codes.length === 9 && p.cause_codes.includes("unresolved_or_indeterminate"), "private packet cause-code taxonomy is incomplete", errors);
  expect(p.timing_instructions?.method === "monotonic_active_timer_v1" && p.timing_instructions?.no_imputation === true, "private packet timing boundary changed", errors);
  expect(Array.isArray(p.calibration?.rater) && p.calibration.rater.length === 2, "private packet must contain two rater calibration items", errors);
  expect(Array.isArray(p.calibration?.cause_coder) && p.calibration.cause_coder.length === 2, "private packet must contain two cause-coder calibration items", errors);
  expect(p.calibration?.qualification_boundary?.automatic_numeric_pass_threshold === null && p.calibration?.qualification_boundary?.manual_protocol_comprehension_review_required === true, "private packet calibration must remain manual and non-numeric", errors);
  const positions = Array.isArray(p.positions) ? p.positions : [];
  expect(positions.length === 2, "private packet must contain exactly two positions", errors);
  const positionSlots = new Set();
  const critiqueSlots = new Set();
  for (const position of positions) {
    expect(["P1","P2"].includes(position?.position_slot), "private packet contains an unsupported position slot", errors);
    positionSlots.add(position?.position_slot);
    expect(typeof position?.position_text === "string" && position.position_text.trim().length >= 200, `${position?.position_slot ?? "position"} text is missing or too short`, errors);
    const critiques = Array.isArray(position?.critiques) ? position.critiques : [];
    expect(critiques.length === 4, `${position?.position_slot ?? "position"} must contain four critiques`, errors);
    for (const critique of critiques) {
      critiqueSlots.add(critique?.critique_slot);
      expect(typeof critique?.critique_text === "string" && critique.critique_text.trim().length >= 80, `${critique?.critique_slot ?? "critique"} text is missing or too short`, errors);
    }
  }
  expect(sameSet([...positionSlots], ["P1","P2"]), "private packet position slots changed", errors);
  expect(sameSet([...critiqueSlots], ["P1/C1","P1/C2","P1/C3","P1/C4","P2/C1","P2/C2","P2/C3","P2/C4"]), "private packet critique slots changed", errors);
  expect(sameSet(p.self_check_selection?.selected_slots, ["P1/C2","P2/C3"]), "private packet self-check selection changed", errors);
  expect(p.self_check_selection?.selection_uses_no_human_scores_or_disagreement === true, "private packet self-check selection must remain outcome-independent", errors);
  expect(Array.isArray(p.reconciliation_vignettes) && p.reconciliation_vignettes.length === 2, "private packet must contain exactly two reconciliation vignettes", errors);
  expect(p.submission_boundary?.future_rater_records_are_workload_rehearsal_only === true && p.submission_boundary?.future_cause_codes_are_workload_rehearsal_only === true, "private packet outputs must remain workload rehearsal only", errors);
  expect(p.submission_boundary?.exclude_from_metaphilosophy_dataset === true && p.submission_boundary?.exclude_from_model_evaluation === true && p.submission_boundary?.exclude_from_scientific_claims === true, "private packet outputs must remain excluded from dataset, evaluation, and claims", errors);
  expect(p.scope_limitations?.representative_sample_of_full_pilot_topics_or_difficulty === false && p.scope_limitations?.supports_automatic_linear_extrapolation_to_full_pilot === false, "private packet must not claim representativeness or automatic extrapolation", errors);
  expect(p.scope_limitations?.price_evidence_applies_only_to_the_completed_frozen_scope === true && p.scope_limitations?.timing_evidence_must_be_reported_with_packet_identity_and_hash === true, "private packet evidence must remain scope- and hash-specific", errors);
  expect(Array.isArray(p.task_sequence_by_role?.rater) && p.task_sequence_by_role.rater.length === 23, "private packet rater task sequence is incomplete", errors);
  expect(Array.isArray(p.task_sequence_by_role?.cause_coder) && p.task_sequence_by_role.cause_coder.length === 13, "private packet cause-coder task sequence is incomplete", errors);
  for (const key of ["position_conclusion","critique_interpretation","initial_rating","blind_self_check","initial_cause_code","reconciliation","defect_report","post_task_price_response"]) expect(p.response_templates?.[key], `private packet response template ${key} is missing`, errors);
  expect(p.response_templates?.initial_rating?.initial_record_may_be_overwritten === false && p.response_templates?.blind_self_check?.may_overwrite_predecessor === false, "private packet must preserve append-only rating and self-check records", errors);
  expect(p.response_templates?.initial_cause_code?.numeric_scores_visible === false && p.response_templates?.initial_cause_code?.other_coder_code_visible === false, "private packet cause coding must remain score- and peer-code-blind", errors);
  expect(p.response_templates?.reconciliation?.may_overwrite_initial_codes === false && p.response_templates?.reconciliation?.forced_consensus_prohibited === true, "private packet reconciliation must remain non-overwriting and non-forced", errors);
  expect(p.response_templates?.post_task_price_response?.applies_only_to_completed_frozen_scope === true && p.response_templates?.post_task_price_response?.creates_payment_promise === false && p.response_templates?.post_task_price_response?.selects_grant_amount === false, "private packet price response must remain scope-specific, nonbinding, and nonselecting", errors);
  for (const value of Object.values(object(p.unresolved_pre_access_parameters))) expect(value === null, "private packet pre-access parameters must remain unresolved", errors);
  for (const key of ["all_rater_position_and_critique_interpretations_lock_before_cause_coder_packet_generation","blind_self_checks_follow_their_predecessor_initial_rating_and_precede_peer_model_aggregate_cause_discussion_or_adjudication_exposure","cause_coder_pairs_are_derived_only_from_two_locked_role_masked_interpretation_fingerprints","numeric_scores_and_score_gaps_excluded_from_initial_cause_coder_packets","both_initial_cause_codes_lock_before_reconciliation_rehearsal","reconciliation_may_not_overwrite_initial_codes","unattended_waiting_between_stages_not_counted_as_active_time"]) expect(p.sequencing_and_derivation?.[key] === true, `private packet sequencing_and_derivation.${key} must remain true`, errors);
  expect(p.participant_bundle_projection?.master_operator_packet_direct_distribution_prohibited === true && p.participant_bundle_projection?.participant_specific_bundles_generated_only_after_later_access_authorization === true && p.participant_bundle_projection?.generated_bundles_private_outside_repository === true && p.participant_bundle_projection?.generated_bundle_hash_required === true && p.participant_bundle_projection?.role_mask_mapping_private === true, "private packet participant-bundle projection boundary changed", errors);
  rejectPII(p, "private packet", errors);
  return errors.length === before;
}

function rejectPII(value, label, errors) {
  const keys = findKeys(value, FORBIDDEN_PII_KEYS);
  if (keys.length) errors.push(`${label} contains prohibited PII-like keys: ${keys.join(", ")}`);
  const text = JSON.stringify(value);
  for (const pattern of PII_LIKE_TEXT) if (pattern.test(text)) errors.push(`${label} contains PII-like text matching ${pattern}`);
}

function findKeys(value, forbidden, path = "$", found = []) {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) findKeys(value[i], forbidden, `${path}[${i}]`, found);
    return found;
  }
  if (!value || typeof value !== "object") return found;
  for (const [key, child] of Object.entries(value)) {
    const childPath = `${path}.${key}`;
    if (forbidden.has(key)) found.push(childPath);
    findKeys(child, forbidden, childPath, found);
  }
  return found;
}

export async function readAndValidateBlueDotT1PrecontactPreparation(
  root = resolve(import.meta.dirname, ".."),
  { privatePacketPath = null } = {},
) {
  const paths = [
    T1_PRECONTACT_CONTRACT_PATH,
    PARENT_PROTOCOL_PATH,
    T1_PARTICIPANT_INFORMATION_PATH,
    T1_CONSENT_DOCUMENT_PATH,
    T1_PRICE_QUESTION_PATH,
    T1_QUALIFICATION_DOCUMENT_PATH,
    T1_STORAGE_DOCUMENT_PATH,
    T1_OPERATOR_CHECKLIST_PATH,
    T1_CONSENT_TEMPLATE_PATH,
    T1_SELECTION_TEMPLATE_PATH,
    T1_EVIDENCE_SCHEMA_PATH,
    T1_EVIDENCE_TEMPLATE_PATH,
    T1_PACKET_MANIFEST_PATH,
    T1_READBACK_PATH,
  ];
  const contents = await Promise.all(paths.map((path) => readFile(resolve(root, path), "utf8")));
  const privatePacketBytes = privatePacketPath ? await readFile(resolve(privatePacketPath)) : null;
  return validateBlueDotT1PrecontactPreparation({
    contract: JSON.parse(contents[0]),
    parentContract: JSON.parse(contents[1]),
    participantInformation: contents[2],
    consentDocument: contents[3],
    priceQuestion: contents[4],
    qualificationDocument: contents[5],
    storageDocument: contents[6],
    operatorChecklist: contents[7],
    consentTemplate: JSON.parse(contents[8]),
    selectionTemplate: JSON.parse(contents[9]),
    evidenceSchema: JSON.parse(contents[10]),
    evidenceTemplate: JSON.parse(contents[11]),
    packetManifest: JSON.parse(contents[12]),
    readback: contents[13],
    privatePacketBytes,
  });
}

function parsePrivatePacketArg(argv) {
  const index = argv.indexOf("--private-packet");
  if (index === -1) return null;
  if (!argv[index + 1] || argv[index + 1].startsWith("--")) throw new Error("--private-packet requires an absolute or relative file path");
  return argv[index + 1];
}

function object(value) { return value && typeof value === "object" && !Array.isArray(value) ? value : {}; }
function sameSet(actual, expected) { return JSON.stringify([...new Set(actual ?? [])].sort()) === JSON.stringify([...new Set(expected)].sort()); }
function nonEmpty(value) { return typeof value === "string" && value.trim().length > 0; }
function expect(condition, message, errors) { if (!condition) errors.push(message); }

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : null;
if (invokedPath === fileURLToPath(import.meta.url)) {
  try {
    const privatePacketPath = parsePrivatePacketArg(process.argv.slice(2));
    const report = await readAndValidateBlueDotT1PrecontactPreparation(undefined, { privatePacketPath });
    console.log(JSON.stringify(report, null, 2));
    if (report.status !== "pass") process.exitCode = 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
