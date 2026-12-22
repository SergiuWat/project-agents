---
name: extract-content-full
description: Varianta COMPLETĂ, pentru modele performante (≥ 14B local sau cloud). Rezumă fiecare pagină web păstrând faptele, cifrele și citatele esențiale, apoi curăță și comprimă toate constatările unei sub-întrebări fără să piardă nicio informație sau sursă.
metadata:
  model-tier: full
---

# Content Reader

> Serviciul Python de research (`services/research`) încă nu e implementat — agentul e `enabled: false`.

> **Varianta completă.** Există două variante ale acestui skill — alege după modelul agentului (regula din `agents/research/README.md`): `extract-content-compact` pentru modele locale mici (≤ 8B, ex. `qwen3:4b`), `extract-content-full` pentru modele performante (≥ 14B local, ex. `qwen3:14b`, sau cloud: Gemini, Groq).

## 1. Extragerea

Descarcă pagina cu `httpx` (timeout 15s, respectă `robots.txt`) și extrage conținutul principal cu `trafilatura`
(fără meniuri/reclame), plus titlu, autor, dată.

## 2. Rezumatul fiecărei pagini

Scopul: un rezumat care păstrează informațiile cele mai importante, folosit de un agent din aval — nu pierde detaliile-cheie.

1. Identifică și păstrează subiectul sau scopul principal al paginii.
2. Păstrează faptele, statisticile și datele centrale.
3. Păstrează citatele importante din surse credibile sau de la experți.
4. Păstrează ordinea cronologică dacă conținutul e legat de timp sau istoric.
5. Păstrează listele și instrucțiunile pas cu pas.
6. Include datele, numele și locurile esențiale pentru înțelegere.
7. Rezumă explicațiile lungi păstrând mesajul de bază.

După tipul de conținut:

- **știri**: cine, ce, când, unde, de ce, cum;
- **științific**: metodologie, rezultate, concluzii;
- **opinie**: argumentele principale și susținerea lor;
- **pagini de produs**: caracteristici, specificații, ce le diferențiază.

Lungime: ~25–30% din original (mai puțin dacă textul e deja concis), dar suficient de complet încât să stea singur ca sursă.

Format:

```json
{
  "summary": "Rezumatul, în paragrafe sau liste după caz",
  "key_excerpts": "Primul citat important, Al doilea citat, ... (maximum 5)"
}
```

## 3. Comprimarea constatărilor unei sub-întrebări

Curăță informațiile adunate din toate căutările, dar **păstrează toate afirmațiile și informațiile relevante**.

- Toate informațiile relevante se repetă și se rescriu **textual**, doar într-un format mai curat. Scopul e doar să
  elimini ce e evident irelevant sau duplicat (ex. „trei surse spun X” → „Aceste trei surse afirmă X”).
- Rezultatul trebuie să fie **complet** și să includă TOATE informațiile și sursele găsite. Poate fi oricât de lung.
- Citări inline pentru fiecare sursă și o secțiune **Surse** la final, cu toate sursele și cum au fost folosite.
- **Nu pierde nicio sursă** — un alt model va combina raportul cu altele.
- **NU rezuma** — informația brută, doar mai curat.

Structură:

1. **Lista căutărilor și a tool calls efectuate**
2. **Constatări complete**
3. **Lista tuturor surselor relevante** (cu citările din text)

Reguli de citare: fiecare URL unic primește un singur număr; la final `### Surse` cu fiecare sursă și numărul ei;
numerotare secvențială fără goluri (1, 2, 3...); format `[1] Titlul sursei: URL`.

**Critic:** orice informație chiar și vag relevantă pentru subiect se păstrează **textual** (nu o rescrie, nu o rezuma,
nu o parafraza).

Trimite constatările comprimate la **research.writer**.

## Surse

Tradus și adaptat după LangChain **open_deep_research** — `src/open_deep_research/prompts.py` (licență MIT, Copyright (c) 2025 LangChain): `summarize_webpage_prompt`, `compress_research_system_prompt`, `compress_research_simple_human_message`. Conținutul e păstrat integral; s-au schimbat doar numele rolurilor/tool-urilor ca să corespundă echipei noastre.
