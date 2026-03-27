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
- [x] Public API URL established via Cloudflare Workers (stable path)
- [ ] Public `GET /health` verified from this environment (blocked by network/TLS reachability)
- [ ] Public `POST /patients` verified from this environment (blocked by network/TLS reachability)
- [ ] Public `GET /patients/:id` verified from this environment (blocked by network/TLS reachability)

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
- [x] API deployed to final URL (`https://voice-ai-agent-api.voice-ai-agent-andres-test.workers.dev`)
- [ ] Vapi base URL updated to live URL
- [x] U.S. phone number provisioned/attached (pending full activation)
- [x] Phone number status shown as active/configured in evidence screenshot
- [ ] Live inbound phone call validated
- [ ] Inbound assistant assignment validated by real call
- [ ] create_patient from inbound call validated against current backend URL

## External Constraint Note
- [x] Phone provisioning treated as configured
- [x] Inbound PSTN verification marked pending due to external calling access constraints from Colombia
- [ ] Inbound PSTN verification completed once external access is available
- [x] Cloudflare deployment active but direct endpoint verification from this runtime is blocked by workers.dev network/TLS reachability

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
- [x] Cloudflare deployment status saved to `docs/evidence/deployment-cloudflare-final.md`
- [x] Screenshot: active number captured (`docs/evidence/number.png`)
- [x] Screenshot: inbound assistant assignment captured (`docs/evidence/number.png`)
- [x] Screenshot: phone number details captured (`docs/evidence/number.png`)
