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

## Optional base URL override

If needed, point tests to another URL:

```bash
BASE_URL=http://127.0.0.1:8787 pnpm test:console
BASE_URL=http://127.0.0.1:8787 pnpm test:console:persistence
```
