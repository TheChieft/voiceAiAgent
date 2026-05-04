# Voice AI Agent for Medical Appointment Scheduling

## 1. Project Overview
This project is an AI voice receptionist that captures appointment requests for clinics and consultorios. The assistant conducts a short, natural phone conversation to collect the minimal information required to request an appointment, validates the data, reads a summary back to the caller, asks for explicit confirmation, and persists the request for later human review.

## 2. What Is Working
- Live Cloudflare Workers API is deployed.
- Cloudflare D1 persistence is active.
- Vapi assistant integration is configured.
- create_patient tool is calling the live backend URL.
- Confirmation before save is enforced in prompt and flow.
- Required REST endpoints are implemented.
- Server-side validation is implemented.
- Soft delete is implemented.
- Evidence package is organized under docs/evidence.

## 3. Final Live Configuration
- Phone number: +1 (276) 777 1516
- API base URL: https://voice-ai-agent-api.voice-ai-agent-andres-test.workers.dev

Status note:
- The phone number is provisioned and configured in Vapi.
- Real inbound PSTN verification is partially blocked externally due to calling access/cost constraints from Colombia.

## 4. Architecture
Caller -> Vapi Assistant -> create_patient tool -> Cloudflare Worker API (Hono) -> Cloudflare D1

## 5. Tech Stack
- Vapi
- Cloudflare Workers
- Cloudflare D1
- Hono
- TypeScript
- Zod
- pnpm
- Wrangler

Why this stack was right for the challenge:
- Fast to ship, simple to explain, and stable under time pressure.
- Minimal infrastructure overhead.
- Strong validation consistency using shared schemas.

## 6. Data Model & Validation Rules
Required fields:
- first_name
- last_name
- date_of_birth
- sex
- phone_number
- address_line_1
- city
- state
- zip_code

Optional fields:
- email
- address_line_2
- insurance_provider
- insurance_member_id
- preferred_language
- emergency_contact_name
- emergency_contact_phone

Key validation rules:
- date_of_birth must be valid and not in the future.
- phone_number is normalized to US 10-digit format.
- state must be valid 2-letter US abbreviation.
- zip_code must be ZIP5 or ZIP+4.
- sex enum: Male, Female, Other, Decline to Answer.
- optional fields tolerate null and empty input where appropriate before final normalization.

## 7. REST API
Endpoints:
- GET /health
- GET /patients
- GET /patients/:id
- POST /patients
- PUT /patients/:id
- DELETE /patients/:id
- GET /appointments
- GET /appointments/:id
- POST /appointments
- PUT /appointments/:id
- DELETE /appointments/:id

Notes:
- DELETE is soft delete via deleted_at.
- Responses use a consistent JSON envelope with data and error.
- Validation and error status codes include 200, 201, 400, 404, 422, 500.

## 8. Local Setup
Prerequisites:
- Node 20+
- pnpm 9+

Install and run:

```bash
pnpm install
pnpm db:migrate:local
pnpm dev:api
```

Health check:

```bash
curl http://127.0.0.1:8787/health
```

## 9. Database / Migrations
- D1 migration file: database/migrations/0001_init.sql
- Local migration command:

```bash
pnpm db:migrate:local
```

- Remote migration command:

```bash
pnpm db:migrate:remote
```

## 10. Test Commands

```bash
pnpm test:console
pnpm test:console:persistence
pnpm test:console:voice-gate
```

## 11. Evidence
Main evidence files are in docs/evidence:

| File                                                          | What it proves                                    |
| ------------------------------------------------------------- | ------------------------------------------------- |
| docs/evidence/01-backend-console-tests.txt                    | Local backend endpoint/validation coverage        |
| docs/evidence/02-persistence-after-restart.txt                | Persistence survives restart                      |
| docs/evidence/03-voice-gate-tool-results.txt                  | Success/failure classification for create_patient |
| docs/evidence/04-vapi-live-switch-verification.md             | Vapi switched to live URL and tested              |
| docs/evidence/05-cloudflare-deployment-summary.md             | Final Cloudflare deployment details               |
| docs/evidence/06-d1-persistence-david-collinson.png           | Remote D1 row persisted after Vapi test           |
| docs/evidence/07-phone-number-config.png                      | Phone number config and assistant assignment      |
| docs/evidence/08-final-evidence-summary.md                    | Consolidated technical evidence summary           |
| docs/evidence/09-call-friction-notes.md                       | Call friction and UX edge-case notes              |
| docs/evidence/10-vapi-call-logs-2026-03-27T01-31-05-222Z.json | Raw post-switch call logs                         |

