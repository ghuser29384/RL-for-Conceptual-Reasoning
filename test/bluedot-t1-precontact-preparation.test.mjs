import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";

import {
  BLUEDOT_T1_PRECONTACT_PATHS,
  readAndValidateBlueDotT1PrecontactPreparation,
  validateBlueDotT1PrecontactPreparation,
} from "../scripts/verify-bluedot-t1-precontact-preparation.mjs";

const root = resolve(import.meta.dirname, "..");

async function load() {
  const p = BLUEDOT_T1_PRECONTACT_PATHS;
  const keys = Object.keys(p);
  const texts = await Promise.all(keys.map((key) => readFile(resolve(root, p[key]), "utf8")));
  const x = Object.fromEntries(keys.map((key, i) => [key, texts[i]]));
  return {
    contract: JSON.parse(x.contract), timingContract: JSON.parse(x.timingProtocol),
    approvalDocument: x.approval, decisionRegister: JSON.parse(x.decisionRegister),
    packetDocument: x.packetDocument, participantInformation: x.participantInformation,
    qualificationDocument: x.qualificationDocument, consentTemplate: JSON.parse(x.consentTemplate),
    candidateTemplate: JSON.parse(x.candidateTemplate), privateEvidenceSchema: JSON.parse(x.privateEvidenceSchema),
    taskPacket: JSON.parse(x.taskPacket),
    rawArtifacts: Object.fromEntries([
      [p.approval, x.approval], [p.decisionRegister, x.decisionRegister],
      [p.packetDocument, x.packetDocument], [p.participantInformation, x.participantInformation],
      [p.qualificationDocument, x.qualificationDocument], [p.consentTemplate, x.consentTemplate],
      [p.candidateTemplate, x.candidateTemplate], [p.privateEvidenceSchema, x.privateEvidenceSchema],
      [p.taskPacket, x.taskPacket],
    ]),
  };
}
function clone(value) { return structuredClone(value); }
function report(data) { return validateBlueDotT1PrecontactPreparation(data); }
function fails(data, marker) {
  const result = report(data);
  assert.equal(result.status, "fail");
  assert.ok(result.errors.some((error) => error.includes(marker)), result.errors.join("\n"));
}

test("accepts the exact owner-approved T1 pre-contact packet", async () => {
  const result = await readAndValidateBlueDotT1PrecontactPreparation(root);
  assert.equal(result.status, "pass", result.errors.join("\n"));
  assert.equal(result.decision_id, "D-032");
  assert.equal(result.artifact_hashes_verified, 9);
  assert.equal(result.candidate_slots, 4);
  assert.equal(result.filled_candidate_slots, 0);
  assert.equal(result.synthetic_positions, 2);
  assert.equal(result.synthetic_critiques, 8);
  assert.equal(result.total_timing_records, 72);
  assert.equal(result.t1_participation_honorarium_usd, null);
  assert.equal(result.bluedot_request_amount_usd, null);
  assert.equal(result.contact_ready, false);
  assert.equal(result.authorization_false_count, 17);
});

test("rejects any external-action authorization", async () => {
  const data = await load();
  data.contract.authorization_boundary.authorizes_external_outreach = true;
  fails(data, "authorizes_external_outreach");
});

test("rejects identity, contact, or selection data in the public candidate template", async () => {
  const data = await load();
  data.candidateTemplate.slots[0].legal_name = "Example Person";
  data.candidateTemplate.slots[0].email_or_contact_route = "example@example.org";
  data.candidateTemplate.slots[0].status = "selected";
  data.candidateTemplate.current_counts.selected_people = 1;
  const result = report(data);
  assert.equal(result.status, "fail");
  assert.ok(result.errors.some((e) => e.includes("legal_name")));
  assert.ok(result.errors.some((e) => e.includes("status must remain unfilled")));
  assert.ok(result.errors.some((e) => e.includes("selected_people")));
});

test("rejects role overlap or four-slot drift", async () => {
  const data = await load();
  data.candidateTemplate.slots[3].slot_id = "T1_RATER_A";
  data.candidateTemplate.slots[3].role = "rater";
  data.contract.measurement_geometry.same_person_may_fill_rater_and_cause_coder_roles = true;
  const result = report(data);
  assert.equal(result.status, "fail");
  assert.ok(result.errors.some((e) => e.includes("candidate slot set")));
  assert.ok(result.errors.some((e) => e.includes("role overlap")));
});

