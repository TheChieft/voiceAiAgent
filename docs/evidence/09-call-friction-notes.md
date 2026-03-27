# Logs de las 2 ultimas llamadas (friccion de conversacion)

Fuente: `docs/evidence/calls-export-771ed699-ca66-4985-8943-b28173171b43-2026-03-26-23-34-12.json`

## Llamada 1 (mas reciente)
- call_id: 019d2c7c-4e99-711f-890e-535aacf2c0f3
- started_at: 2026-03-26T23:30:37.531Z
- recording_url: https://storage.vapi.ai/019d2c7c-4e99-711f-890e-535aacf2c0f3-1774568012420-c728f59d-2302-4510-852c-66602575765f-mono.wav
- web_call_url: https://vapi.daily.co/D83qEvumfkHC72xTkCCA

Casos observados:
1. Confirmacion de ZIP (rectificacion/validacion)
- AI: "Thanks. Can you confirm your zip code for me?"
- User: "Of course 94 105."
- AI: "...your address is ... 94105, is that correct?"

2. Flujo con fallo de guardado (friccion final)
- User: "Just save it now."
- AI: "...there was an issue saving your registration..."
- AI: "...registration still couldn't be completed due to a system issue"

Nota de friccion:
- No hay una frase explicita de enojo, pero hay friccion por degradacion de UX al final por doble fallo de guardado.

## Llamada 2 (anterior inmediata)
- call_id: 019d2c79-7fbf-7ff1-b700-2836217e6e38
- started_at: 2026-03-26T23:27:33.535Z
- recording_url: https://storage.vapi.ai/019d2c79-7fbf-7ff1-b700-2836217e6e38-1774567821014-47ea4b92-cd39-4220-b501-d0643ccf9040-mono.wav
- web_call_url: https://vapi.daily.co/JPFq274J7XpkyHFeDpBg

Casos observados:
1. No entendio al cliente al inicio
- User: "My name is Andres."
- AI: "I didn't catch your name. Could you please tell me your first name"

2. Rectificacion repetida de telefono (foco principal)
- User: "My phone number is 415555123."
- AI: "It looks like that phone number is missing a digit. Could you tell me your phone number again?"
- User: "415551234."
- AI: "That still seems short... U.S phone numbers have ten digits..."
- AI: "I still need a ten digit phone number... Digit by digit"
- AI: "...that's still only seven digits... full ten digits starting with the area code"

Nota de friccion:
- Aunque el usuario no verbaliza enojo explicitamente, la repeticion de repreguntas de telefono y el cierre abrupto indican escalamiento de friccion/estres conversacional.

## Conclusiones para submission
1. Queda evidencia de caso "no entendio al cliente".
2. Queda evidencia de caso "rectificacion repetida de telefono".
3. Queda evidencia de caso "confirmacion/rectificacion de ZIP".
4. Recomendacion: incluir este archivo como anexo de regresion de voz en la entrega.
