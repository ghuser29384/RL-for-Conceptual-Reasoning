import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";

import {
  PARENT_PROTOCOL_PATH,
  T1_CONSENT_DOCUMENT_PATH,
  T1_CONSENT_TEMPLATE_PATH,
  T1_EVIDENCE_SCHEMA_PATH,
  T1_EVIDENCE_TEMPLATE_PATH,
  T1_OPERATOR_CHECKLIST_PATH,
  T1_PACKET_MANIFEST_PATH,
  T1_PARTICIPANT_INFORMATION_PATH,
  T1_PRICE_QUESTION_PATH,
  T1_PRECONTACT_CONTRACT_PATH,
  T1_QUALIFICATION_DOCUMENT_PATH,
  T1_READBACK_PATH,
  T1_SELECTION_TEMPLATE_PATH,
  T1_STORAGE_DOCUMENT_PATH,
  readAndValidateBlueDotT1PrecontactPreparation,
  validateBlueDotT1PrecontactPreparation,
} from "../scripts/verify-bluedot-t1-precontact-preparation.mjs";

const root = resolve(import.meta.dirname, "..");

async function loadPackage() {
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
  const values = await Promise.all(paths.map((path) => readFile(resolve(root, path), "utf8")));
  return {
    contract: JSON.parse(values[0]),
    parentContract: JSON.parse(values[1]),
    participantInformation: values[2],
    consentDocument: values[3],
    priceQuestion: values[4],
    qualificationDocument: values[5],
    storageDocument: values[6],
    operatorChecklist: values[7],
    consentTemplate: JSON.parse(values[8]),
    selectionTemplate: JSON.parse(values[9]),
    evidenceSchema: JSON.parse(values[10]),
    evidenceTemplate: JSON.parse(values[11]),
    packetManifest: JSON.parse(values[12]),
    readback: values[13],
  };
}

test("accepts owner-approved T1 pre-contact preparation while every external gate remains closed", async () => {
  const report = await readAndValidateBlueDotT1PrecontactPreparation(root);
  assert.equal(report.status, "pass", report.errors.join("\n"));
  assert.equal(report.contract_id, "mp-bluedot-t1-precontact-preparation-v1");
  assert.equal(report.parent_protocol_repository_head, "deb610d86c7ead0e530e81c0ed8492cf49772e3c");
  assert.equal(report.prepared_artifact_count, 14);
  assert.equal(report.role_slot_count, 4);
  assert.equal(report.selected_candidate_count, 0);
  assert.equal(report.consent_status, "not_requested");
  assert.equal(report.storage_effective, false);
  assert.equal(report.private_packet_hash_verified, false);
  assert.match(report.private_packet_sha256, /^[a-f0-9]{64}$/);
  assert.equal(report.human_evidence_records, 0);
  assert.equal(report.price_evidence_records, 0);
  assert.equal(report.research_ratings_created, 0);
  assert.equal(report.bluedot_request_amount_usd, null);
  assert.equal(report.contact_and_access_gate, "closed");
  assert.equal(report.external_authorization_false_count, 22);
});

test("rejects changing parent decision B or selecting a BlueDot amount", async () => {
  const input = await loadPackage();
  input.parentContract.owner_decision.decision = "A";
  input.parentContract.owner_decision.bluedot_request_amount_usd = 500;
  input.contract.financial_boundary.bluedot_request_amount_usd = 500;
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  assert.ok(report.errors.some((error) => error.includes("parent owner decision must remain B")));
  assert.ok(report.errors.some((error) => error.includes("parent BlueDot amount must remain unset")));
  assert.ok(report.errors.some((error) => error.includes("BlueDot request amount must remain unset")));
});

test("rejects external outreach, access, consent, collection, payment, or deployment authorization", async () => {
  const input = await loadPackage();
  for (const key of [
    "authorizes_external_outreach",
    "authorizes_participant_access",
    "authorizes_consent_request_or_signature",
    "authorizes_human_timing_collection",
    "authorizes_price_acceptance_collection",
    "authorizes_payment_or_payment_promise",
    "authorizes_deployment",
  ]) input.contract.authorization_boundary[key] = true;
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  for (const key of ["authorizes_external_outreach","authorizes_participant_access","authorizes_consent_request_or_signature","authorizes_human_timing_collection","authorizes_price_acceptance_collection","authorizes_payment_or_payment_promise","authorizes_deployment"]) {
    assert.ok(report.errors.some((error) => error.includes(key)), `missing rejection for ${key}`);
  }
});

test("rejects identifying or selecting a candidate and rejects PII-like candidate fields", async () => {
  const input = await loadPackage();
  const slot = input.selectionTemplate.slots[0];
  slot.controlled_candidate_id = "CANDIDATE_001";
  slot.identified = true;
  slot.selected = true;
  slot.email = "candidate@example.org";
  input.selectionTemplate.current_counts.identified = 1;
  input.selectionTemplate.current_counts.selected = 1;
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  assert.ok(report.errors.some((error) => error.includes("must not contain a candidate id")));
  assert.ok(report.errors.some((error) => error.includes("selected must remain false")));
  assert.ok(report.errors.some((error) => error.includes("prohibited PII-like keys")));
});

test("rejects requesting or recording consent in the checked-in blank template", async () => {
  const input = await loadPackage();
  input.consentTemplate.controlled_record.consent_status = "consented";
  input.consentTemplate.controlled_record.participant_information_received = true;
  input.consentTemplate.controlled_record.all_required_affirmations = true;
  input.consentTemplate.controlled_record.signed_or_affirmed_at = "2026-08-23T12:00:00.000Z";
  input.consentTemplate.affirmations.voluntary_participation = true;
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  assert.ok(report.errors.some((error) => error.includes("consent status must remain not_requested")));
  assert.ok(report.errors.some((error) => error.includes("participant_information_received must remain false")));
  assert.ok(report.errors.some((error) => error.includes("signed_or_affirmed_at must remain null")));
  assert.ok(report.errors.some((error) => error.includes("must not contain affirmations")));
});

