# BlueDot T1 pre-contact preparation readback v1

**State:** `PRECONTACT_PREPARATION_COMPLETE_EXTERNAL_GATE_CLOSED`
**Owner authorization:** “Approve T1 pre-contact preparation only.”
**Authorization date:** 23 August 2026
**Parent protocol:** `mp-bluedot-timing-price-validation-v1`
**Parent repository head:** `deb610d86c7ead0e530e81c0ed8492cf49772e3c`
**Pre-contact contract:** `mp-bluedot-t1-precontact-preparation-v1`

## Prepared

The package prepares, for later owner review:

- a participant-information draft;
- a consent process and blank machine-readable consent record;
- exact draft post-task nonbinding price-question wording and routing rules;
- exact qualification, conflict, prior-exposure, calibration, selection, and replacement rules;
- a private-storage, access, retention, deletion, and incident decision packet;
- a blank four-slot candidate-selection record;
- a closed private-evidence JSON schema and blank instance template;
- an operator checklist;
- a private synthetic workload packet with two positions, eight critiques, calibration material, two fixed reconciliation vignettes, and a predeclared blind self-check selection;
- a public packet manifest containing only geometry and the private packet's byte SHA-256; and
- a fail-closed verifier and focused regression suite.

The private packet is not included in the repository patch. Its expected filename is `bluedot-t1-synthetic-task-packet-v1.json`; its byte SHA-256 is `6b751132fd6752e3ed844091414b3d6e6a19389301286d1eb83f7a487969a850`.

## Not done

This preparation run did not identify, select, contact, invite, consent, calibrate, or give access to any T1 participant. No alternate has been identified. No identity or contact information was collected.

No human timing or price evidence was created by this preparation run. No research rating has been created. No T1 activity has begun. No compensation model, payment, reimbursement, or honorarium for the T1 exercise has been promised. No BlueDot amount has been selected.

No private storage provider, access principal, retention period, deletion process, backup rule, incident procedure, or legal/ethics classification has been approved. The synthetic packet is prepared and hash-bound but not approved for distribution. It is not a representative sample of full-pilot topics or difficulty, and no automatic linear extrapolation is authorized.

## Verification boundary

The static verifier checks exact parent bindings, the four-role geometry, blank-template state, absence of candidate and consent data, zero evidence counts, unresolved storage and classification decisions, null financial amounts, private-packet manifest controls, and every external authorization remaining false.

Repository validation may pass without possessing the private packet because CI must not receive protected packet content. An operator-only run with `--private-packet` can additionally verify the private file's byte hash without printing its contents.

A passing verifier establishes only that the pre-contact preparation package is internally consistent and fail-closed. It does not establish expert usability, scientific validity, participant consent, storage readiness, price evidence, or grant readiness.

## Closed next gate

Before any candidate discovery, contact, selection, invitation, signature request, packet access, calibration, timing, or price collection, a later explicit owner decision must bind the exact participant information, consent method, private storage and deletion controls, compensation terms, applicable classification, private packet hash, four controlled participant IDs, conflicts, prior exposure, calibration authority, session caps, contact wording, and access mechanism.

This readback does not authorize contact, access, collection, payment, merge, deployment, or grant submission.

## Preparation-time verification evidence

The package was checked locally on 23 August 2026 with Node.js `v22.16.0`:

- verifier and test syntax checks passed;
- public-package verification passed with zero errors;
- operator-only private-packet verification passed, including exact byte hash and content-boundary checks;
- the focused Node test suite passed 11 of 11 tests;
- the private-evidence JSON Schema passed the Draft 2020-12 schema check; and
- the staged unified diff passed `git diff --check`.

The complete repository was not available in the local verification environment. Therefore the new patch has not yet been tested by the repository's full `npm test`, static build, exact-head GitHub workflows, or generated-output inspection. Those checks remain mandatory after the patch is applied to the exact branch; the earlier checks on parent head `deb610d86c7ead0e530e81c0ed8492cf49772e3c` do not by themselves validate these new files.
