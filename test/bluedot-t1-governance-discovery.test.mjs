import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateGovernanceDiscoveryState } from "../scripts/verify-bluedot-t1-governance-discovery.mjs";

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), "..");

const readJson = (relativePath) => JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), "utf8"));
const readText = (relativePath) => fs.readFileSync(path.join(ROOT, relativePath), "utf8");

const base = () => ({
  contract: readJson("ops/next-steps-2026-07-23/bluedot-t1-governance-discovery-v1.json"),
  manifest: readJson("internal/bluedot-t1-candidate-discovery-manifest-v1.json"),
  documents: [
    readText("docs/bluedot-t1-governance-discovery-v1.md"),
    readText("docs/bluedot-t1-screening-contact-draft-v1.md"),
  ],
});

const expectFail = (state, pattern) => {
  const report = validateGovernanceDiscoveryState(state);
  assert.equal(report.status, "fail");
  assert.match(report.errors.join("\n"), pattern);
};

test("accepts owner inputs, private candidate discovery, and a still-closed contact gate", () => {
  const report = validateGovernanceDiscoveryState(base());
  assert.equal(report.status, "pass");
  assert.equal(report.candidate_discovery_count, 8);
  assert.equal(report.selected_candidates, 0);
  assert.equal(report.contacted_candidates, 0);
  assert.equal(report.T1_compensation_ceiling_usd, 200);
  assert.equal(report.BlueDot_request_amount_usd, null);
  assert.equal(report.storage_effective, false);
  assert.equal(report.contact_gate, "closed");
});

test("rejects selecting a BlueDot request or future pilot allocation", () => {
  const state = base();
  state.contract.T1_compensation.BlueDot_request_amount_usd = 200;
  expectFail(state, /BlueDot request must remain null/);
});

test("rejects T1 compensation above the owner ceiling", () => {
  const state = base();
  state.contract.T1_compensation.rater_amount_each = 70;
  state.contract.T1_compensation.calculated_total = 220;
  expectFail(state, /rater compensation must remain|compensation arithmetic/);
});

test("rejects making completion or the price answer a condition of payment", () => {
  const state = base();
  state.contract.T1_compensation.price_question_response_required_for_payment = true;
  expectFail(state, /price response cannot be required/);
});

test("rejects legal, IRB-review, or exemption claims", () => {
  const state = base();
  state.contract.governance_posture.IRB_exempt = true;
  expectFail(state, /must not claim IRB exemption/);
});

test("rejects activating or reusing storage before a dedicated project exists", () => {
  const state = base();
  state.contract.storage_decision.storage_effective = true;
  state.contract.storage_decision.project_created = true;
  state.contract.storage_decision.project_id = "existing-staging-project";
  expectFail(state, /storage project must remain uncreated|storage must remain ineffective/);
});

test("rejects screening outreach, selection, access, payment, research, or deployment authorization", () => {
  const state = base();
  state.contract.authorization_boundary.authorizes_screening_outreach = true;
  state.contract.authorization_boundary.authorizes_payment_or_payment_promise = true;
  state.contract.authorization_boundary.authorizes_research_start = true;
  expectFail(state, /authorizes_screening_outreach must remain false|authorizes_payment_or_payment_promise must remain false|authorizes_research_start must remain false/);
});

test("rejects candidate selection or contact counts", () => {
  const state = base();
  state.contract.candidate_discovery.selected = 1;
  state.manifest.counts.contacted = 1;
  expectFail(state, /no candidate may be selected or contacted|manifest cannot claim selection or contact/);
});

test("rejects public leakage of candidate names or institutional emails", () => {
  const state = base();
  state.documents.push("Contact Inchul Yum at yum.19@osu.edu");
  expectFail(state, /leaked private candidate marker/);
});

test("rejects private shortlist commitment drift", () => {
  const state = base();
  state.manifest.private_artifact_sha256 = "0".repeat(64);
  expectFail(state, /manifest\/contract shortlist hash mismatch/);
});

test("rejects contact-channel drift", () => {
  const state = base();
  state.contract.contact_channels.project_contact_email = "research@metaphilosophy.org";
  expectFail(state, /project contact drift/);
});

test("rejects weakening role separation or burden caps", () => {
  const state = base();
  state.contract.participant_scope.cross_role_overlap_prohibited = false;
  state.contract.session_limits.rater.maximum_active_minutes = 240;
  expectFail(state, /cross-role overlap must remain prohibited|rater active cap drift/);
});