test("rejects representing storage, retention, deletion, or classification as approved", async () => {
  const input = await loadPackage();
  input.contract.current_state.private_storage_location_selected = true;
  input.contract.current_state.private_access_list_selected = true;
  input.contract.current_state.retention_period_approved = true;
  input.contract.current_state.deletion_process_approved = true;
  input.contract.research_and_ethics_boundary.T1_human_activity_classification_determined = true;
  input.contract.research_and_ethics_boundary.applicable_ethics_legal_or_institutional_review_complete = true;
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  for (const key of ["private_storage_location_selected","private_access_list_selected","retention_period_approved","deletion_process_approved"]) {
    assert.ok(report.errors.some((error) => error.includes(key)), `missing rejection for ${key}`);
  }
  assert.ok(report.errors.some((error) => error.includes("classification must remain undetermined")));
  assert.ok(report.errors.some((error) => error.includes("must not be represented as complete")));
});

test("rejects packet distribution, repository commitment, access approval, or geometry drift", async () => {
  const input = await loadPackage();
  input.packetManifest.packet.committed_to_repository = true;
  input.packetManifest.packet.distributed = true;
  input.packetManifest.packet.approved_for_T1_access = true;
  input.packetManifest.geometry.positions = 3;
  input.packetManifest.slot_inventory.self_check_slots = ["P1/C1","P2/C1"];
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  assert.ok(report.errors.some((error) => error.includes("committed_to_repository must remain false")));
  assert.ok(report.errors.some((error) => error.includes("distributed must remain false")));
  assert.ok(report.errors.some((error) => error.includes("approved_for_T1_access must remain false")));
  assert.ok(report.errors.some((error) => error.includes("packet geometry.positions must equal 2")));
  assert.ok(report.errors.some((error) => error.includes("self-check slots changed")));
});

test("rejects role collapse or evidence-record count drift", async () => {
  const input = await loadPackage();
  input.contract.measurement_geometry.same_person_cross_role_prohibited = false;
  input.selectionTemplate.role_separation.distinct_people_required = 3;
  input.evidenceSchema.properties.people.minItems = 3;
  input.evidenceSchema.properties.work_units.maxItems = 71;
  input.evidenceSchema.properties.price_records.minItems = 3;
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  assert.ok(report.errors.some((error) => error.includes("same person must not fill")));
  assert.ok(report.errors.some((error) => error.includes("role-separation rules changed")));
  assert.ok(report.errors.some((error) => error.includes("exactly four people")));
  assert.ok(report.errors.some((error) => error.includes("exactly 72 timing records")));
  assert.ok(report.errors.some((error) => error.includes("exactly four price records")));
});

test("rejects a live private-evidence instance or grant/research authorization in the blank template", async () => {
  const input = await loadPackage();
  input.evidenceTemplate.evidence_id = "LIVE_T1_EVIDENCE_001";
  input.evidenceTemplate.private_packet_sha256 = input.packetManifest.packet.byte_sha256;
  input.evidenceTemplate.people.push({ evidence_person_id: "PERSON_001" });
  input.evidenceTemplate.authorization.four_people_selected = true;
  input.evidenceTemplate.claim_boundary.research_start_authorized = true;
  input.evidenceTemplate.claim_boundary.grant_amount_selected = true;
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  assert.ok(report.errors.some((error) => error.includes("must not bind a live evidence run")));
  assert.ok(report.errors.some((error) => error.includes("four_people_selected must remain false")));
  assert.ok(report.errors.some((error) => error.includes("people must remain empty")));
  assert.ok(report.errors.some((error) => error.includes("research_start_authorized must remain false")));
  assert.ok(report.errors.some((error) => error.includes("grant_amount_selected must remain false")));
});


test("rejects omitting or prematurely activating the post-task nonbinding price question", async () => {
  const input = await loadPackage();
  input.contract.prepared_artifacts = input.contract.prepared_artifacts.filter(
    (artifact) => artifact.path !== "docs/bluedot-t1-nonbinding-price-question-v1.md",
  );
  input.contract.current_state.post_task_price_question_approved_for_use = true;
  input.priceQuestion = input.priceQuestion.replace(
    "No response selects a BlueDot amount",
    "A response selects a BlueDot amount",
  );
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  assert.ok(report.errors.some((error) => error.includes("prepared artifact registry")));
  assert.ok(report.errors.some((error) => error.includes("price question must remain prepared but not approved")));
  assert.ok(report.errors.some((error) => error.includes("price-question document must preserve marker")));
});

test("rejects weakening schema privacy, no-imputation, nonbinding-price, or claim boundaries", async () => {
  const input = await loadPackage();
  input.evidenceSchema.$defs.workUnit.properties.imputed.const = true;
  input.evidenceSchema.$defs.priceRecord.properties.nonbinding.const = false;
  input.evidenceSchema.$defs.claimBoundary.properties.payment_authorized.const = true;
  input.evidenceSchema["x-metaphilosophy-privacy-boundary"].filled_instances_must_not_be_committed = false;
  const report = validateBlueDotT1PrecontactPreparation(input);
  assert.equal(report.status, "fail");
  assert.ok(report.errors.some((error) => error.includes("must prohibit imputation")));
  assert.ok(report.errors.some((error) => error.includes("must preserve nonbinding")));
  assert.ok(report.errors.some((error) => error.includes("payment_authorized must remain false")));
  assert.ok(report.errors.some((error) => error.includes("privacy boundary changed")));
});
