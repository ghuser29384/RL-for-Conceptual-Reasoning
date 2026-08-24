import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, "..");

const CONTRACT_PATH = "ops/next-steps-2026-07-23/bluedot-t1-governance-discovery-v1.json";
const MANIFEST_PATH = "internal/bluedot-t1-candidate-discovery-manifest-v1.json";
const DOC_PATHS = [
  "docs/bluedot-t1-governance-discovery-v1.md",
  "docs/bluedot-t1-screening-contact-draft-v1.md",
];

const PRIVATE_DISCOVERY_SHA256 = "0bba40a0470c2227fa2c9a2eece89db657470ba1524bb2ff8c835f92e50ef30d";
const PRIVATE_DISCOVERY_BYTES = 11688;

const FORBIDDEN_PUBLIC_PATTERNS = [
  /@osu\.edu/i,
  /@iu\.edu/i,
  /Inchul\s+Yum/i,
  /Le\s+Phuoc\s+Dat\s+Nguyen/i,
  /Laurel\s+Dunham/i,
  /Katrina\s+Haaksma/i,
  /Vaughn\s+Papenhausen/i,
  /Paul\s+Howatt/i,
  /Yifan\s+Cao/i,
  /Annalise\s+Norling/i,
];

const REQUIRED_FALSE_AUTHORIZATION_KEYS = [
  "authorizes_storage_project_creation",
  "authorizes_screening_outreach",
  "authorizes_candidate_selection",
  "authorizes_alternate_selection",
  "authorizes_identity_verification",
  "authorizes_conflict_or_exposure_questioning",
  "authorizes_invitation_creation_or_sending",
  "authorizes_participant_access",
  "authorizes_packet_distribution",
  "authorizes_consent_request_or_signature",
  "authorizes_calibration_with_people",
  "authorizes_human_timing_collection",
  "authorizes_nonbinding_price_collection",
  "authorizes_payment_or_payment_promise",
  "authorizes_research_ratings",
  "authorizes_research_start",
  "authorizes_grant_amount_selection",
  "authorizes_grant_submission",
  "authorizes_merge",
  "authorizes_deployment",
  "authorizes_production_or_staging_mutation",
];

function readJson(root, relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
}