## 12. Known Limitations / Trade-offs
- Real inbound PSTN validation from Colombia remains externally constrained.
- Conversational UX still has edge-case friction in some turns.
- No production auth hardening.
- No admin dashboard.
- Duplicate detection by phone is not enforced as a hard constraint.
- Observability is MVP-level.

## 13. Submission Notes
Done:
- Backend live deployment on Cloudflare Workers + D1.
- Vapi tool switched to live backend URL.
- Core API, validations, and persistence verified.

Partial:
- Inbound PSTN call validation is partially complete (configuration complete, external-call verification pending).

Blocked externally:
- Real inbound PSTN call validation from Colombia is blocked by external calling access/cost constraints.

Why this is appropriate for the challenge:
- Prioritized a simple, stable, live architecture with clear evidence over extra features.

## 14. Next Steps
- Run final inbound PSTN verification once external calling access is available.
- Add lightweight auth and duplicate-check enforcement as post-challenge hardening.

For errors:

```json
{
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "date_of_birth cannot be in the future"
  }
}
```

### Endpoints

#### `GET /health`
Basic health check.

#### `GET /patients`
List patients. Supports optional filters:
- `last_name`
- `date_of_birth`
- `phone_number`

#### `GET /patients/:id`
Retrieve a patient by `patient_id`.

#### `POST /patients`
Create a patient record.

#### `PUT /patients/:id`
Update a patient record. Partial updates allowed.

#### `DELETE /patients/:id`
Soft delete a patient record by setting `deleted_at`.

### Expected status codes
- `200 OK`
- `201 Created`
- `400 Bad Request`
- `404 Not Found`
- `422 Unprocessable Entity`
- `500 Internal Server Error`

## API examples

### Create patient
```bash
curl -X POST "$API_BASE_URL/patients" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Jane",
    "last_name": "Doe",
    "date_of_birth": "1990-08-15",
    "sex": "Female",
    "phone_number": "4155551234",
    "address_line_1": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "zip_code": "94105"
  }'
```

### Search by phone number
```bash
curl "$API_BASE_URL/patients?phone_number=4155551234"
```

### Update patient
```bash
curl -X PUT "$API_BASE_URL/patients/<PATIENT_ID>" \
  -H "Content-Type: application/json" \
  -d '{
    "preferred_language": "Spanish"
  }'
```

### Soft delete patient
```bash
curl -X DELETE "$API_BASE_URL/patients/<PATIENT_ID>"
```

## Voice agent integration contract

The Vapi assistant should be configured to use the backend through an HTTP tool.

### Suggested tool operations
### Suggested tool operations
- `GET /patients?phone_number=...`
- `POST /patients`
- `PUT /patients/:id`
- `POST /appointments` (tool name: `create_appointment`)

Tool contract for `create_appointment`:

POST /appointments
Headers: `Content-Type: application/json`, `Accept: application/json`

Payload example:
```json
{
  "first_name":"string",
  "last_name":"string",
  "date_of_birth":"YYYY-MM-DD optional",
  "phone_number":"string",
  "email":"string optional",
  "appointment_type":"general_medicine|specialist|lab_test|dental|other",
  "reason":"string",
  "preferred_date":"YYYY-MM-DD optional",
  "preferred_time_window":"morning|afternoon|evening|custom optional",
  "city":"string optional",
  "notes":"string optional"
}
```

### Save behavior
The assistant must **not** persist anything before the caller confirms the final summary.

### Failure behavior
If the backend fails:
- apologize briefly
- do not invent success
- say the registration could not be completed
- optionally offer to try again

## Environment variables

### Root
See `.env.example`.

