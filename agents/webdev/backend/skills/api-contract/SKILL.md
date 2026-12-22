---
name: api-contract
description: Cum se menține contractul API dintre Backend și UI și cum se gestionează cererile de schimbare.
---

# Contractul API (Backend ↔ UI)

Contractul este **OpenAPI generat automat** din cod (`/openapi/v1.json`) plus evenimentele SignalR de mai jos.

## Reguli

1. Orice endpoint nou are `.WithName()`, `.WithSummary()` și tipuri de răspuns explicite, ca să apară corect în contract.
2. **Nu rupe contractul** fără să anunți agentul **webdev.ui**: redenumiri, câmpuri șterse sau tipuri schimbate
   cer actualizarea `apps/web/src/app/core/models.ts` în același task.
3. Când UI-ul cere un endpoint, confirmă forma (rută, request, response) înainte de implementare.

## Evenimente SignalR (`/hubs/agents`)

| Eveniment | Payload | Când |
|---|---|---|
| `taskCreated` | `AgentTask` | s-a creat un task |
| `taskUpdated` | `AgentTask` | s-a schimbat statusul/progresul unui task |
