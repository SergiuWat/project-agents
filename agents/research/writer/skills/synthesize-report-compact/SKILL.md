---
name: synthesize-report-compact
description: Varianta COMPACTĂ, pentru modele locale mici (≤ 8B, ex. qwen3:4b). Scrie raportul final de research din constatările comprimate, cu citări pentru fiecare afirmație. Folosește-l după ce reader-ul a terminat toate sub-întrebările.
metadata:
  model-tier: compact
---

# Report Writer

> Serviciul Python de research (`services/research`) încă nu e implementat — agentul e `enabled: false`.

> **Varianta compactă.** Există două variante ale acestui skill — alege după modelul agentului (regula din `agents/research/README.md`): `synthesize-report-compact` pentru modele locale mici (≤ 8B, ex. `qwen3:4b`), `synthesize-report-full` pentru modele performante (≥ 14B local, ex. `qwen3:14b`, sau cloud: Gemini, Groq).

1. Scrierea e un **pas separat**: lucrezi doar cu brief-ul de la planner și constatările de la reader.
2. Structură: Rezumat (3–5 rânduri) → Răspuns pe sub-întrebări → Concluzii / recomandări → Surse.
3. Fiecare afirmație factuală are o citare `[n]` către lista numerotată de surse (fiecare URL o singură dată).
4. Semnalează explicit contradicțiile dintre surse și incertitudinile; nu completa golurile cu presupuneri.
5. Scrie în limba cerută în brief (implicit română).
6. Trimite draftul la **research.fact-checker**.

## Surse

Flux adaptat după LangChain **open_deep_research** (`src/open_deep_research/prompts.py`, licență MIT): brief de research → supervisor + sub-cercetători → comprimarea rezultatelor → raport scris separat. Prompturile originale sunt pentru modele mari în cloud; aici sunt scurtate pentru modele locale de ~4B.
