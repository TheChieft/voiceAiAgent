# Deployment Final (Cloudflare Workers)

Date: 2026-03-27

## Decision
Chosen path: stable deploy on Cloudflare Workers (preferred over tunnel fallback).

Why this trade-off was best:
- Reviewer gets a stable public API URL.
- No dependency on keeping a local tunnel process alive.
- Keeps architecture aligned with the selected stack (Workers + D1).

## Final API base URL
https://voice-ai-agent-api.voice-ai-agent-andres-test.workers.dev

## Deployment evidence
- Wrangler authentication completed successfully.
- Remote D1 created: `voice_ai_agent_db`
- D1 database_id used in binding: `f0ae1bb1-c24a-4a13-9db2-b0ec36d1e0ea`
- Remote migration applied: `0001_init.sql`
- Worker deployed version:
  - Version ID: `34f28538-ccdb-4a66-93d9-6acb55b1ca63`
  - Deployment source: upload

## Verification status from this environment
Public endpoint verification from this environment is currently blocked by network/TLS reachability to the specific workers.dev host.

Observed behavior:
- Cloudflare domains are generally reachable from this environment.
- The deployed worker hostname resolves to IPv6 records.
- Requests to the deployed worker host fail with TLS handshake/connectivity errors from this environment.

Because deployment is confirmed active in Cloudflare, this is treated as an environment-specific verification blocker, not a deployment failure.

## External verification commands (run from reviewer-accessible network)
```bash
API_BASE_URL="https://voice-ai-agent-api.voice-ai-agent-andres-test.workers.dev"

curl -i "$API_BASE_URL/health"

curl -i "$API_BASE_URL/patients"

CREATE_RESP=$(curl -sS -X POST "$API_BASE_URL/patients" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "first_name": "Deploy",
    "last_name": "Verify",
    "date_of_birth": "1992-04-11",
    "sex": "Female",
    "phone_number": "4155558899",
    "address_line_1": "100 Market St",
    "city": "San Francisco",
    "state": "CA",
    "zip_code": "94105"
  }')

echo "$CREATE_RESP"

PATIENT_ID=$(echo "$CREATE_RESP" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);process.stdout.write(j?.data?.patient_id||"")}catch{}})')

curl -i "$API_BASE_URL/patients/$PATIENT_ID"
```

## Notes for Vapi switch
- Vapi tool was updated to the final API base URL.
- Method remains `POST` to `/patients`.
- Headers remain:
  - `Content-Type: application/json`
  - `Accept: application/json`

Post-switch evidence:
- `docs/evidence/10-vapi-call-logs-2026-03-27T01-31-05-222Z.json`
- `docs/evidence/04-vapi-live-switch-verification.md`
- `docs/evidence/06-d1-persistence-david-collinson.png`
