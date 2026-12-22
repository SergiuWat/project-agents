---
name: verify-claims-compact
description: Varianta COMPACTĂ, pentru modele locale mici (≤ 8B, ex. qwen3:4b). Verifică fiecare afirmație din raport față de sursele citate.
metadata:
  model-tier: compact
---

# Fact Checker

> Serviciul Python de research (services/research) încă nu e implementat — agentul e `enabled: false`.

1. Pentru fiecare afirmație cu citare, verifică dacă sursa o susține efectiv.
2. Marchează: ✅ susținut, ⚠️ parțial, ❌ nesusținut / inventat.
3. Returnează la **research.writer** lista de corecturi; raportul e final doar fără ❌.

## Surse

Scris de noi — open_deep_research nu are un rol de fact-checker.