### Suggested variables
```env
NODE_ENV=development
LOG_LEVEL=debug
API_BASE_URL=http://localhost:8787

# Voice platform
VAPI_API_KEY=
VAPI_ASSISTANT_ID=
VAPI_PHONE_NUMBER_ID=

# Optional if the voice provider or assistant configuration requires it
OPENAI_API_KEY=

# Cloudflare / deploy-time configuration
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_DATABASE_ID=
```

### Notes
- D1 is typically bound through `wrangler.toml`, not a traditional runtime connection string
- Do not hardcode secrets anywhere in the repo

## Local development

### Prerequisites
- Node.js 20+
- pnpm 9+
- Wrangler CLI
- A Vapi account for live voice integration

### Install
```bash
pnpm install
```

### Run local API
```bash
pnpm dev:api
```

### Apply local migration
```bash
pnpm db:migrate:local
```

### Test health endpoint
```bash
curl http://localhost:8787/health
```

### Local smoke tests (core MVP)
```bash
# Create
curl -X POST "http://localhost:8787/patients" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Jane",
    "last_name": "Doe",
    "date_of_birth": "1990-08-15",
    "sex": "Female",
    "phone_number": "4155551234",
    "address_line_1": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "zip_code": "94105"
  }'

# List
curl "http://localhost:8787/patients"
```

### Console test suite (recommended)

Run all Phase 1 backend checks in one command:

```bash
pnpm test:console
```

This command validates:
- `GET /health`
- full CRUD route behavior
- soft delete behavior
- server-side validation cases (`422` expected)
- consistent response envelope

Then restart the API process manually and run:

```bash
pnpm test:console:persistence
```

Then run the tool-outcome gate used by the voice prompt:

```bash
pnpm test:console:voice-gate
```

Evidence artifacts from these checks can be stored under `docs/evidence/`.

The scripts are located in `tests/console/`.

### Phase 1 backend checklist (review-ready)

This project now includes a concrete local checklist to prove backend readiness before deploy:

1. Real persistence across restart
2. Full REST endpoints available
3. Server-side validation enforced
4. Consistent JSON envelope

Use this exact test flow:

```bash
# 0) Start API + apply migration
pnpm db:migrate:local
pnpm dev:api

# 1) Create patient (expect 201)
curl -i -X POST "http://localhost:8787/patients" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Persist",
    "last_name": "Check",
    "date_of_birth": "1988-07-21",
    "sex": "Female",
    "phone_number": "4155556677",
    "address_line_1": "789 Pine St",
    "city": "Oakland",
    "state": "CA",
    "zip_code": "94607"
  }'

# Save the returned patient_id, then:

# 2) Verify endpoint coverage
curl -i "http://localhost:8787/patients"
curl -i "http://localhost:8787/patients/<PATIENT_ID>"
curl -i -X PUT "http://localhost:8787/patients/<PATIENT_ID>" \
  -H "Content-Type: application/json" \
  -d '{"preferred_language":"Spanish"}'
curl -i -X DELETE "http://localhost:8787/patients/<PATIENT_ID>"

# 3) Restart backend process and verify persistence
# Stop API process, start it again, then:
curl -i "http://localhost:8787/patients/<PATIENT_ID>"
```

Validation checks (expect 422):

```bash
# future DOB
curl -i -X POST "http://localhost:8787/patients" \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Jane",
    "last_name": "Doe",
    "date_of_birth": "2999-01-01",
    "sex": "Female",
    "phone_number": "4155551234",
    "address_line_1": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "zip_code": "94105"
  }'

# invalid phone, state, zip, email examples
curl -i -X POST "http://localhost:8787/patients" -H "Content-Type: application/json" -d '{"first_name":"Jane","last_name":"Doe","date_of_birth":"1990-01-01","sex":"Female","phone_number":"123","address_line_1":"123 Main St","city":"San Francisco","state":"CA","zip_code":"94105"}'
curl -i -X POST "http://localhost:8787/patients" -H "Content-Type: application/json" -d '{"first_name":"Jane","last_name":"Doe","date_of_birth":"1990-01-01","sex":"Female","phone_number":"4155551234","address_line_1":"123 Main St","city":"San Francisco","state":"California","zip_code":"94105"}'
curl -i -X POST "http://localhost:8787/patients" -H "Content-Type: application/json" -d '{"first_name":"Jane","last_name":"Doe","date_of_birth":"1990-01-01","sex":"Female","phone_number":"4155551234","address_line_1":"123 Main St","city":"San Francisco","state":"CA","zip_code":"94"}'
curl -i -X POST "http://localhost:8787/patients" -H "Content-Type: application/json" -d '{"first_name":"Jane","last_name":"Doe","date_of_birth":"1990-01-01","sex":"Female","phone_number":"4155551234","address_line_1":"123 Main St","city":"San Francisco","state":"CA","zip_code":"94105","email":"not-an-email"}'
```

