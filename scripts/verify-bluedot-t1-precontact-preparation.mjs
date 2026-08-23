import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import {
  AUTH_KEYS, PACKET_MARKERS, PARTICIPANT_MARKERS, PATHS, QUALIFICATION_MARKERS,
  countCritiques, expect, obj, sha256,
} from "./bluedot-t1-precontact/constants.mjs";
import { validateGeometry, validateTask } from "./bluedot-t1-precontact/validate-design.mjs";
import {
  validateCandidateTemplate, validateConsent, validateFinanceReadinessPrivacy,
  validatePrivateSchema,
} from "./bluedot-t1-precontact/validate-controls.mjs";

export const BLUEDOT_T1_PRECONTACT_PATHS = PATHS;

export function validateBlueDotT1PrecontactPreparation(input) {
  const errors = [];
  const contract = obj(input.contract);
  const timing = obj(input.timingContract);
  const consent = obj(input.consentTemplate);
  const candidates = obj(input.candidateTemplate);
  const schema = obj(input.privateEvidenceSchema);
  const task = obj(input.taskPacket);
  const raw = obj(input.rawArtifacts);

  expect(contract.contract_id === "mp-bluedot-t1-precontact-preparation-v1", "wrong pre-contact contract id", errors);
  expect(contract.contract_version === 1, "pre-contact contract version must equal 1", errors);
  expect(contract.status === "owner_approved_precontact_preparation_complete_contact_blocked", "pre-contact status changed", errors);
  expect(contract.approved_at === "2026-08-23T12:30:29Z" && contract.approved_by === "Ellen Sun", "owner approval identity or time changed", errors);
  expect(contract.owner_instruction === "Approve T1 pre-contact preparation only.", "owner instruction changed", errors);
  expect(contract.decision_id === "D-032", "decision id must remain D-032", errors);

  expect(timing.contract_id === "mp-bluedot-timing-price-validation-v1", "wrong parent timing protocol", errors);
  expect(timing.status === "owner_approved_protocol_design_only_evidence_not_collected", "parent timing status changed", errors);
  const t1 = obj(timing.stages?.T1_qualified_role_specific_timing_and_price_evidence);
  for (const key of ["requires_separate_owner_authorization_before_contact_or_access", "requires_current_participant_information_and_consent", "requires_private_controlled_storage"]) {
    expect(t1[key] === true, `parent T1.${key} must remain true`, errors);
  }
  expect(timing.authorization_boundary?.authorizes_external_outreach === false, "parent protocol must keep outreach false", errors);
  expect(timing.authorization_boundary?.authorizes_participant_access === false, "parent protocol must keep access false", errors);

  const approval = String(input.approvalDocument ?? "");
  expect(approval.includes("Approve T1 pre-contact preparation only."), "approval must preserve exact owner instruction", errors);
  for (const marker of ["researching, naming, shortlisting, ranking, selecting, or contacting", "issuing an invitation, token, account, protected URL", "merging the draft change", "deploying Preview, staging, or Production"]) {
    expect(approval.includes(marker), `approval boundary missing: ${marker}`, errors);
  }
  const decisions = Array.isArray(input.decisionRegister) ? input.decisionRegister : [];
  expect(decisions.length === 1 && decisions[0]?.id === "D-032", "decision register must contain D-032 only", errors);
  expect(decisions[0]?.approved_at === contract.approved_at, "decision approval time mismatch", errors);
  expect(decisions[0]?.contract_path === PATHS.approval, "decision contract path mismatch", errors);

  let verifiedHashes = 0;
  for (const [key, artifact] of Object.entries(obj(contract.artifacts))) {
    const body = raw[artifact?.path];
    expect(typeof body === "string", `raw artifact missing for ${artifact?.path ?? key}`, errors);
    if (typeof body === "string") {
      expect(sha256(body) === artifact.sha256, `artifact hash mismatch for ${artifact.path}`, errors);
      if (sha256(body) === artifact.sha256) verifiedHashes += 1;
    }
  }

  const scope = obj(contract.preparation_scope);
  for (const key of ["participant_information_prepared", "consent_template_prepared_unpopulated", "qualification_standard_prepared", "four_role_candidate_template_prepared_empty", "private_evidence_schema_prepared", "original_synthetic_task_packet_prepared", "focused_verifier_and_tests_required"]) {
    expect(scope[key] === true, `preparation_scope.${key} must be true`, errors);
  }
  for (const key of ["real_candidate_research_or_selection_performed", "external_contact_performed", "human_evidence_collected", "grant_amount_selected"]) {
    expect(scope[key] === false, `preparation_scope.${key} must be false`, errors);
  }

  validateGeometry(contract, task, errors);
  validateTask(task, errors);
  validateCandidateTemplate(candidates, errors);
  validateConsent(consent, contract, errors);
  validatePrivateSchema(schema, errors);
  validateFinanceReadinessPrivacy(contract, errors);

  for (const marker of PARTICIPANT_MARKERS) expect(String(input.participantInformation ?? "").includes(marker), `participant information missing marker: ${marker}`, errors);
  for (const marker of QUALIFICATION_MARKERS) expect(String(input.qualificationDocument ?? "").includes(marker), `qualification document missing marker: ${marker}`, errors);
  for (const marker of PACKET_MARKERS) expect(String(input.packetDocument ?? "").includes(marker), `packet document missing marker: ${marker}`, errors);
  for (const key of AUTH_KEYS) expect(contract.authorization_boundary?.[key] === false, `authorization_boundary.${key} must remain false`, errors);
  for (const [key, value] of Object.entries(obj(contract.authorization_boundary))) expect(value === false, `authorization_boundary.${key} must remain false`, errors);

  return {
    status: errors.length ? "fail" : "pass",
    contract_id: contract.contract_id ?? null,
    decision_id: contract.decision_id ?? null,
    artifact_hashes_verified: verifiedHashes,
    candidate_slots: Array.isArray(candidates.slots) ? candidates.slots.length : 0,
    filled_candidate_slots: contract.candidate_state?.filled_slots ?? null,
    synthetic_positions: Array.isArray(task.measurement_positions) ? task.measurement_positions.length : 0,
    synthetic_critiques: countCritiques(task),
    total_timing_records: contract.measurement_geometry?.total_timing_records ?? null,
    t1_participation_honorarium_usd: contract.financial_state?.t1_participation_honorarium_usd ?? null,
    bluedot_request_amount_usd: contract.financial_state?.bluedot_request_amount_usd ?? null,
    readiness_state: contract.readiness?.state ?? null,
    contact_ready: contract.readiness?.contact_ready ?? null,
    authorization_false_count: AUTH_KEYS.filter((key) => contract.authorization_boundary?.[key] === false).length,
    errors,
  };
}