function readText(root, relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function push(errors, condition, message) {
  if (!condition) errors.push(message);
}

export function validateGovernanceDiscoveryState({ contract, manifest, documents }) {
  const errors = [];

  push(errors, contract?.contract_id === "mp-bluedot-t1-governance-discovery-v1", "wrong contract id");
  push(errors, contract?.contract_version === 2, "wrong contract version");
  push(errors, contract?.approved_by === "Ellen Sun", "wrong owner");
  push(errors, contract?.approved_at === "2026-08-24", "wrong approval date");
  push(errors, contract?.dependencies?.parent_precontact_repository_head === "3ef858eeacebb97607a54265b4991b467aaeb6f9", "wrong parent head");
  push(errors, contract?.dependencies?.private_packet_sha256 === "6b751132fd6752e3ed844091414b3d6e6a19389301286d1eb83f7a487969a850", "private packet commitment drift");

  const gov = contract?.governance_posture ?? {};
  push(errors, gov.operator_status === "independent_project_owner", "operator must remain independent");
  push(errors, gov.institutional_sponsor === null, "institutional sponsor must remain null");
  push(errors, gov.IRB_reviewed === false, "must not claim IRB review");
  push(errors, gov.IRB_exempt === false, "must not claim IRB exemption");
  push(errors, gov.legal_nonresearch_determination_claimed === false, "must not claim a legal nonresearch determination");
  push(errors, gov.design_intent === "internal_operational_feasibility_and_scope_specific_price_evidence_only", "design intent drift");
  push(errors, gov.generalizable_scientific_claims_authorized === false, "scientific generalization must remain unauthorized");
  push(errors, gov.minimum_age === 18, "minimum age must remain 18");
  push(errors, gov.research_dataset_inclusion_authorized === false, "T1 outputs must stay out of research dataset");
  push(errors, gov.model_evaluation_inclusion_authorized === false, "T1 outputs must stay out of model evaluation");

  const participant = contract?.participant_scope ?? {};
  push(errors, participant.distinct_people_required === 4, "must require four distinct people");
  push(errors, participant.rater_people === 2 && participant.cause_coder_people === 2, "role counts must remain 2+2");
  push(errors, participant.cross_role_overlap_prohibited === true, "cross-role overlap must remain prohibited");
  push(errors, participant.owner_ineligible === true, "owner must remain ineligible");

  const pay = contract?.T1_compensation ?? {};
  const computed = (pay.rater_amount_each ?? NaN) * (pay.rater_count ?? NaN)
    + (pay.cause_coder_amount_each ?? NaN) * (pay.cause_coder_count ?? NaN);
  push(errors, pay.currency === "USD", "compensation currency must be USD");
  push(errors, pay.total_ceiling === 200, "T1 budget ceiling must remain USD 200");
  push(errors, pay.rater_amount_each === 60 && pay.rater_count === 2, "rater compensation must remain 2 x USD 60");
  push(errors, pay.cause_coder_amount_each === 40 && pay.cause_coder_count === 2, "cause-coder compensation must remain 2 x USD 40");
  push(errors, computed === 200 && pay.calculated_total === 200, "compensation arithmetic must equal USD 200");
  push(errors, pay.completion_required_for_payment === false, "completion cannot be required for T1 payment");
  push(errors, pay.price_question_response_required_for_payment === false, "price response cannot be required for payment");
  push(errors, pay.payment_promise_effective === false, "payment promise must remain ineffective before contact gate");
  push(errors, pay.BlueDot_request_amount_usd === null, "BlueDot request must remain null");
  push(errors, pay.individual_future_pilot_allocations_usd === null, "future pilot allocations must remain null");

  const limits = contract?.session_limits ?? {};
  push(errors, limits?.rater?.maximum_active_minutes === 120, "rater active cap drift");
  push(errors, limits?.rater?.maximum_wall_clock_minutes === 180, "rater wall-clock cap drift");
  push(errors, limits?.cause_coder?.maximum_active_minutes === 75, "cause-coder active cap drift");
  push(errors, limits?.cause_coder?.maximum_wall_clock_minutes === 120, "cause-coder wall-clock cap drift");
  push(errors, limits?.rater?.maximum_sessions === 2 && limits?.cause_coder?.maximum_sessions === 2, "session count cap drift");

  const contact = contract?.contact_channels ?? {};
  push(errors, contact.project_contact_email === "caijun054@gmail.com", "project contact drift");
  push(errors, contact.privacy_and_withdrawal_email === "caijun054@gmail.com", "privacy contact drift");
  push(errors, contact.outreach_sending_authorized === false, "outreach must remain unauthorized");

  const storage = contract?.storage_decision ?? {};
  push(errors, storage.recommended_provider === "Supabase", "storage provider recommendation drift");
  push(errors, storage.recommended_architecture === "dedicated_new_private_project_separate_from_metaphilosophy_production_and_staging", "storage separation drift");
  push(errors, storage.recommended_region === "us-east-1", "storage region drift");
  push(errors, storage.organization_selection_confirmed_by_owner === false, "organization must remain unconfirmed");
  push(errors, storage.cost_confirmed_by_owner === false, "cost must remain unconfirmed");
  push(errors, storage.project_created === false && storage.project_id === null, "storage project must remain uncreated");
  push(errors, storage.public_anon_or_authenticated_access === false, "public storage access must remain false");
  push(errors, storage.identity_and_evidence_separated === true, "identity/evidence separation required");
  push(errors, storage.filled_records_in_repository === false, "filled private records cannot be in repository");
  push(errors, storage.storage_effective === false, "storage must remain ineffective before creation");

  const discovery = contract?.candidate_discovery ?? {};
  push(errors, discovery.private_artifact_version === 2, "private shortlist version drift");
  push(errors, discovery.private_artifact_sha256 === PRIVATE_DISCOVERY_SHA256, "private shortlist hash drift");
  push(errors, discovery.private_artifact_bytes === PRIVATE_DISCOVERY_BYTES, "private shortlist size drift");
  push(errors, discovery.stored_outside_repository === true, "private shortlist must stay outside repository");
  push(errors, discovery.candidate_names_or_emails_in_repository === false, "candidate names/emails cannot enter repository");
  push(errors, discovery.total_discovered === 8, "candidate discovery count drift");
  push(errors, discovery.rater_pool === 4 && discovery.cause_coder_pool === 4, "candidate pool role counts drift");
  push(errors, discovery.referral_sources === 2, "referral source count drift");
  push(errors, discovery.selected === 0 && discovery.contacted === 0, "no candidate may be selected or contacted");
  push(errors, discovery.conflict_cleared === 0 && discovery.packet_exposure_cleared === 0 && discovery.calibration_accepted === 0, "screening or calibration cannot be pre-claimed");
  push(errors, discovery.willingness_inferred === false && discovery.qualification_finalized === false, "willingness or final qualification cannot be inferred");

  const auth = contract?.authorization_boundary ?? {};
  push(errors, auth.authorizes_public_candidate_discovery === true, "public candidate discovery should be authorized");
  push(errors, auth.authorizes_private_public_professional_identity_shortlist === true, "private public-professional shortlist should be authorized");
  push(errors, auth.authorizes_generic_screening_and_invitation_drafts === true, "generic contact drafts should be authorized");
  for (const key of REQUIRED_FALSE_AUTHORIZATION_KEYS) {
    push(errors, auth[key] === false, `${key} must remain false`);
  }

  push(errors, contract?.next_gate?.status === "closed", "next gate must remain closed");
  push(errors, contract?.next_gate?.candidate_discovery_completion_authorizes_contact === false, "discovery cannot authorize contact");
  push(errors, contract?.next_gate?.storage_recommendation_authorizes_creation === false, "storage recommendation cannot authorize creation");
  push(errors, contract?.next_gate?.partial_completion_authorizes_access === false, "partial completion cannot authorize access");

  push(errors, manifest?.manifest_id === "mp-bluedot-t1-candidate-discovery-manifest-v1", "wrong discovery manifest id");
  push(errors, manifest?.manifest_version === 2, "wrong discovery manifest version");
  push(errors, manifest?.private_artifact_version === 2, "wrong private artifact version");
  push(errors, manifest?.private_artifact_sha256 === discovery.private_artifact_sha256, "manifest/contract shortlist hash mismatch");
  push(errors, manifest?.private_artifact_bytes === discovery.private_artifact_bytes, "manifest/contract shortlist size mismatch");
  push(errors, manifest?.stored_outside_repository === true, "manifest must state outside-repository storage");
  push(errors, manifest?.contains_candidate_names_or_emails === false, "manifest cannot contain candidate names/emails");
  push(errors, manifest?.counts?.total_discovered === 8, "manifest discovery count drift");
  push(errors, manifest?.counts?.referral_sources === 2, "manifest referral-source count drift");
  push(errors, manifest?.counts?.selected === 0 && manifest?.counts?.contacted === 0, "manifest cannot claim selection or contact");
  push(errors, manifest?.authorization?.screening_outreach_authorized === false, "manifest cannot authorize outreach");
  push(errors, manifest?.authorization?.selection_authorized === false, "manifest cannot authorize selection");
  push(errors, manifest?.authorization?.packet_access_authorized === false, "manifest cannot authorize packet access");

  const combinedPublicText = [JSON.stringify(contract), JSON.stringify(manifest), ...documents].join("\n");
  for (const pattern of FORBIDDEN_PUBLIC_PATTERNS) {
    push(errors, !pattern.test(combinedPublicText), `public package leaked private candidate marker: ${pattern}`);
  }

  push(errors, documents.some((text) => text.includes("DRAFT — NOT AUTHORIZED TO SEND")), "screening draft must be visibly unauthorized");
  push(errors, documents.some((text) => text.includes("No claim is made that the exercise is IRB-reviewed")), "governance non-claim language missing");
  push(errors, documents.some((text) => text.includes("USD 200")), "compensation ceiling missing from public decision");
  push(errors, documents.some((text) => text.includes("caijun054@gmail.com")), "approved contact channel missing");

  return {
    status: errors.length === 0 ? "pass" : "fail",
    contract_id: contract?.contract_id ?? null,
    candidate_discovery_count: discovery.total_discovered ?? null,
    referral_source_count: discovery.referral_sources ?? null,
    selected_candidates: discovery.selected ?? null,
    contacted_candidates: discovery.contacted ?? null,
    T1_compensation_ceiling_usd: pay.total_ceiling ?? null,
    BlueDot_request_amount_usd: pay.BlueDot_request_amount_usd ?? null,
    private_artifact_sha256: discovery.private_artifact_sha256 ?? null,
    private_artifact_bytes: discovery.private_artifact_bytes ?? null,
    storage_effective: storage.storage_effective ?? null,
    contact_gate: contract?.next_gate?.status ?? null,
    errors,
  };
}

export function verifyGovernanceDiscovery(root = DEFAULT_ROOT) {
  const contract = readJson(root, CONTRACT_PATH);
  const manifest = readJson(root, MANIFEST_PATH);
  const documents = DOC_PATHS.map((relativePath) => readText(root, relativePath));
  return validateGovernanceDiscoveryState({ contract, manifest, documents });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const report = verifyGovernanceDiscovery();
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (report.status !== "pass") process.exitCode = 1;
}
