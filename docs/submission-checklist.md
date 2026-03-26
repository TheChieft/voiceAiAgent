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

## Final Live
- [ ] API deployed to final URL
- [ ] Vapi base URL updated to live URL
- [ ] U.S. phone number provisioned/attached
- [ ] Live inbound phone call validated

## README Finalization
- [ ] Local run steps documented
- [ ] Tunnel steps documented
- [ ] Live URL added (if available)
- [ ] Phone number added (if available)
- [ ] Known limitations + blocker notes added
