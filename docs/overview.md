# Prezentare generală

**Project Agents** este o aplicație „all-in-one” în care vorbești (text sau voce) cu un **agent orchestrator**.
Acesta împarte cererea ta în **taskuri** și le trimite unor **subagenți specializați**, grupați pe categorii
(Research, Web Development, mai târziu House, GameDev...). În interfață vezi live ce face fiecare agent.

> Documentația asta e scrisă ca să **înveți** din proiect: fiecare pagină din secțiunea *Codul explicat*
> arată codul real și explică de ce e scris așa. Paginile stau în folderul `docs/` și se actualizează
> odată cu codul (vezi [Documentație și dead code](./maintenance.md)).

## Ce există acum

| Parte | Stare | Unde |
|---|---|---|
| Interfața web (Dashboard, Agenți, Taskuri, Setări, Documentație) | ✅ funcționează | `apps/web` |
| Gateway (API REST + evenimente live SignalR) | ✅ funcționează | `src/Gateway` |
| Definițiile agenților și skill-urile lor | ✅ 9 agenți, 4 activi | `agents` |
| Agenți Copilot care dezvoltă proiectul | ✅ `ui-dev`, `backend-dev`, `agent-maintainer` | `.github/agents` |
| Orchestrator care chiar gândește (LLM) | ⏳ următorul pas | — |
| Voce, Research în Python, desktop, telefon | ⏳ planificate | — |

## Glosar — cuvintele pe care le vei vedea peste tot

| Termen | Ce înseamnă aici |
|---|---|
| **Agent** | Un „angajat” AI cu un rol clar (ex. *UI Developer*). Are un model LLM, skill-uri și colaboratori. |
| **Orchestrator** | Agentul șef: vorbește cu tine, creează taskuri și le dă altor agenți. |
| **Skill** | Un fișier `SKILL.md` cu instrucțiuni pentru o abilitate a agentului (ex. „cum scriu componente Angular”). |
| **Categorie** | Un grup de agenți (Core, Research, Web Development). |
| **Provider** | De unde vine modelul AI: **Ollama** (local, gratuit), **Gemini** sau **Groq** (cloud, free tier). |
| **Task** | O unitate de muncă: titlu, agent, status (`Queued` → `Running` → `Completed`/`Failed`), progres 0–100. |
| **Gateway** | Serverul C# — singurul punct prin care UI-ul vorbește cu restul sistemului. |
| **REST API** | Cereri HTTP clasice (`GET /api/tasks`). Folosite pentru a *citi* și *modifica* date. |
| **SignalR** | Conexiune permanentă (WebSocket) prin care serverul *împinge* evenimente către UI („taskul X s-a schimbat”). |
| **OpenAPI** | Descrierea automată a API-ului (`/openapi/v1.json`) — „contractul” dintre backend și UI. |
| **Proxy de dev** | În dezvoltare, Angular (port 4200) trimite cererile `/api`, `/hubs` și `/docs-content` mai departe la Gateway (port 5113). |

## Harta repo-ului

```
AGENTS.md            ← context pentru agenții AI (progres, decizii, pași următori)
agents/              ← definițiile agenților aplicației (JSON + skill-uri Markdown)
apps/web/            ← aplicația Angular (interfața)
src/Gateway/         ← serverul ASP.NET Core (C#)
tests/Gateway.Tests/ ← testele backend-ului (xUnit)
docs/                ← documentația pe care o citești acum
scripts/start.ps1    ← pornește tot cu o comandă
.github/agents/      ← agenții Copilot care dezvoltă proiectul
```

## De unde continui

1. [Pornirea aplicației](./running.md) — cum o pornești singur.
2. [Cum se leagă totul](./architecture.md) — diagrame.
3. [Backend (C#)](./backend.md) și [Frontend (Angular)](./frontend.md) — codul explicat.
4. [Setup pe un PC nou](./SETUP.md) — când ajungi acasă.
