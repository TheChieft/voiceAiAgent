# Console test scripts

These scripts validate the Phase 1 backend requirements from the challenge.

## 1) Run API checks (CRUD + validations + soft delete)

```bash
pnpm test:console
```

What it checks:
- `GET /health`
- `POST /patients`
- `GET /patients`
- `GET /patients/:id`
- `PUT /patients/:id`
- `DELETE /patients/:id` (soft delete behavior)
- Validation error cases with expected `422`
- Consistent response envelope (`data` + `error`)

It also creates a persistence candidate and stores the generated patient id in:
`tests/console/.persistence.json`

## 2) Restart API manually

Stop and start your backend process.

Example:

```bash
pnpm dev:api
```

## 3) Verify persistence after restart

```bash
pnpm test:console:persistence
```

Expected result:
- `GET /patients/:id` returns `200`
- The same `patient_id` still exists

## 4) Run voice-gate outcome checks

```bash
pnpm test:console:voice-gate
```

What it checks:
- Success classification (`2xx` + `error = null`)
- Validation failure classification (`422` + `error != null`)
- Transport/tool interruption classification (network/timeout failure)

This script validates the same success/failure criteria used in the assistant prompt for `create_patient`.

## Optional base URL override

If needed, point tests to another URL:

```bash
BASE_URL=http://127.0.0.1:8787 pnpm test:console
BASE_URL=http://127.0.0.1:8787 pnpm test:console:persistence
BASE_URL=http://127.0.0.1:8787 pnpm test:console:voice-gate
```
