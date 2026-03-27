# Phase 2 + Phase 3 Evidence Bundle

Date: 2026-03-27

## Scope
This bundle captures reproducible technical evidence for:
- Phase 2: quick backend evidence package
- Phase 3 (technical gate): create_patient outcome classification

## Generated artifacts
- `docs/evidence/console-test-output.txt`
- `docs/evidence/persistence-output.txt`
- `docs/evidence/voice-gate-output.txt`
- `docs/evidence/last-two-calls-friction-log.md`
- `docs/evidence/number.png`
- `docs/evidence/phone-number-setup-status.md`

## Command sequence used

```bash
pnpm test:console | tee docs/evidence/console-test-output.txt
pnpm test:console:persistence | tee docs/evidence/persistence-output.txt
pnpm test:console:voice-gate | tee docs/evidence/voice-gate-output.txt
```

## Outcome summary

### 1) API and validation coverage
From `console-test-output.txt`:
- `GET /health` -> 200
- `POST /patients` -> 201
- `GET /patients` -> 200
- `GET /patients/:id` -> 200
- `PUT /patients/:id` -> 200
- `DELETE /patients/:id` -> 200
- `GET /patients/:id` after delete -> 404
- Validation checks (future DOB, invalid phone/state/zip/email/name) -> 422
- Envelope shape checks passed

### 2) Persistence after restart
From `persistence-output.txt`:
- `GET /patients/:id` -> 200 for persisted candidate
- response envelope valid (`error = null`, matching `patient_id`)

### 3) create_patient success/failure criteria gate
From `voice-gate-output.txt`:
- Success scenario: `2xx` + `error = null` -> pass
- Invalid payload scenario: `422` + `error != null` -> pass
- Transport interruption scenario (network/timeout): failure classified correctly -> pass

## Important limitation
This bundle validates backend behavior and tool outcome criteria.
Final voice behavior evidence (actual live Vapi call transcripts/recordings for happy path, focused reprompt, and failure messaging) still needs manual capture in the Vapi dashboard for submission.

## Manual call logs added
To document real voice friction cases from the latest calls, see:
- `docs/evidence/last-two-calls-friction-log.md`

## Phone provisioning evidence
- Provisioned number: +1 (276) 777 1516
- Screenshot evidence: `docs/evidence/number.png`
- Includes number details, inbound assistant assignment, and saved phone configuration.