Expected envelope shape:

```json
{ "data": {...}, "error": null }
```

```json
{ "data": null, "error": { "code": "...", "message": "...", "details": {...} } }
```

## Public tunnel (before deploy)

Expose local API for Vapi tool calls:

```bash
ngrok http 8787
```

Then verify externally:

```bash
curl "https://<NGROK_URL>/health"
curl -X POST "https://<NGROK_URL>/patients" -H "Content-Type: application/json" -d '{...}'
```

If ngrok is unavailable, use any equivalent tunnel tool.

## Vapi integration order

1. Configure assistant with rules in `docs/assistant-system-prompt.md`
2. Configure `apiRequest` against the tunnel URL
3. Configure `endCall`
4. Validate with Vapi dashboard/web-call first
5. Only then finalize inbound phone flow

## Deployment plan

### Primary deployment
- Deploy API to Cloudflare Workers after local+tunnel+web-call validation passes
- Bind persistent D1 database
- Update Vapi assistant to live API base URL
- Provision or attach a real U.S. phone number
- Place final live test calls before submission

### Blocker policy
If phone provisioning is blocked by vendor timing, submit with:
- working local backend
- working tunneled public backend
- working Vapi web-call flow
- clear blocker note and exact reproduction steps

Current external constraint note:
- U.S. number has been provisioned in Vapi and is in activation flow.
- Inbound PSTN verification is pending due to external calling access constraints from Colombia.
- End-to-end behavior continues to be validated through the current web-call/testing path until PSTN access is available.

### Submission data to include
Before submission, update this README with:
- repository URL
- live phone number
- API base URL
- reviewer notes if needed

Current values:
- live phone number: +1 (276) 777 1516
- API base URL: https://voice-ai-agent-api.voice-ai-agent-andres-test.workers.dev
- reviewer note: inbound PSTN validation remains pending due to external calling access constraints from Colombia

## Logging and observability

Minimum logging requirements:
- request method + route
- request id
- validation failures
- final payload received from the assistant before persistence
- create/update/delete outcome

Avoid logging secrets.

## Trade-offs

This project intentionally favors:
- a working voice + API integration over custom speech infrastructure
- simple persistence over complex cloud architecture
- shared schema clarity over premature abstractions
- no frontend unless it materially helps testing or review

## Known limitations

At this stage, the likely limitations are:
- English-first conversational flow
- no authentication for the REST API
- no dashboard UI
- no transcript storage unless implemented as a bonus
- no appointment scheduling unless implemented as a bonus
- inbound PSTN verification pending while external calling access is constrained
- direct workers.dev endpoint verification from this runtime may be blocked by environment-specific network/TLS reachability

## Next steps

If more time is available, next improvements should be:
1. Add duplicate lookup flow by phone number
2. Store transcript or final call summary linked to the patient
3. Add Spanish language switching when the caller says “Hablo español”
4. Add lightweight automated tests for API routes and validation
5. Add a tiny patient review dashboard
6. Add appointment scheduling as a mock bonus flow

## Acceptance checklist

### Must pass
- [ ] Real U.S. phone number is callable
- [ ] Natural conversation works end-to-end
- [ ] Required fields are collected
- [ ] Invalid values trigger focused reprompts
- [ ] Assistant reads back all fields before saving
- [x] Data persists across restarts (verified locally)
- [x] REST API is live and reachable
- [x] README is complete and clear

### Nice to have
- [ ] Duplicate detection by phone number
- [ ] Spanish support
- [ ] Transcript storage
- [ ] Automated tests
- [ ] Tiny dashboard

## Final note

The intended standard for this repository is not “most advanced architecture.”  
The intended standard is: **simple, live, testable, and easy to explain under time pressure.**