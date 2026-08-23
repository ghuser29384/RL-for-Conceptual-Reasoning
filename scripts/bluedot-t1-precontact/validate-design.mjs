import { CAUSES, DIMS, countCritiques, expect, obj, sameSet } from "./constants.mjs";

export function validateGeometry(contract, task, errors) {
  const geometry = obj(contract.measurement_geometry);
  const expected = {
    positions: 2, critiques_per_position: 4, paired_critique_units: 8,
    rater_people: 2, cause_coder_people: 2, distinct_people: 4,
    per_rater_initial_ratings: 8, per_rater_blind_self_checks: 2,
    per_cause_coder_initial_cause_codes: 8, per_cause_coder_reconciliation_rehearsals: 2,
    total_timing_records: 72,
  };
  for (const [key, value] of Object.entries(expected)) {
    expect(geometry[key] === value, `measurement_geometry.${key} must equal ${value}`, errors);
  }
  expect(geometry.same_person_may_fill_rater_and_cause_coder_roles === false, "rater/coder role overlap must remain prohibited", errors);
  expect(task.measurement_geometry?.total_timing_records === 72, "task packet must preserve 72 timing records", errors);

  const caps = obj(contract.burden_safety_caps);
  expect(caps.are_estimates === false && caps.no_imputation === true && caps.no_pressure_to_finish === true, "burden caps must remain non-estimated, non-imputed, and voluntary", errors);
  expect(caps.rater?.maximum_active_minutes === 180 && caps.rater?.maximum_wall_clock_minutes === 240 && caps.rater?.maximum_sessions === 2, "rater burden caps changed", errors);
  expect(caps.cause_coder?.maximum_active_minutes === 120 && caps.cause_coder?.maximum_wall_clock_minutes === 180 && caps.cause_coder?.maximum_sessions === 2, "cause-coder burden caps changed", errors);
  expect(caps.cap_reached_action === "stop_record_incomplete_route_to_needs_scope_revision", "burden-cap stop action changed", errors);
}

export function validateTask(task, errors) {
  expect(task.packet_id === "mp-bluedot-t1-synthetic-task-packet-v1", "task packet id changed", errors);
  expect(task.status === "prepared_under_owner_precontact_authorization_only_not_distributable", "task packet must remain nondistributable", errors);
  expect(task.content_class === "original_synthetic_protocol_measurement_material", "task content class changed", errors);

  const rights = obj(task.rights_and_use);
  expect(rights.project_authored_original_text === true && rights.contains_lmca_item_text === false && rights.contains_protected_or_unpublished_research_items === false, "task source boundary changed", errors);
  for (const key of ["permanently_excluded_from_48_critique_pilot", "permanently_excluded_from_training_data", "permanently_excluded_from_model_evaluation", "permanently_excluded_from_benchmark_release"]) {
    expect(rights[key] === true, `task rights.${key} must remain true`, errors);
  }
  expect(rights.counts_as_research_rating_data === false, "task output must not count as research data", errors);
  expect(task.delivery_boundary?.distribution_authorized === false && task.delivery_boundary?.participant_access_authorized === false && task.delivery_boundary?.contact_authorized === false, "task delivery must remain blocked", errors);
  expect(task.delivery_boundary?.no_identity_or_invitation_token_present === true, "task packet must contain no identity/token", errors);

  const positions = Array.isArray(task.measurement_positions) ? task.measurement_positions : [];
  expect(positions.length === 2 && positions.every((p) => Array.isArray(p.critiques) && p.critiques.length === 4), "task must contain exactly two positions with four critiques each", errors);
  expect(countCritiques(task) === 8, "task must contain eight critiques", errors);
  expect(sameSet(task.rater_orientation?.rubric_dimensions, DIMS), "rater rubric dimensions changed", errors);
  expect(sameSet(task.cause_coder_orientation?.cause_codes, CAUSES), "cause-code set changed", errors);
  expect(task.self_check_selection?.frozen_before_timed_work === true && sameSet(task.self_check_selection?.selected_slots, ["P1/C1", "P2/C1"]), "self-check selection changed", errors);
  expect(task.cause_coding_packet_generation?.generation_authorized === false, "cause packet generation must remain unauthorized", errors);

  const pricing = obj(task.pricing_question);
  expect(pricing.nonbinding === true && pricing.prices_projected_full_role_not_t1_sample === true, "pricing question must remain nonbinding and full-role scoped", errors);
  expect(String(pricing.exact_prompt ?? "").includes("not the sample exercise") && String(pricing.exact_prompt ?? "").includes("does not affect acceptance"), "exact price prompt lost independence/full-role wording", errors);
  for (const [key, value] of Object.entries(obj(task.authorization_boundary))) {
    expect(value === false, `task authorization_boundary.${key} must remain false`, errors);
  }
}
