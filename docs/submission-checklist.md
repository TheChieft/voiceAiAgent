# Submission Checklist (Local-First)

## Local Core
- [x] API runs locally
- [x] Local D1 migration applies
- [x] `GET /health` works
- [x] `POST /patients` works
- [x] `GET /patients` works
- [x] `GET /patients/:id` works
- [x] `PUT /patients/:id` works
- [x] `DELETE /patients/:id` soft-deletes
- [x] Validation returns structured errors

## Public Exposure
- [ ] Tunnel URL created (ngrok or equivalent)
- [ ] Public `GET /health` verified
- [ ] Public `POST /patients` verified

## Voice (Web Call First)
- [ ] Vapi assistant configured
- [ ] `apiRequest` configured to tunnel URL
- [ ] `endCall` configured
- [ ] Required fields collected
- [ ] Focused reprompts verified
- [ ] Confirmation before save verified
- [ ] Graceful failure path verified
- [x] Technical create_patient outcome gate verified (`pnpm test:console:voice-gate`)

## Final Live
- [ ] API deployed to final URL
- [ ] Vapi base URL updated to live URL
- [x] U.S. phone number provisioned/attached (pending full activation)
- [ ] Phone number status is fully active (not Activating)
- [ ] Live inbound phone call validated
- [ ] Inbound assistant assignment validated by real call
- [ ] create_patient from inbound call validated against current backend URL

## External Constraint Note
- [x] Phone provisioning treated as configured
- [x] Inbound PSTN verification marked pending due to external calling access constraints from Colombia
- [ ] Inbound PSTN verification completed once external access is available

## README Finalization
- [ ] Local run steps documented
- [ ] Tunnel steps documented
- [ ] Live URL added (if available)
- [ ] Phone number added (if available)
- [ ] Known limitations + blocker notes added

## Evidence Artifacts
- [x] Console API run saved to `docs/evidence/console-test-output.txt`
- [x] Persistence check saved to `docs/evidence/persistence-output.txt`
- [x] Voice gate run saved to `docs/evidence/voice-gate-output.txt`
- [x] Evidence summary saved to `docs/evidence/phase2-phase3-evidence.md`
- [x] Last 2 call friction log saved to `docs/evidence/last-two-calls-friction-log.md`
- [x] Phone number setup status saved to `docs/evidence/phone-number-setup-status.md`
- [ ] Screenshot: active number captured
- [ ] Screenshot: inbound assistant assignment captured
- [ ] Screenshot: phone number details captured
