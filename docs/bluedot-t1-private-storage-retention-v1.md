# Draft private storage, access, retention, deletion, and incident decision packet: BlueDot T1 v1

**Status:** proposed controls only; no effective storage location, access list, retention period, or deletion process has been approved
**Collection gate:** closed
**Filled records in repository:** prohibited

## 1. Decision still required

Before any candidate is contacted or receives access, the project owner must approve one exact record that specifies:

- storage provider and location;
- encryption and account-security controls;
- named or role-bound access principals;
- identity-to-pseudonym key location;
- backup location and deletion behavior;
- retention start and end events;
- withdrawal and deletion handling;
- access-log and incident procedure;
- export and public-readback process; and
- applicable legal, ethics, institutional, and jurisdiction requirements.

The fields remain pending. This document does not make the proposed defaults effective.

## 2. Data classes that must remain separated

1. **Identity/contact data:** legal name, contact route, jurisdiction, and identity-to-pseudonym link.
2. **Qualification/conflict data:** evidence of expertise, conflict review, prior exposure, and calibration disposition.
3. **Consent data:** version-bound affirmations, timestamp, recording method, and withdrawal status.
4. **Task and timing evidence:** synthetic task responses, rationales, timestamps, active and paused seconds, interruptions, exclusions, and defects.
5. **Price evidence:** post-task nonbinding response status, minimum and preferred amount where supplied, maximum acceptable workload, and scope-revision rationale.
6. **Public aggregate readback:** only approved aggregate counts, sufficiently large timing summaries, defect counts, readiness state, and claim boundaries.

Identity/contact data must not be stored in the same file as task, timing, or price evidence. Filled private files must never be committed, attached to a public issue or pull request, placed in a public cloud folder, or sent as unencrypted email attachments. The master operator packet must not be sent directly to a participant because it contains operator-only calibration and control fields; only an approved role-specific projection may be distributed.

## 3. Minimum technical properties

Any later approved storage arrangement must provide:

- encryption in transit and at rest;
- strong account authentication and least-privilege access;
- separate storage for the identity link key;
- a private evidence file using pseudonymous controlled IDs only;
- file permissions equivalent to mode `0600` when stored locally;
- an access log or equivalent auditable history;
- a documented backup and recovery rule;
- no indexing by public search, analytics, or model-training services;
- deletion that covers primary files, exports, and backups within a stated period; and
- a verification record after deletion.

A repository directory named `internal` is not private storage merely because of its name.

## 4. Proposed default access model — not approved

The recommended minimum is two separated roles:

- **identity controller:** can access identity/contact and the link key but does not need price or detailed task evidence; and
- **evidence controller/verifier:** can access pseudonymous qualification, consent status, task, timing, defect, and price evidence but not unnecessary legal identity.

Where one person must perform both roles, the owner must record why separation is infeasible and apply file-level separation. No access principal is currently named or approved.

## 5. Proposed retention and deletion rule — not approved

A candidate default for later decision is:

- retain raw pseudonymous task, timing, and price evidence only until the earlier of (a) 180 days after the final owner pricing/redesign decision or (b) 365 days after collection;
- delete the identity-to-pseudonym link within 30 days after the last required verification unless an applicable obligation requires longer retention;
- retain only the minimum de-identified aggregate readback and immutable claim-evidence ledger after raw deletion;
- complete deletion from ordinary backups within 30 additional days; and
- create a deletion-verification record without retaining deleted content.

These periods are proposals, not promises. The final participant-information and consent documents must state the exact approved values.

## 6. Proposed withdrawal handling — not approved

The later effective policy should distinguish:

- **before work starts:** remove the unneeded candidate record and do not create evidence;
- **after partial work but before aggregation:** delete the person's task, timing, and price evidence on request, preserve only a minimal withdrawal audit record, and keep pricing readiness closed;
- **after aggregation but before grant submission:** recompute the aggregate without the person where feasible and delete raw records under the approved policy;
- **after grant submission or reliance:** explain in advance which minimal audit record may need to be retained, delete other raw data where feasible, and avoid promising deletion that cannot lawfully or truthfully be completed.

No current record has reached any of these states.

## 7. Incident procedure required before collection

The approved plan must define:

1. immediate access revocation and containment;
2. preservation of a minimal incident audit trail;
3. assessment of data classes, people, and systems affected;
4. notification obligations and responsible decision-maker;
5. suspension of collection and public output;
6. remediation and credential rotation; and
7. an owner decision before any restart.

Any unresolved serious privacy or instrumentation defect must block pricing readiness.

## 8. Public-output rule

No participant-level output is authorized. Individual timestamps, timing records, task responses, rationales, price amounts, and two-person role ranges remain private. A public role-by-stage timing statistic is permitted only when the effective policy's minimum cell size is satisfied. With two people per role, individual or role-level amount ranges must not be published.

## 9. Current field state

- storage provider/location: `pending_owner_selection`;
- access principals: `pending_owner_selection`;
- identity-link-key location: `pending_owner_selection`;
- retention period: `pending_owner_approval`;
- deletion process: `pending_owner_approval`;
- backup rule: `pending_owner_approval`;
- incident procedure: `pending_owner_approval`;
- applicable legal/ethics classification: `pending_review`;
- human collection authorized: `false`.
