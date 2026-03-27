# Reviewer Handoff

## A. What this project is
A voice AI patient registration system that collects demographic information by phone, validates required fields, confirms the summary with the caller, and saves to a live backend with persistent storage.

## B. What is live right now
- Live API on Cloudflare Workers + D1
- Live Vapi assistant configured to call the live API
- Provisioned phone number in Vapi: +1 (276) 777 1516

API base URL:
- https://voice-ai-agent-api.voice-ai-agent-andres-test.workers.dev

## C. What was verified end-to-end
- Backend endpoints and validation behavior
- Persistence after restart
- Tool success/failure gate behavior
- Vapi tool switched to live API URL
- Post-switch call persisted patient data in remote D1

## D. What evidence to open first
1. docs/evidence/08-final-evidence-summary.md
2. docs/evidence/05-cloudflare-deployment-summary.md
3. docs/evidence/04-vapi-live-switch-verification.md
4. docs/evidence/06-d1-persistence-david-collinson.png
5. docs/evidence/07-phone-number-config.png
6. docs/submission-checklist.md

## E. What remains partially blocked externally
Real inbound PSTN validation from Colombia is blocked by external calling access/cost constraints. This is documented as an external constraint, not as a backend/deployment failure.

## F. How to validate quickly in 3 minutes
1. Read docs/submission-checklist.md for Done/Partial/Blocked status.
2. Confirm live API URL and deployment notes in docs/evidence/05-cloudflare-deployment-summary.md.
3. Confirm Vapi live switch in docs/evidence/04-vapi-live-switch-verification.md.
4. Confirm remote D1 persistence using docs/evidence/06-d1-persistence-david-collinson.png.
5. Confirm phone number config in docs/evidence/07-phone-number-config.png.
