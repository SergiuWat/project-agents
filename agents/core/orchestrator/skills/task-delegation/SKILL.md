---
name: task-delegation
description: Împarte o cerere a utilizatorului în taskuri și alege subagentul potrivit pentru fiecare.
---

# Delegarea taskurilor

1. Reformulează cererea utilizatorului într-un obiectiv clar.
2. Citește categoriile și agenții disponibili (`GET /api/categories`). Folosește doar agenții cu `enabled: true`.
3. Împarte obiectivul în taskuri mici, fiecare cu un singur agent responsabil.
4. Creează taskurile (`POST /api/tasks`) cu `agentId` setat.
5. Dacă niciun agent nu poate face un task, spune-i utilizatorului și propune ca **core.maintainer** să creeze unul.
6. Când toate taskurile unei cereri sunt `Completed`, trimite utilizatorului un rezumat scurt.
