# BlueDot T1 governance and candidate-discovery decision v1

**Status:** owner inputs bound; preliminary public-source candidate discovery complete; screening contact and access remain closed

## Purpose

This decision advances the bounded T1 workload and nonbinding price-evidence exercise without starting human work. It records the owner's operating status, maximum T1 budget, compensation plan, burden limits, contact channel, storage recommendation, and a private public-source candidate pool.

T1 remains a synthetic operational and pricing exercise. It is not the 48-critique Metaphilosophy study, does not create research ratings, and cannot establish scientific validity or a BlueDot request amount.

## Independent governance posture

Metaphilosophy is operating independently for this exercise. No school, university, nonprofit, IRB, or other institution is represented as sponsoring or approving it.

The exercise is designed only to answer internal operational questions: whether four qualified adults can use the frozen workflow, how much active work the exact scope requires, which serious defects appear, and what fixed honorarium each person would regard as acceptable after completing the scope. It is not designed to support a generalizable scientific claim.

No claim is made that the exercise is IRB-reviewed, IRB-exempt, legally outside every human-subjects rule, or institutionally approved. Because regulatory classification depends on purpose, sponsorship, jurisdiction, and facts, the project applies conservative participant safeguards anyway: adults only, affirmative information and consent, voluntary stopping, data minimization, pseudonymous evidence, private storage, no individual public output, and no use in the research dataset or model evaluation. The classification must be revisited if the scope or intended use expands.

The relevant U.S. framework defines research as a systematic investigation designed to develop or contribute to generalizable knowledge and advises against investigators self-declaring exemptions. This package therefore avoids an exemption claim and keeps the activity's intended use operational and scope-specific.

## Exact T1 compensation ceiling

The owner supplied a maximum pre-grant T1 budget of **USD 200**. The proposed T1-only compensation is:

- two rater roles at **USD 60 each**;
- two cause-coder roles at **USD 40 each**;
- total maximum: **USD 200**.

The honorarium becomes payable only after a person has received the effective participant information, affirmatively consented, and started the first timed stage. It does not depend on finishing the task or answering the post-task price question. This prevents the payment from pressuring completion or a particular price response.

These amounts are not evidence that the later pilot should use the same rates. They are a bounded participation budget selected before human timing and price evidence. The BlueDot request and later individual allocations remain `null`.

## Burden limits

Rater roles are capped at 120 active minutes and 180 wall-clock minutes across no more than two sessions. Cause-coder roles are capped at 75 active minutes and 120 wall-clock minutes across no more than two sessions. Each role has an optional ten-minute break before the cap.

At a cap, the session stops. Missing work is not imputed, and the participant is not pressured to continue. Material distress, a privacy incident, a serious workflow defect, or a request to stop ends the session and keeps readiness closed.

## Contact channel

The project contact and privacy/withdrawal contact are both:

`caijun054@gmail.com`

A project-domain mailbox is not required before T1. This decision records the address but does not authorize sending any message.

## Storage recommendation

Use a **dedicated new private Supabase project**, separate from every Metaphilosophy Production or Staging project, in `us-east-1`. The project owner should be the only dashboard principal. Public anonymous and ordinary authenticated roles must have no access to T1 schemas. A service-role-only write path should separate:

- `t1_identity`: identity/contact, jurisdiction, consent, and the identity-to-pseudonym link;
- `t1_evidence`: pseudonymous qualification, task, timing, defect, and nonbinding price evidence.

No filled record may be committed. The raw-record hard cap is 180 days after collection; the identity link should be deleted within 30 days after the last required verification; withdrawal deletions should be completed within seven days where feasible and before aggregate reliance. Provider-managed backup limitations must be disclosed truthfully rather than promising impossible immediate erasure.

This is a recommendation, not an effective storage system. Project creation is blocked until the owner names the Supabase organization and confirms the quoted cost. No existing production or staging database may be repurposed silently.

## Candidate discovery

A private, public-source-only shortlist has been prepared outside the repository:

- 8 total people;
- 4 in the rater pool;
- 4 in the cause-coder pool;
- 4 marked as preliminary primaries for later screening;
- 4 marked as preliminary alternates;
- 0 selected;
- 0 contacted.

The private artifact SHA-256 is recorded in `internal/bluedot-t1-candidate-discovery-manifest-v1.json`. Candidate names and emails are deliberately absent from the repository.

Public academic profiles can establish only a preliminary reason to screen. They do not establish willingness, age, residence, jurisdiction, qualification under the exact rubric, conflict clearance, packet nonexposure, calibration acceptance, or selection. No such fact may be claimed before direct screening and a separate owner decision.

Initial discovery prioritizes U.S.-based graduate-level philosophy candidates to reduce payment and jurisdiction complexity. A non-U.S. candidate remains possible only after a separate jurisdiction and payment-method review.

## Current authorization boundary

Authorized now:

- public professional candidate discovery;
- a private, outside-repository shortlist using public professional contact data;
- generic screening and invitation drafts;
- storage-cost preflight after the owner names the Supabase organization.

Not authorized:

- any email or message;
- screening questions;
- identity or age verification;
- candidate or alternate selection;
- invitation or account creation;
- participant information distribution;
- consent request or signature;
- packet access or calibration;
- human timing or price collection;
- payment or payment promise;
- research ratings or research start;
- BlueDot amount selection or submission;
- merge, deployment, or production/staging mutation.

The next gate is storage creation and verification plus a separate owner authorization for screening contact. Candidate discovery alone cannot open contact or access.
