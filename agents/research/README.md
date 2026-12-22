# Echipa Research — variante de skill după model

Fiecare agent de research are **două variante** ale skill-ului principal:

| Agent | Modele mici (`-compact`) | Modele performante (`-full`) |
|---|---|---|
| `research.planner` | `research-plan-compact` | `research-plan-full` |
| `research.searcher` | `web-search-compact` | `web-search-full` |
| `research.reader` | `extract-content-compact` | `extract-content-full` |
| `research.writer` | `synthesize-report-compact` | `synthesize-report-full` |
| `research.fact-checker` | `verify-claims-compact` | `verify-claims-full` |

Variantele sunt marcate în frontmatter cu `metadata.model-tier: compact | full`.

## Ce variantă se folosește

Se decide după **modelul** din `agent.json` al agentului:

| Model | Variantă | Exemple |
|---|---|---|
| Local, **≤ 8B** parametri | `compact` | `qwen3:4b` (laptopul de firmă, 4 GB VRAM) |
| Local, **≥ 14B** parametri | `full` | `qwen3:14b`, `gemma4:12b`* (PC acasă, 16 GB VRAM) |
| Cloud | `full` | Gemini, Groq (`llama-3.3-70b-versatile`) |

\* modelele între 8B și 14B: începe cu `full` și treci pe `compact` dacă agentul nu respectă formatul sau bugetele.

**Diferența:** `-full` conține prompturile complete din LangChain *open_deep_research* (clarificare, brief detaliat,
supervisor cu reflecție, comprimare textuală a constatărilor, raport lung cu reguli stricte de citare). `-compact`
păstrează același flux, dar cu instrucțiuni scurte și puțini pași — un model de ~4B se pierde în prompturile lungi.

Echipele pot fi **mixte** (ex. planner și writer pe un model cloud cu `-full`, searcher și reader local cu `-compact`).
Fiecare agent își alege varianta după propriul model.

Când serviciul Python (`services/research`) va fi implementat, va încărca **doar** varianta potrivită în promptul
fiecărui agent (nu amândouă). Skill-ul `skill-research` al planner-ului nu are variante.
