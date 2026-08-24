# Draft post-task nonbinding price question: BlueDot T1 v1

**Status:** DRAFT — NOT AUTHORIZED FOR USE

This question may be shown only after a person has completed the exact approved synthetic scope bound to a recorded packet SHA-256. It must not be shown during recruitment or calibration, used to negotiate before the task, or represented as a payment promise.

## Required preamble

> You have completed the frozen synthetic T1 scope for the role shown below. We are collecting scope-specific, nonbinding information to decide whether the workload or payment model needs redesign and, only after a separate owner decision, whether a specific grant request is justified. Your response does not create an employment relationship, payment promise, reimbursement promise, future-work commitment, grant request, or individual allocation. It applies only to the exact completed scope and must not be extrapolated automatically to the full 48-critique pilot.

## Required bound fields

- pseudonymous evidence-person ID;
- role: `rater` or `cause_coder`;
- private packet SHA-256;
- completed-scope record ID;
- confirmation that the response is post-task;
- confirmation that the response is nonbinding; and
- recording timestamp.

## Required questions

1. **Scope review** — Did you complete and review the exact frozen scope identified above?
   - `yes`
   - `no` — the record is incomplete and cannot support pricing readiness.

2. **Response status** — Which statement best describes your view?
   - `usable_amount_evidence` — a fixed honorarium could be acceptable for this exact scope, and I can provide amounts below;
   - `declines_fixed_honorarium_model` — I would not accept a fixed-honorarium model for this scope; or
   - `needs_scope_revision` — I cannot give meaningful amount evidence until the scope or instructions change.

3. **Minimum acceptable fixed honorarium in USD** — For `usable_amount_evidence` only, what is the lowest fixed honorarium at which you would voluntarily accept the same frozen scope under the same terms?

4. **Preferred fixed honorarium in USD** — For `usable_amount_evidence` only, what fixed honorarium would you regard as appropriate for the same frozen scope under the same terms?

5. **Maximum acceptable workload** — What is the maximum active workload, in hours, that you would accept under the amount and terms you supplied? A respondent who declines the model or requests scope revision may leave the numeric field null and explain why.

6. **Scope or model rationale** — Briefly identify any task, instruction, privacy, timing, burden, or payment-model feature that materially affects your answer. Do not include names, contact details, payment details, or information about another person.

## Validation and routing rules

- A usable amount record requires nonnegative minimum and preferred amounts, with preferred amount at least the minimum.
- Every amount remains private; individual amounts and two-person role ranges are excluded from public output.
- A decline routes to an owner scope/payment-model decision, not automatic pricing.
- A scope-revision request routes to an owner redesign decision, not automatic pricing.
- Missing, pre-task, binding, wrong-packet, or incomplete records do not count.
- Any unresolved P0/P1 defect blocks pricing readiness even when all four people answer.
- No response selects a BlueDot amount or changes the existing pilot honoraria plan.

## Current authorization boundary

Preparing this wording does not authorize asking the question, collecting a response, promising payment, selecting an amount, or submitting a grant application.
