# Voice AI Agent for Medical Appointment Scheduling

One-liner
- An AI voice receptionist that captures appointment requests and persists them for clinic review.

Problem
- Many small clinics lack staff to handle inbound calls promptly and need an automated way to capture appointment requests reliably.

Solution
- A serverless Voice AI Agent that answers calls, captures minimal appointment data, validates it, reads back a summary, and saves the request to a Cloudflare D1-backed API for human confirmation.

Architecture
- Caller -> Voice assistant (Vapi HTTP tool) -> Cloudflare Worker (Hono) -> Cloudflare D1

Demo flow
- Inbound call -> Assistant: "How can I help?" -> User: "I want to book a doctor's visit" -> Assistant collects name, phone, reason, preferred date/time -> Assistant reads summary and asks to save -> On confirmation, assistant calls `create_appointment` and replies "Solicitud registrada para revisión".

Keywords
- Voice AI Agent, AI receptionist, Medical appointment scheduling, Healthcare automation, Call center automation, Vapi, Cloudflare Workers, Cloudflare D1, TypeScript, Hono, Zod, Serverless API, Conversational AI

Limitations
- MVP only records requests; it does not check doctor availability or confirm appointments.
- No authentication, no calendar integration, no real-time availability checks.

Next steps
- Add admin dashboard for staff to confirm/assign requests.
- Add basic duplicate detection and optional SMS confirmation flow.
- Add simple scheduling/availability layer (out of scope for MVP).
