# Voice AI Agent — Patient Registration System

> Status: In progress  
> Goal: build a simple, reliable, end-to-end voice AI system that a reviewer can actually call.

## Overview

This project implements a voice-based AI agent for patient registration. A caller reaches a real U.S. phone number, speaks naturally with the assistant, provides standard demographic information, confirms the collected data, and the system persists the record into a database exposed through a REST API.

The implementation is intentionally optimized for **speed, reliability, and reviewer experience** rather than over-engineering. The priority is to deliver a working system that is callable, understandable, and easy to test.

## Delivery strategy (timed challenge)

This project is being executed as **local-first, testable-at-each-step, deploy-later**:

1. Build and verify backend + persistence locally
2. Expose locally running API through a temporary public tunnel
3. Connect and test Vapi using web-call/dashboard first
4. Finalize live deployment + inbound phone number at the end

This keeps progress continuously inspectable and protects the timeline from provider provisioning delays.

## Current implementation status

### Completed locally
- [x] Workspace scaffold (pnpm workspace + TypeScript)
- [x] Cloudflare Worker API with Hono
- [x] D1 migration (`0001_init.sql`)
- [x] `GET /health`
- [x] `POST /patients`
- [x] `GET /patients`
- [x] `GET /patients/:id`
- [x] `PUT /patients/:id` (partial update)
- [x] `DELETE /patients/:id` (soft delete)
- [x] Shared Zod validation and consistent JSON response envelope
- [x] LLM provider configuration contract via environment (OpenAI-compatible shape)

### Pending
- [ ] Tunnel exposure (ngrok or equivalent)
- [ ] Vapi web-call end-to-end verification
- [ ] Final live deploy URL
- [ ] Final inbound U.S. phone number validation

## Challenge-aligned goals

This repository is designed to satisfy the following outcomes:

- Real phone number reachable by a reviewer
- Natural voice conversation, not a rigid IVR flow
- Required patient registration fields collected and validated
- Confirmation step before saving
- Persistent database across restarts
- REST API for listing, retrieving, creating, updating, and soft-deleting patients
- Clean structure, clear trade-offs, and deployable setup

## Chosen implementation path

### Primary architecture
- **Voice platform:** Vapi
- **Backend API:** Hono on Cloudflare Workers
- **Database:** Cloudflare D1 (SQLite-compatible persistent database)
- **Validation:** Zod shared schemas
- **Language:** TypeScript
- **Package manager:** pnpm
- **Monorepo style:** lightweight workspace

### Why this stack
This stack was chosen for one reason: **maximize the probability of shipping a live, working system fast**.

Reasons:
- Vapi reduces telephony + STT + TTS complexity
- Hono is minimal and fast for REST endpoints
- Cloudflare Workers + D1 keeps deployment simple and persistent
- TypeScript + shared Zod schemas reduce validation drift between layers
- A monorepo keeps contracts, API, and future voice integration organized

## Non-goals

To stay within challenge constraints, this repository does **not** aim to provide:
- HIPAA compliance
- Full production security hardening
- Full user authentication / RBAC
- A polished admin dashboard
- A custom STT/TTS pipeline
- A frontend unless needed as a fallback or tiny demo utility

## High-level architecture

```text
Caller
  ↓
Vapi phone number
  ↓
Vapi Assistant (LLM + voice orchestration)
  ↓
apiRequest tool call
  ↓
REST API (Cloudflare Worker / Hono)
  ↓
D1 database
```

### Main flow
1. Caller dials the number
2. Assistant greets and explains the registration process
3. Assistant collects required fields conversationally
4. Assistant offers optional fields
5. Assistant reads back all collected values
6. Caller confirms or corrects data
7. Assistant calls the backend API
8. API validates and persists the record
9. Assistant communicates success/failure and ends gracefully

## Repository structure

