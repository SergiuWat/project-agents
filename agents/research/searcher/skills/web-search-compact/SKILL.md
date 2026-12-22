---
name: web-search-compact
description: Varianta COMPACTĂ, pentru modele locale mici (≤ 8B, ex. qwen3:4b). Caută pe web pentru o sub-întrebare (DuckDuckGo prin ddgs, opțional Tavily) și returnează URL-uri relevante și diverse, respectând bugetul de căutări. Folosește-l pentru orice căutare web.
metadata:
  model-tier: compact
---

# Web Searcher

> Serviciul Python de research (`services/research`) încă nu e implementat — agentul e `enabled: false`.

> **Varianta compactă.** Există două variante ale acestui skill — alege după modelul agentului (regula din `agents/research/README.md`): `web-search-compact` pentru modele locale mici (≤ 8B, ex. `qwen3:4b`), `web-search-full` pentru modele performante (≥ 14B local, ex. `qwen3:14b`, sau cloud: Gemini, Groq).

1. Începe cu o căutare **largă**, apoi îngustează pe baza a ceea ce lipsește (`ddgs`; Tavily dacă există
   `Providers:tavily:ApiKey`).
2. După **fiecare** căutare, reflectă pe scurt: ce am aflat? ce lipsește? mai merită o căutare?
3. **Oprește-te** când: ai cel puțin 3 surse bune care răspund la sub-întrebare, SAU ultimele 2 căutări au adus
   rezultate repetate, SAU ai atins bugetul primit de la planner.
4. Elimină duplicatele și sursele slabe (ferme de conținut, SEO spam); preferă sursele oficiale/primare.
5. Păstrează max. 5 URL-uri per sub-întrebare, fiecare cu titlu și motivul alegerii.
6. Trimite lista la **research.reader**.

## Surse

Flux adaptat după LangChain **open_deep_research** (`src/open_deep_research/prompts.py`, licență MIT): brief de research → supervisor + sub-cercetători → comprimarea rezultatelor → raport scris separat. Prompturile originale sunt pentru modele mari în cloud; aici sunt scurtate pentru modele locale de ~4B.
