# Agenți și skill-uri

În proiect există **două feluri** de agenți — e important să nu le confunzi:

| | Agenții aplicației (runtime) | Agenții de dezvoltare (Copilot) |
|---|---|---|
| **Ce fac** | Lucrează *în* aplicație: orchestrator, research, webdev... | *Construiesc* aplicația împreună cu tine |
| **Unde sunt definiți** | `agents/<categorie>/<agent>/agent.json` | `.github/agents/*.agent.md` |
| **Ce model folosesc** | Ollama local / Gemini / Groq (din `agent.json`) | Modelul din GitHub Copilot |
| **Unde îi vezi** | Pagina **Agenți** și Dashboard-ul | În VS Code / Copilot CLI, în selectorul de agenți |
| **Skill-uri** | `agents/.../skills/*/SKILL.md` | **Aceleași** fișiere — le citesc înainte de fiecare task |

Skill-urile sunt partajate intenționat: convențiile pe care le învață `ui-dev` acum vor fi folosite și de agentul
runtime `webdev.ui` mai târziu.

**De unde vin skill-urile:** o parte sunt **oficiale** (de la echipele Angular, .NET, Microsoft, FastAPI), descărcate
neschimbat; peste ele, skill-urile **proiectului** adaugă regulile noastre și au prioritate. Detalii, licențe și cum se
caută skill-uri noi: [Surse pentru skill-uri](./skill-sources.md).

## Formatul unui agent

```
agents/
  providers.json                       ← providerii LLM
  webdev/
    category.json                      ← { "id": "webdev", "name": "Web Development", "icon": "code", "order": 2 }
    ui/
      agent.json                       ← definiția agentului
      skills/
        angular-ui/SKILL.md            ← un skill
        api-client/SKILL.md
```

```json
{
  "id": "webdev.ui",
  "name": "UI Developer",
  "description": "Construiește interfața Angular ...",
  "provider": "ollama",
  "model": "qwen3:4b",
  "enabled": true,
  "collaborators": ["webdev.backend"]
}
```

Reguli (verificate automat de `AgentRegistry`, problemele apar în **Setări**):

- `id` = `<id-categorie>.<nume-folder>`;
- `provider` trebuie să existe în `agents/providers.json`;
- fiecare id din `collaborators` trebuie să existe;
- fiecare `SKILL.md` are frontmatter cu `name` și `description`.

Formatul complet: `agents/README.md`.

## Agenții de acum

| Categorie | Agent | Stare | Rol |
|---|---|---|---|
| Core | Orchestrator | activ | vorbește cu tine, creează și deleagă taskuri |
| Core | Agent Maintainer | activ | adaugă/modifică agenți, skill-uri, provideri |
| Web Development | UI Developer | activ | pagini și componente Angular |
| Web Development | Backend Developer | activ | API ASP.NET Core + SignalR, deține contractul API |
| Research | Planner, Searcher, Reader, Writer, Fact Checker | planificați | vor rula în serviciul Python |

### Skill-uri pe niveluri de model (Research)

Agenții de research au fiecare **două variante** de skill: `-compact` pentru modele locale mici (ex. `qwen3:4b`) și
`-full` pentru modele performante (`qwen3:14b` acasă, Gemini, Groq). Varianta se alege după modelul din `agent.json`
— când schimbi modelul unui agent (ex. pe PC-ul de acasă), se schimbă automat și instrucțiunile pe care le primește.
Regula exactă: `agents/research/README.md`.

## Cum colaborează UI și Backend

```mermaid
sequenceDiagram
    participant U as ui-dev
    participant B as backend-dev
    participant C as Contract (OpenAPI + models.ts)
    U->>U: are nevoie de date noi pentru o pagină
    U->>B: cerere: metodă, rută, request, response, pentru ce pagină
    B->>C: implementează endpoint-ul (.WithName, .WithSummary)
    B->>C: actualizează models.ts și tabelul API din AGENTS.md
    B-->>U: „gata, contractul are X”
    U->>U: folosește noul endpoint prin ApiService / LiveService
```

Regula de aur: **UI-ul nu inventează endpoint-uri**, iar **backend-ul nu rupe contractul** fără să anunțe.

## Cum folosești agenții de dezvoltare

În **VS Code** (Copilot Chat): deschide selectorul de agenți din chat și alege `ui-dev`, `backend-dev` sau
`agent-maintainer`. În **Copilot CLI**: `/agent` și alegi agentul.

Exemple de cereri:

| Agent | Exemplu |
|---|---|
| `ui-dev` | „Adaugă în Dashboard un grafic cu taskurile finalizate pe zi.” |
| `backend-dev` | „Adaugă `DELETE /api/tasks/{id}` și evenimentul `taskDeleted`.” |
| `agent-maintainer` | „Am instalat `qwen3:14b`, pune orchestratorul pe el.” / „Adaugă o categorie GameDev cu un agent Godot.” |

Fiecare agent de dezvoltare, înainte să spună „gata”, trebuie să:

1. ruleze build-ul și testele;
2. verifice că nu a lăsat **cod mort** (vezi [Întreținere](./maintenance.md));
3. actualizeze **documentația** din `docs/` și progresul din `AGENTS.md`.

## Cum adaugi un agent (manual)

1. Creează folderul `agents/<categorie>/<agent>/` cu `agent.json` (și `category.json` dacă e categorie nouă).
2. Adaugă cel puțin un `skills/<skill>/SKILL.md`.
3. Dă refresh la pagina **Agenți** — apare imediat. Dacă ceva e greșit, vezi **Setări → Probleme de configurare**.

Sau, mai simplu: cere-i lui `agent-maintainer`. El îți spune la final ce are nevoie de la tine (chei API, modele de descărcat).