export async function readAndValidateBlueDotT1PrecontactPreparation(root = resolve(import.meta.dirname, "..")) {
  const keys = Object.keys(PATHS);
  const texts = await Promise.all(keys.map((key) => readFile(resolve(root, PATHS[key]), "utf8")));
  const byKey = Object.fromEntries(keys.map((key, index) => [key, texts[index]]));
  const rawArtifacts = Object.fromEntries([
    [PATHS.approval, byKey.approval], [PATHS.decisionRegister, byKey.decisionRegister],
    [PATHS.packetDocument, byKey.packetDocument], [PATHS.participantInformation, byKey.participantInformation],
    [PATHS.qualificationDocument, byKey.qualificationDocument], [PATHS.consentTemplate, byKey.consentTemplate],
    [PATHS.candidateTemplate, byKey.candidateTemplate], [PATHS.privateEvidenceSchema, byKey.privateEvidenceSchema],
    [PATHS.taskPacket, byKey.taskPacket],
  ]);
  return validateBlueDotT1PrecontactPreparation({
    contract: JSON.parse(byKey.contract), timingContract: JSON.parse(byKey.timingProtocol),
    approvalDocument: byKey.approval, decisionRegister: JSON.parse(byKey.decisionRegister),
    packetDocument: byKey.packetDocument, participantInformation: byKey.participantInformation,
    qualificationDocument: byKey.qualificationDocument, consentTemplate: JSON.parse(byKey.consentTemplate),
    candidateTemplate: JSON.parse(byKey.candidateTemplate), privateEvidenceSchema: JSON.parse(byKey.privateEvidenceSchema),
    taskPacket: JSON.parse(byKey.taskPacket), rawArtifacts,
  });
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : null;
if (invokedPath === fileURLToPath(import.meta.url)) {
  const report = await readAndValidateBlueDotT1PrecontactPreparation();
  console.log(JSON.stringify(report, null, 2));
  if (report.status !== "pass") process.exitCode = 1;
}