test("rejects populated consent or default recording permission", async () => {
  const data = await load();
  data.consentTemplate.record_fields.evidence_person_id = "T1_PERSON_A";
  data.consentTemplate.required_affirmations.consent_to_exact_versioned_t1_collection = true;
  data.consentTemplate.separate_optional_permissions.audio_recording = true;
  const result = report(data);
  assert.equal(result.status, "fail");
  assert.ok(result.errors.some((e) => e.includes("record fields")));
  assert.ok(result.errors.some((e) => e.includes("consent affirmation")));
  assert.ok(result.errors.some((e) => e.includes("audio_recording")));
});

test("rejects distributable or research-eligible synthetic material", async () => {
  const data = await load();
  data.taskPacket.delivery_boundary.distribution_authorized = true;
  data.taskPacket.rights_and_use.counts_as_research_rating_data = true;
  data.taskPacket.rights_and_use.permanently_excluded_from_48_critique_pilot = false;
  const result = report(data);
  assert.equal(result.status, "fail");
  assert.ok(result.errors.some((e) => e.includes("delivery must remain blocked")));
  assert.ok(result.errors.some((e) => e.includes("must not count as research")));
  assert.ok(result.errors.some((e) => e.includes("permanently_excluded_from_48_critique_pilot")));
});

test("rejects geometry, self-check, cause-code, or full-role pricing drift", async () => {
  const data = await load();
  data.contract.measurement_geometry.total_timing_records = 71;
  data.taskPacket.self_check_selection.selected_slots = ["P1/C2", "P2/C2"];
  data.taskPacket.cause_coder_orientation.cause_codes.pop();
  data.taskPacket.pricing_question.prices_projected_full_role_not_t1_sample = false;
  const result = report(data);
  assert.equal(result.status, "fail");
  for (const marker of ["total_timing_records", "self-check selection", "cause-code set", "full-role scoped"]) assert.ok(result.errors.some((e) => e.includes(marker)), marker);
});

test("rejects setting compensation, allocations, or a BlueDot request", async () => {
  const data = await load();
  data.contract.financial_state.t1_participation_honorarium_usd = 75;
  data.contract.financial_state.full_pilot_rater_allocation_usd = 200;
  data.contract.financial_state.bluedot_request_amount_usd = 500;
  const result = report(data);
  assert.equal(result.status, "fail");
  assert.ok(result.errors.filter((e) => e.includes("must remain unset")).length >= 3);
});

test("rejects weakened private schema or identity/payment properties", async () => {
  const data = await load();
  data.privateEvidenceSchema.additionalProperties = true;
  data.privateEvidenceSchema.properties.legal_name = { type: "string" };
  data.privateEvidenceSchema["x-forbidden-private-evidence-properties"] = data.privateEvidenceSchema["x-forbidden-private-evidence-properties"].filter((x) => x !== "payment_details");
  const result = report(data);
  assert.equal(result.status, "fail");
  assert.ok(result.errors.some((e) => e.includes("additional properties")));
  assert.ok(result.errors.some((e) => e.includes("forbidden list missing payment_details")));
  assert.ok(result.errors.some((e) => e.includes("defines forbidden properties")));
});

test("rejects removing withdrawal, no-recording, no-payment, or later-gate disclosures", async () => {
  const data = await load();
  data.participantInformation = data.participantInformation
    .replace("no audio, no video, and no screen recording", "recording may occur")
    .replace("decline, pause, stop, or withdraw", "participate")
    .replace("No T1 participation honorarium has been selected", "An honorarium has been selected")
    .replace("cannot be sent until a later owner gate", "may be sent now");
  const result = report(data);
  assert.equal(result.status, "fail");
  assert.ok(result.errors.filter((e) => e.includes("participant information missing marker")).length >= 4);
});

test("rejects artifact hash drift", async () => {
  const data = await load();
  const path = BLUEDOT_T1_PRECONTACT_PATHS.participantInformation;
  data.rawArtifacts[path] += "\nmutated\n";
  fails(data, "artifact hash mismatch");
});

test("rejects weakening the parent contact and access gate", async () => {
  const data = await load();
  data.timingContract.stages.T1_qualified_role_specific_timing_and_price_evidence.requires_separate_owner_authorization_before_contact_or_access = false;
  data.timingContract.authorization_boundary.authorizes_participant_access = true;
  const result = report(data);
  assert.equal(result.status, "fail");
  assert.ok(result.errors.some((e) => e.includes("requires_separate_owner_authorization")));
  assert.ok(result.errors.some((e) => e.includes("keep access false")));
});
