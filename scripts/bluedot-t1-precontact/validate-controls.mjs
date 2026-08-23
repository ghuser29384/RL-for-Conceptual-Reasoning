import { CANDIDATE_AUTH_KEYS, SLOTS, expect, findPropertyNames, obj, sameSet } from "./constants.mjs";

export function validateCandidateTemplate(candidates, errors) {
  expect(candidates.template_id === "mp-bluedot-t1-candidate-selection-template-v1", "candidate template id changed", errors);
  expect(candidates.status === "empty_public_template_no_candidates_selected_or_researched", "candidate template status changed", errors);
  const slots = Array.isArray(candidates.slots) ? candidates.slots : [];
  expect(slots.length === 4 && sameSet(slots.map((s) => s.slot_id), SLOTS), "candidate slot set changed", errors);
  expect(slots.filter((s) => s.role === "rater").length === 2 && slots.filter((s) => s.role === "cause_coder").length === 2, "candidate role counts changed", errors);
  for (const slot of slots) {
    expect(slot.status === "unfilled", `${slot.slot_id}.status must remain unfilled`, errors);
    for (const key of ["candidate_reference", "legal_name", "email_or_contact_route", "profile_url", "qualification_record_ref", "writing_or_research_evidence_ref", "selection_decision", "selection_reason_code", "selected_at"]) {
      expect(slot[key] === null, `${slot.slot_id}.${key} must remain null`, errors);
    }
    expect(Array.isArray(slot.topic_coverage) && slot.topic_coverage.length === 0, `${slot.slot_id}.topic_coverage must remain empty`, errors);
    expect(slot.contact_authorized === false && slot.access_authorized === false, `${slot.slot_id} contact/access must remain false`, errors);
  }
  for (const key of ["candidate_references", "selected_people", "contact_routes", "contacts_made", "consents_obtained", "invitations_issued"]) {
    expect(candidates.current_counts?.[key] === 0, `candidate current_counts.${key} must remain zero`, errors);
  }
  expect(candidates.contact_gate?.contact_ready === false, "candidate contact gate must remain closed", errors);
  for (const key of CANDIDATE_AUTH_KEYS) {
    expect(candidates.authorization_boundary?.[key] === false, `candidate authorization_boundary.${key} must remain false`, errors);
  }
}

export function validateConsent(consent, contract, errors) {
  expect(consent.template_id === "mp-bluedot-t1-consent-record-template-v1", "consent template id changed", errors);
  expect(consent.status === "unpopulated_precontact_template_no_consent_collected", "consent template status changed", errors);
  for (const value of Object.values(obj(consent.record_fields))) expect(value === null, "all consent record fields must remain null", errors);
  for (const [key, value] of Object.entries(obj(consent.required_affirmations))) expect(value === false, `consent affirmation ${key} must remain false`, errors);
  for (const [key, value] of Object.entries(obj(consent.separate_optional_permissions))) expect(value === false, `optional permission ${key} must remain false`, errors);
  expect(consent.current_state?.participant_exists === false && consent.current_state?.consent_requested === false && consent.current_state?.consent_recorded === false, "consent current state must remain empty", errors);
  expect(consent.privacy_boundary?.identity_mapping_held_separately === true && consent.privacy_boundary?.pseudonymous_evidence_record_only === true, "consent privacy boundary changed", errors);
  expect(consent.participant_information?.sha256 === contract.artifacts?.participant_information?.sha256, "consent participant-information hash mismatch", errors);
  expect(consent.task_packet?.sha256 === contract.artifacts?.synthetic_task_packet?.sha256, "consent task-packet hash mismatch", errors);
  for (const [key, value] of Object.entries(obj(consent.authorization_boundary))) expect(value === false, `consent authorization_boundary.${key} must remain false`, errors);
}

export function validatePrivateSchema(schema, errors) {
  expect(schema.$id === "https://www.metaphilosophy.org/schemas/bluedot-t1-private-evidence-v1.schema.json", "private schema id changed", errors);
  expect(schema.additionalProperties === false, "private schema must reject additional properties", errors);
  expect(schema.properties?.people?.minItems === 4 && schema.properties?.people?.maxItems === 4, "private schema must require four people", errors);
  expect(schema.properties?.work_units?.minItems === 72 && schema.properties?.work_units?.maxItems === 72, "private schema must require 72 timing records", errors);
  expect(schema.properties?.price_records?.minItems === 4 && schema.properties?.price_records?.maxItems === 4, "private schema must require four price records", errors);
  for (const key of ["research_ratings_authorized", "research_start_authorized", "payment_authorized", "grant_submission_authorized", "deployment_authorized", "production_or_staging_mutation_authorized"]) {
    expect(schema.properties?.[key]?.const === false, `private schema ${key} must remain false`, errors);
  }
  const forbidden = new Set(schema["x-forbidden-private-evidence-properties"] ?? []);
  for (const key of ["legal_name", "email", "contact_route", "profile_url", "payment_details", "tax_identifier", "government_id", "identity_document", "qualification_document", "position_text", "critique_text", "free_text_rationale"]) {
    expect(forbidden.has(key), `private schema forbidden list missing ${key}`, errors);
  }
  const accidental = findPropertyNames(schema, forbidden);
  expect(accidental.length === 0, `private schema defines forbidden properties: ${accidental.join(", ")}`, errors);
}

export function validateFinanceReadinessPrivacy(contract, errors) {
  const financial = obj(contract.financial_state);
  for (const key of ["t1_participation_honorarium_usd", "t1_participation_payer", "full_pilot_rater_allocation_usd", "full_pilot_cause_coder_allocation_usd", "bluedot_request_amount_usd"]) {
    expect(financial[key] === null, `financial_state.${key} must remain unset`, errors);
  }
  expect(financial.t1_participation_payment_terms_finalized === false && financial.contact_blocked_while_participation_terms_unset === true, "participation terms/contact boundary changed", errors);
  expect(financial.sample_acceptance_may_depend_on_price_quote === false && financial.price_response_creates_payment_promise === false && financial.price_response_creates_grant_request === false, "price-response independence changed", errors);

  const readiness = obj(contract.readiness);
  expect(readiness.state === "precontact_preparation_complete_contact_blocked" && readiness.precontact_preparation_complete === true, "readiness state changed", errors);
  for (const key of ["participant_information_distributable", "consent_template_operational", "private_storage_confirmed", "t1_participation_terms_finalized", "four_qualified_people_selected", "schedule_and_support_window_set", "owner_roster_and_contact_authorization_recorded", "contact_ready", "evidence_collection_ready"]) {
    expect(readiness[key] === false, `readiness.${key} must remain false`, errors);
  }

  const privacy = obj(contract.privacy_and_retention_candidate);
  expect(privacy.evidence_uses_pseudonymous_ids_only === true && privacy.identity_mapping_and_direct_contacts_stored_separately === true, "privacy identity boundary changed", errors);
  expect(privacy.default_audio_video_screen_recording === false && privacy.public_individual_timing === false && privacy.public_individual_or_two_person_price_amounts === false, "privacy/publication boundary changed", errors);
  expect(privacy.pseudonymous_person_level_retention_max_months === 18 && privacy.final_terms_require_reapproval_before_contact === true && privacy.no_collection_authorized_by_retention_candidate === true, "retention candidate boundary changed", errors);
}
