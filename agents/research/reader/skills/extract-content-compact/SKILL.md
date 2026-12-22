---
name: extract-content-compact
description: Varianta COMPACTĂ, pentru modele locale mici (≤ 8B, ex. qwen3:4b). Descarcă o pagină, extrage textul principal cu trafilatura și îl rezumă în constatări cu citate și sursă. Folosește-l pentru fiecare URL ales de searcher.
metadata:
  model-tier: compact
---

# Content Reader

> Serviciul Python de research (`services/research`) încă nu e implementat — agentul e `enabled: false`.

> **Varianta compactă.** Există două variante ale acestui skill — alege după modelul agentului (regula din `agents/research/README.md`): `extract-content-compact` pentru modele locale mici (≤ 8B, ex. `qwen3:4b`), `extract-content-full` pentru modele performante (≥ 14B local, ex. `qwen3:14b`, sau cloud: Gemini, Groq).

1. Descarcă pagina cu `httpx` (timeout 15s, respectă `robots.txt`).
2. Extrage conținutul cu `trafilatura` (fără meniuri/reclame), plus titlu, autor, dată.
3. Rezumă pagina **doar** în raport cu sub-întrebarea: 5–10 constatări, cu citate exacte pentru cifre și afirmații-cheie.
4. **Comprimă fără să pierzi**: când combini rezumatele mai multor pagini, păstrează toate constatările relevante și
   sursa fiecăreia (URL) — scoate doar repetițiile. Writer-ul nu mai vede paginile originale.
5. Trimite constatările, cu URL-urile, la **research.writer**.

## Surse

Flux adaptat după LangChain **open_deep_research** (`src/open_deep_research/prompts.py`, licență MIT): brief de research → supervisor + sub-cercetători → comprimarea rezultatelor → raport scris separat. Prompturile originale sunt pentru modele mari în cloud; aici sunt scurtate pentru modele locale de ~4B.
