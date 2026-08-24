# BlueDot T1 pre-contact operator checklist v1

**Status:** preparation checklist only; every external gate is closed

## A. Public preparation artifacts

- [x] Parent protocol and exact repository head recorded.
- [x] Draft participant-information document prepared.
- [x] Draft consent process and blank record prepared.
- [x] Exact draft post-task nonbinding price question and routing rules prepared.
- [x] Qualification, conflict, exposure, calibration, and selection criteria prepared.
- [x] Draft storage, retention, deletion, and incident decision packet prepared.
- [x] Blank candidate-selection template prepared without PII.
- [x] Blank private evidence schema and instance template prepared.
- [x] Public manifest prepared for a private synthetic packet.
- [x] Fail-closed verifier and focused regression tests prepared.
- [x] Public claim-state readback prepared.

These checks mean only that documents and blank templates exist. They do not mean the contents are approved for contact or use.

## B. Private synthetic packet

- [x] Exact packet geometry prepared: two positions, four critiques each, two rater roles, two different cause-coder roles, four blind self-check records, sixteen cause-code records, and two reconciliation vignettes.
- [x] Packet uses only original synthetic material.
- [x] Packet explicitly excludes all outputs from the research dataset, model evaluation, and scientific claims.
- [x] Packet byte SHA-256 recorded in the public manifest.
- [x] Master operator packet marked as prohibited from direct participant distribution.
- [x] Participant-specific private projection and generated-bundle hash requirements prepared.
- [ ] Owner-approved private storage location recorded.
- [ ] Private packet transferred to the approved location.
- [ ] Independent byte-hash verification recorded at that location.
- [ ] Exposure log opened.

The private packet must not be committed to the repository or distributed from an unapproved location.

## C. Mandatory owner decision before candidate discovery, contact, or access

The owner must approve one versioned gate record binding all of the following:

- [ ] participant-information version and wording;
- [ ] consent version and recording method;
- [ ] legal/ethics/institutional classification;
- [ ] storage provider/location, encryption, access principals, identity-link separation, backup, retention, deletion, and incident response;
- [ ] T1 compensation or no-compensation terms;
- [ ] exact private packet hash and exposure controls;
- [ ] candidate-discovery source and contact channel;
- [ ] exactly four selected controlled IDs and any alternates;
- [ ] qualification evidence, conflicts, prior exposure, and calibration authority;
- [ ] session caps, break rules, and stopping rules;
- [ ] invitation wording and access mechanism; and
- [ ] a statement that T1 remains synthetic workload/price evidence and not the 48-critique study.

No item may be inferred from this preparation package. Partial approval does not authorize contact.

## D. Explicitly prohibited now

Do not search for or collect candidate identities, send messages, create invitations, request signatures, transfer the private packet, open a human timing session, collect a price response, promise payment, select a BlueDot amount, submit a grant application, merge, deploy, or mutate production/staging data.

## E. Verification commands after application to the exact repository branch

Focused checks:

```bash
node scripts/verify-bluedot-t1-precontact-preparation.mjs
node --test test/bluedot-t1-precontact-preparation.test.mjs
```

Optional operator-only private hash check, run outside CI and without printing packet content:

```bash
node scripts/verify-bluedot-t1-precontact-preparation.mjs \
  --private-packet /absolute/private/path/bluedot-t1-synthetic-task-packet-v1.json
```

Repository checks after the patch is applied:

```bash
npm test
npm run build
git diff --check
```

A passing static check does not authorize contact, access, collection, merge, deployment, or a public claim that T1 occurred.
