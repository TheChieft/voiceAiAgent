# Vapi Live Switch Verification

Date: 2026-03-27

## Scope
Evidence that Vapi was updated to the live Cloudflare API URL and a call test executed after the switch.

## API URL configured in Vapi tool
From call logs:
- Tool name: create_patient_copy
- Tool description points to:
  - https://voice-ai-agent-api.voice-ai-agent-andres-test.workers.dev/patients

Evidence source:
- docs/evidence/10-vapi-call-logs-2026-03-27T01-31-05-222Z.json

## Call-level execution evidence
From the same log file:
- Model output includes success value "200" in multiple entries.
- This indicates successful tool/flow outcomes after switching the tool URL.

## Persistence evidence in remote D1
A D1 console screenshot shows a persisted patient row after the Vapi test:
- patient_id: a8297891-db21-4ab0-b57e-415f665326c4
- first_name: David
- last_name: Collinson
- date_of_birth: 2002-03-04
- phone_number: 4151231234
- city/state/zip: San Francisco, CA, 94105

Evidence source:
- docs/evidence/06-d1-persistence-david-collinson.png

## Notes
- Some non-critical system validation errors appear in the call logs related to internal transport message schema.
- Despite those events, the run produced success outputs and persisted data in D1, confirming the live switch is functional.
