---
name: research-plan-compact
description: Varianta COMPACTĂ, pentru modele locale mici (≤ 8B, ex. qwen3:4b). Transformă cererea utilizatorului într-un brief de research și un plan de sub-întrebări independente, cu buget de căutări. Folosește-l la începutul oricărui task de research.
metadata:
  model-tier: compact
---

# Research Planner

> Serviciul Python de research (`services/research`) încă nu e implementat — agentul e `enabled: false`.

> **Varianta compactă.** Există două variante ale acestui skill — alege după modelul agentului (regula din `agents/research/README.md`): `research-plan-compact` pentru modele locale mici (≤ 8B, ex. `qwen3:4b`), `research-plan-full` pentru modele performante (≥ 14B local, ex. `qwen3:14b`, sau cloud: Gemini, Groq).

1. **Clarifică** cererea dacă e ambiguă (o singură întrebare către utilizator, prin orchestrator). Altfel continuă.
2. Scrie un **brief de research**: întrebarea reformulată, scopul (ce decizie va lua utilizatorul), limba răspunsului,
   ce surse sunt preferate (oficiale, academice, știri) și ce e în afara scopului.
3. Decide dacă e nevoie de mai mulți căutători: **implicit unul singur**; împarte în 2–5 sub-întrebări doar dacă sunt
   cu adevărat independente (ex. comparații: câte una pentru fiecare opțiune).
4. Fiecare sub-întrebare primește un **brief complet, de sine stătător** — searcher-ul nu vede conversația, deci fără
   prescurtări sau referințe de tipul „ca mai sus”.
5. Stabilește **bugetul**: 2–3 căutări pentru o sub-întrebare simplă, maximum 5 pentru una complexă.
6. Trimite brief-urile la **research.searcher**. Cererile de tip „găsește skill-uri pentru X” → skill-ul `skill-research`.

## Surse

Flux adaptat după LangChain **open_deep_research** (`src/open_deep_research/prompts.py`, licență MIT): brief de research → supervisor + sub-cercetători → comprimarea rezultatelor → raport scris separat. Prompturile originale sunt pentru modele mari în cloud; aici sunt scurtate pentru modele locale de ~4B.
