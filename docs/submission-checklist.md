# Submission Checklist (Final)

Status labels used:
- Done
- Partial
- Blocked externally

| Requirement                                         | Status             | Evidence                                            | Note                                                                            |
| --------------------------------------------------- | ------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------- |
| Live Cloudflare API deployed                        | Done               | docs/evidence/05-cloudflare-deployment-summary.md   | Worker deployed with D1 binding and migration.                                  |
| API base URL defined for reviewer                   | Done               | docs/evidence/05-cloudflare-deployment-summary.md   | Final URL documented and stable.                                                |
| GET /health implemented                             | Done               | docs/evidence/01-backend-console-tests.txt          | Verified locally in automated console suite.                                    |
| GET /patients implemented                           | Done               | docs/evidence/01-backend-console-tests.txt          | Verified locally in automated console suite.                                    |
| GET /patients/:id implemented                       | Done               | docs/evidence/01-backend-console-tests.txt          | Verified locally in automated console suite.                                    |
| POST /patients implemented                          | Done               | docs/evidence/01-backend-console-tests.txt          | Verified locally in automated console suite.                                    |
| PUT /patients/:id implemented                       | Done               | docs/evidence/01-backend-console-tests.txt          | Verified locally in automated console suite.                                    |
| DELETE /patients/:id soft delete                    | Done               | docs/evidence/01-backend-console-tests.txt          | Soft-delete path and 404-after-delete behavior verified.                        |
| Server-side validation rules                        | Done               | docs/evidence/01-backend-console-tests.txt          | 422 scenarios validated for invalid payloads.                                   |
| Persistence across restart                          | Done               | docs/evidence/02-persistence-after-restart.txt      | Record remains available after restart.                                         |
| Voice gate success/failure criteria                 | Done               | docs/evidence/03-voice-gate-tool-results.txt        | Success, validation-failure, and transport-failure classification verified.     |
| Vapi tool switched to live backend URL              | Done               | docs/evidence/04-vapi-live-switch-verification.md   | create_patient tool points to Cloudflare URL.                                   |
| Post-switch call persisted in remote D1             | Done               | docs/evidence/06-d1-persistence-david-collinson.png | Remote D1 row visible after Vapi call.                                          |
| Phone number provisioned and configured             | Done               | docs/evidence/07-phone-number-config.png            | Number and assistant configuration captured.                                    |
| Phone number for reviewer available                 | Done               | docs/evidence/07-phone-number-config.png            | +1 (276) 777 1516 documented and configured.                                    |
| Inbound assistant assigned                          | Done               | docs/evidence/07-phone-number-config.png            | Assistant assignment shown in screenshot.                                       |
| Real inbound PSTN call validated end-to-end         | Blocked externally | docs/evidence/phone-number-setup-status.md          | Constrained by calling access/cost from Colombia.                               |
| Public endpoint curl verification from this runtime | Partial            | docs/evidence/05-cloudflare-deployment-summary.md   | Deployment is active; this runtime has workers.dev reachability/TLS limitation. |
| README submission readiness                         | Done               | README.md                                           | README is consolidated and aligned with evidence.                               |
| Reviewer handoff summary                            | Done               | reviewer-handoff.md                                 | One-page guidance for quick validation.                                         |

## Final classification summary
- Done: core build, deploy, Vapi switch, persistence, evidence packaging
- Partial: public endpoint curl verification from this runtime only
- Blocked externally: real inbound PSTN call validation from Colombia
