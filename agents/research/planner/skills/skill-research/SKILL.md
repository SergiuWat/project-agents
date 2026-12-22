---
name: skill-research
description: Cum tratează echipa Research o cerere de tip „găsește skill-uri pentru tehnologia X” venită de la agent-maintainer. Folosește-l când taskul cere surse de skill-uri, instrucțiuni pentru agenți sau ghiduri AI oficiale.
---

# Research de skill-uri

> Până când echipa Research rulează, acest lucru îl face asistentul AI de dezvoltare. Procesul complet și criteriile
> sunt în skill-ul `skill-sourcing` al agentului `core.maintainer` — urmează-l exact.

## Rolul fiecărui agent

1. **Planner** — transformă cererea în sub-întrebări: „există skill oficial de la vendor?”, „ce are awesome-copilot?”,
   „ce lipsește (ex. teme Material, client SignalR)?”. Dă fiecărui searcher un brief complet, fără prescurtări.
2. **Searcher** — caută în ordinea priorității din `skill-sourcing` (vendor → awesome-copilot → anthropics → comunitate).
3. **Reader** — citește fișierele reale (`SKILL.md`, `LICENSE`, data ultimului commit) și extrage regulile concrete.
4. **Writer** — produce un clasament: URL, licență verificată, dată, ce acoperă, regulile principale, conflictele cu
   proiectul, ce e învechit.
5. **Fact-checker** — verifică fiecare URL și fiecare licență; elimină tot ce nu a putut fi verificat sau marchează-l clar.

Rezultatul merge la `core.maintainer`, care îl aplică (vendoring sau skill propriu).
