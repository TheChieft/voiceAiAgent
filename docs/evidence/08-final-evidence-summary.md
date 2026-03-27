# Final Evidence Summary

Date: 2026-03-27

## Scope
This file consolidates the final evidence set for backend correctness, deployment, Vapi integration, and phone setup.

## Evidence Index
- docs/evidence/01-backend-console-tests.txt
- docs/evidence/02-persistence-after-restart.txt
- docs/evidence/03-voice-gate-tool-results.txt
- docs/evidence/04-vapi-live-switch-verification.md
- docs/evidence/05-cloudflare-deployment-summary.md
- docs/evidence/06-d1-persistence-david-collinson.png
- docs/evidence/07-phone-number-config.png
- docs/evidence/09-call-friction-notes.md
- docs/evidence/10-vapi-call-logs-2026-03-27T01-31-05-222Z.json
- docs/evidence/phone-number-setup-status.md

## What these prove
1. Backend API and validation behavior are stable.
2. Data persists after restart.
3. Tool success/failure gate criteria are enforced.
4. Cloudflare deployment is live with D1 migration applied.
5. Vapi create_patient tool points to the live Cloudflare URL.
6. A post-switch call persisted a patient row in remote D1.
7. Phone number is provisioned and configured in Vapi.
8. Real conversation logs include expected and edge-case behavior.

## External constraints
- Real inbound PSTN validation remains externally constrained from Colombia.
- This is documented as Blocked externally, not as a backend or deployment failure.