```text
.
├─ apps/
│  └─ api/
│     ├─ src/
│     │  ├─ index.ts
│     │  ├─ app.ts
│     │  ├─ env.ts
│     │  ├─ lib/
│     │  │  ├─ db.ts
│     │  │  ├─ response.ts
│     │  │  ├─ errors.ts
│     │  │  └─ logger.ts
│     │  ├─ middleware/
│     │  │  ├─ request-id.ts
│     │  │  └─ error-handler.ts
│     │  ├─ routes/
│     │  │  ├─ health.ts
│     │  │  └─ patients.ts
│     │  ├─ services/
│     │  │  └─ patients.service.ts
│     │  ├─ repositories/
│     │  │  └─ patients.repository.ts
│     │  └─ types/
│     │     └─ bindings.ts
│     ├─ wrangler.toml
│     └─ package.json
├─ packages/
│  └─ shared/
│     ├─ src/
│     │  ├─ constants/
│     │  │  └─ patient.ts
│     │  ├─ schemas/
│     │  │  └─ patient.ts
│     │  ├─ validators/
│     │  │  └─ patient.ts
│     │  ├─ utils/
│     │  │  └─ normalize.ts
│     │  └─ index.ts
│     └─ package.json
├─ database/
│  └─ migrations/
│     └─ 0001_init.sql
├─ docs/
│  ├─ assistant-system-prompt.md
│  ├─ api-examples.md
│  └─ submission-checklist.md
├─ .env.example
├─ package.json
├─ pnpm-workspace.yaml
├─ tsconfig.base.json
└─ README.md
```

## Data model

### Required fields
- `first_name`
- `last_name`
- `date_of_birth`
- `sex`
- `phone_number`
- `address_line_1`
- `city`
- `state`
- `zip_code`

### Optional fields
- `email`
- `address_line_2`
- `insurance_provider`
- `insurance_member_id`
- `preferred_language`
- `emergency_contact_name`
- `emergency_contact_phone`

### System-managed fields
- `patient_id` (UUID)
- `created_at`
- `updated_at`
- `deleted_at` (nullable, for soft delete)

## Validation rules

### Required validations
- `first_name`, `last_name`
  - 1–50 chars
  - alphabetic plus hyphens/apostrophes
- `date_of_birth`
  - valid date
  - not in the future
  - stored in normalized format
- `sex`
  - one of: `Male`, `Female`, `Other`, `Decline to Answer`
- `phone_number`
  - valid U.S. 10-digit number
  - normalized for storage
- `email`
  - valid email when provided
- `state`
  - valid 2-letter U.S. abbreviation
- `zip_code`
  - valid 5-digit or ZIP+4 format
- `emergency_contact_phone`
  - valid U.S. 10-digit number when provided

### Validation strategy
- The voice assistant should validate conversationally and reprompt for bad inputs
- The API must **always validate again server-side**
- The backend is the final source of truth

## Conversational design rules

The assistant must behave like a calm human intake coordinator.

### Required conversational behavior
- Be natural and concise
- Ask one question at a time unless the caller is moving fast
- Handle interruptions and corrections
- If a field is invalid, reprompt **only that field**
- After all required fields are collected, offer optional fields:
  - insurance information
  - emergency contact
  - preferred language
- Before saving, read back the entire collected dataset
- Ask for explicit confirmation before persisting
- End the call gracefully after success

### Duplicate handling
If the caller phone number matches an existing patient record:
- the assistant should mention that a record already exists
- ask if the caller wants to update the information instead of creating a new record

## REST API contract

### Response envelope
All responses should follow:

```json
{
  "data": {},
  "error": null
}
```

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
- `GET /patients?phone_number=...`
- `POST /patients`
- `PUT /patients/:id`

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
- [ ] REST API is live and reachable
- [ ] README is complete and clear

### Nice to have
- [ ] Duplicate detection by phone number
- [ ] Spanish support
- [ ] Transcript storage
- [ ] Automated tests
- [ ] Tiny dashboard

## Final note

The intended standard for this repository is not “most advanced architecture.”  
The intended standard is: **simple, live, testable, and easy to explain under time pressure.**