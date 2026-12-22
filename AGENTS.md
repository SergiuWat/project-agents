# AGENTS.md — Context pentru agenții AI care lucrează pe acest proiect

> Citește acest fișier ÎNAINTE de orice task. Actualizează secțiunile **Progres** și **Următorii pași** la finalul fiecărei sesiuni de lucru.

## Reguli pentru orice agent care modifică codul

1. **Documentația se actualizează odată cu codul.** Paginile din `docs/` (afișate în aplicație la *Documentație*)
   explică codul actual: `docs/backend.md`, `docs/frontend.md`, `docs/architecture.md` (diagrame Mermaid),
   `docs/running.md`, `docs/SETUP.md`, `docs/agents.md`. Pagină nouă → adaug-o în `docs/index.json`. Detalii: `docs/maintenance.md`.
2. **Fără cod mort.** Înainte de „gata”: `dotnet build` cu 0 warning-uri (analizoare IDE0005/0051/0052/0059/0060),
   `npm run deadcode` (knip) fără rezultate în `apps/web`, plus verificare manuală a membrilor publici.
3. **Verificare:** `dotnet test` (include `DocsTests`) și `npx ng test --watch=false` + `npx ng build` în `apps/web`.
4. **Skill-uri: întâi caută, apoi scrie.** Pentru orice tehnologie nouă sau skill nou se caută mai întâi skill-uri
   oficiale/publice (procesul: `agents/core/maintainer/skills/skill-sourcing/SKILL.md`, catalogul: `docs/skill-sources.md`).
   Skill-urile oficiale se descarcă neschimbat (`agents/vendor-skills.json` + `scripts/update-skills.ps1`) și **nu se
   editează**; skill-urile proiectului au prioritate și spun ce suprascriu. Cercetarea o face **acum asistentul AI de
   dezvoltare**; după ce echipa Research rulează, o face **echipa Research** (`research.planner` → skill `skill-research`).

## Viziune

O aplicație „all-in-one” controlată prin **voce și text**. Un **agent orchestrator** discută cu utilizatorul, împarte munca în taskuri, le trimite la **subagenți specializați** (grupați pe categorii) și anunță utilizatorul când taskurile sunt gata.

- Categorii planificate: **Research**, **WebDev**, **House** (Home Assistant), **GameDev** și altele adăugate ulterior.
- Fiecare subagent are propriul folder cu **skills** (format Agent Skills: `skills/<nume>/SKILL.md`).
- Subagenții pot folosi provideri LLM diferiți: Gemini, OpenAI, modele locale prin Ollama.
- Interfețe: web (prima), desktop, telefon (testat pe telefonul personal al utilizatorului).
- Dashboard-ul arată categoriile de agenți și la ce lucrează fiecare agent în timp real.

## Constrângeri importante

- Se lucrează pe un **laptop de firmă** (Windows, 32 GB RAM, NVIDIA RTX A2000 Laptop):
  - Doar unelte **gratuite**, preferabil fără drepturi de admin.
  - **Fără Docker Desktop** (licența e plătită pentru firme mari). Pentru început folosim SQLite, fără Redis.
  - **Nu se trimit date sau cod ale firmei** către API-uri free-tier (ex. Gemini free tier poate folosi datele pentru antrenare).
- Comunicarea cu utilizatorul se face în limba română.

## Scope-ul fazei 1

1. **Orchestrator**: primește cereri (text + voce), deleagă și raportează statusul.
2. **Research**: echipă de agenți (planner, searcher, reader, writer, fact-checker).
3. **WebDev**: 2 subagenți, **UI** și **Backend**, care colaborează printr-un **contract API** (OpenAPI) ca într-o echipă reală.
4. **Voce**: speech-to-text local (Whisper.net), text-to-speech în browser.
5. **UI web** + **desktop app**. Telefonul vine ulterior.

Amânate: House / Home Assistant, GameDev, aplicația nativă de telefon.

## Arhitectură: poliglotă (C# core + servicii Python unde e mai bine)

Fiecare categorie de agenți este un **serviciu separat**, scris în limbajul cel mai potrivit.
Serviciile comunică prin protocoale standard, independente de limbaj:

- **A2A (Agent2Agent)**: orchestrator ↔ servicii de agenți. Fiecare serviciu expune un „Agent Card” (ce știe să facă) și primește taskuri cu status/stream.
- **MCP (Model Context Protocol)**: agenți ↔ tool-uri (search, filesystem, Home Assistant etc.).
- **SignalR**: Gateway ↔ UI (web/desktop/telefon) pentru evenimente live.
- **OpenAPI**: contract HTTP între Gateway și UI (client TypeScript generat).

Regulă: un serviciu nou se integrează doar prin A2A/MCP; orchestratorul nu depinde de limbajul serviciului.

## Stack tehnic (PROPUS — în curs de confirmare cu utilizatorul)

| Serviciu | Limbaj | Tehnologie |
|---|---|---|
| Gateway + Orchestrator | C# (.NET 10) | ASP.NET Core, SignalR, Microsoft Agent Framework, Microsoft.Extensions.AI, EF Core + SQLite |
| Voce (STT) | C# | Whisper.net (whisper.cpp, CUDA) — TTS: `speechSynthesis` în browser |
| Research | Python 3.11 | FastAPI/A2A SDK, LiteLLM, `ddgs`, `trafilatura`, `httpx`; pachete cu `uv` |
| WebDev (UI + Backend agents) | C# | Microsoft Agent Framework; generează cod Angular/ASP.NET Core |
| Frontend | TypeScript | Angular 22 + Angular Material (M3, light/dark automat), PWA |
| Desktop | TypeScript | Electron peste aplicația Angular |
| Telefon | TypeScript | PWA întâi, apoi Capacitor |
| LLM | — | Ollama local: `qwen3:4b` (încape în 4 GB VRAM, suportă tools); Gemini API free, Groq free pentru taskuri grele |

Orchestrare locală: **.NET Aspire** pornește toate serviciile (inclusiv cele Python) fără Docker.

## Structura (✅ = există)

```
AGENTS.md                 ✅ acest fișier
docs/                     ✅ documentația (servită de Gateway la /docs-content, afișată în pagina Documentație)
  index.json              ✅   cuprinsul (categorii → pagini)
  overview, running, SETUP, architecture, backend, frontend, agents, maintenance (.md) ✅
scripts/start.ps1         ✅ pornește Gateway + Web în două ferestre
scripts/update-skills.ps1 ✅ descarcă skill-urile oficiale din agents/vendor-skills.json
.vscode/mcp.json          ✅ server MCP oficial Angular pentru agenții Copilot
.vscode/tasks.json        ✅ task-ul „Pornește tot”
Directory.Build.props + .editorconfig ✅ analizoare de dead code la `dotnet build`
nuget.config              ✅ feed NuGet propriu (doar nuget.org, ignoră feed-urile firmei)
.github/agents/           ✅ agenți custom Copilot pentru DEZVOLTAREA proiectului:
  ui-dev.agent.md         ✅   UI Developer      → citește agents/webdev/ui/skills
  backend-dev.agent.md    ✅   Backend Developer → citește agents/webdev/backend/skills
  agent-maintainer.agent.md ✅ Maintainer        → citește agents/core/maintainer/skills
agents/                   ✅ definiții agenți + skills (format: agents/README.md)
  providers.json          ✅ Ollama, Gemini, Groq
  core/{orchestrator,maintainer}/          ✅
  research/{planner,searcher,reader,writer,fact-checker}/  ✅ (enabled: false până la serviciul Python)
  webdev/{ui,backend}/    ✅
src/
  Gateway/                ✅ ASP.NET Core .NET 10: REST /api, SignalR /hubs/agents, OpenAPI /openapi/v1.json
  AppHost/                ⏳ .NET Aspire (când apare serviciul Python)
tests/Gateway.Tests/      ✅ xUnit
services/research/        ⏳ Python (A2A server)
apps/
  web/                    ✅ Angular: Dashboard, Orchestrator (placeholder), Agenți, Agent, Taskuri, Documentație, Setări
  desktop/                ⏳ Electron
```

## API-ul Gateway (contract curent)

| Metodă | Rută | Descriere |
|---|---|---|
| GET | `/api/categories` | categorii + agenți (skills, stare Idle/Busy/Disabled) + `issues` de configurare |
| GET | `/api/agents/{id}` | un agent |
| GET | `/api/providers` | provideri: secrete lipsă, Ollama pornit + modele instalate |
| GET/POST | `/api/tasks` | listă / creare task (validează agentul) |
| PATCH | `/api/tasks/{id}` | status / progres / mesaj (folosit de agenți) |
| SignalR | `/hubs/agents` | evenimente `taskCreated`, `taskUpdated` |
| GET | `/docs-content/{fișier}` | fișierele `.md`/`.json` din `docs/` (fără cache; alte extensii → 404) |

Taskurile sunt **în memorie** (se pierd la restart) — SQLite urmează.

## Progres

- [x] Discuție de fezabilitate și arhitectură
- [x] Creat `AGENTS.md`
- [x] Stack confirmat: Angular + C# (+ Python pentru research)
- [x] Instalat: Angular CLI, `uv` 0.14 (`%USERPROFILE%\.local\bin`), Ollama 0.40 (`%LOCALAPPDATA%\Programs\Ollama`), model `qwen3:4b`, Node 22 **x64** portabil (`%LOCALAPPDATA%\Programs\node-x64`)
- [ ] ffmpeg (opțional, amânat)
- [x] Gateway C#: registru agenți din `agents/`, taskuri, SignalR, status provideri — 4 teste xUnit
- [x] Web Angular: Dashboard live, Agenți, detaliu agent, Taskuri (cu simulare progres), Setări, Orchestrator (placeholder); responsive (meniu glisant pe telefon) — 3 teste
- [x] Agenți Copilot de dezvoltare: `ui-dev`, `backend-dev`, `agent-maintainer` (`.github/agents/`)
- [x] `docs/SETUP.md` pentru mutarea pe PC-ul de acasă (RTX 5070 Ti 16 GB)
- [x] Pagina **Documentație** în UI: Markdown (marked + highlight.js) + diagrame Mermaid (lazy); 8 pagini care explică codul C#/Angular, pornirea, setup-ul și arhitectura
- [x] Pornire fără asistent: `scripts/start.ps1` + task VS Code „Pornește tot”
- [x] Dead code: analizoare .NET la build, `noUnused*` în TypeScript, `knip` (`npm run deadcode`); skill `dead-code` pentru `ui-dev` și `backend-dev`; curățat `public partial class Program` și membri publici folosiți doar intern
- [x] `DocsTests`: toate paginile sunt în `index.json`, căile din documentație există — 6 teste backend, 6 teste frontend
- [x] Skill-uri oficiale descărcate (vendored, MIT): `angular-developer` (Angular), `dotnet-webapi` + `technology-selection` (.NET), `agent-framework-builder-dotnet` (Microsoft), `dotnet-mcp-builder` (awesome-copilot), `fastapi` (FastAPI); skill-uri proprii rescrise cu „Ordinea de prioritate / Ce suprascriem”; skill-uri noi: `angular-testing`, `signalr-hub`, `ai-integration`, `python-service`, `skill-sourcing`, `skill-authoring`, `skill-research`; research pe fluxul open_deep_research
- [x] Research: câte două variante de skill per agent — `-full` (prompturile open_deep_research complete, pentru modele ≥ 14B / cloud) și `-compact` (pentru `qwen3:4b`); regula de alegere în `agents/research/README.md`
- [x] MCP oficial Angular (`ng mcp`) în `.vscode/mcp.json`; frontmatter-ul skill-urilor citit cu YamlDotNet

## Mediu de dezvoltare (verificat)

- Windows, 32 GB RAM, NVIDIA RTX A2000 Laptop **4 GB VRAM** → modele locale max ~4B parametri pe GPU; modelele mai mari merg pe CPU (lent).
- PC acasă (țintă): RTX 5070 Ti **16 GB VRAM**, Ryzen 7 7800X3D, 32 GB RAM → modele până la ~14B (`qwen3:14b`, `gemma4:12b`).
- .NET SDK 9 + 10, Python 3.11, git.
- **Node de sistem e pe 32 de biți** (`C:\Program Files (x86)\nodejs`) → Angular nu compilează cu el. Se folosește Node x64 portabil; terminalele VS Code îl pun automat în PATH (`.vscode/settings.json`).
- NuGet și npm globale sunt setate pe Artifactory-ul firmei → repo-ul are `nuget.config` și `apps/web/.npmrc` proprii (registry-uri publice), ca să meargă și acasă.
- `winget` nu funcționează (politică firmă) → se folosesc installere oficiale per-user.
- Ollama Local = gratuit. **Nu** folosim Ollama Cloud (plătit per token).

## Următorii pași

1. **Orchestrator real**: chat text în pagina Orchestrator → Gateway → Ollama (`qwen3:4b`) cu tool-uri `create_task` / `list_agents` (Microsoft.Extensions.AI).
2. **Voce**: microfon în browser → Whisper.net în Gateway → text către orchestrator; răspuns cu `speechSynthesis`.
3. **Persistență**: SQLite (EF Core) pentru taskuri și istoricul chat-ului.
4. **Research**: serviciul Python (`services/research`) + .NET Aspire AppHost; apoi `enabled: true` pentru agenții research. Serviciul încarcă varianta de skill `-compact`/`-full` după modelul fiecărui agent (`agents/research/README.md`).
5. **Desktop**: Electron peste `apps/web`. **Telefon**: PWA (`ng add @angular/pwa`), testare pe rețeaua locală.
6. Utilizatorul obține chei API gratuite: Gemini (Google AI Studio), Groq — opțional.

## Jurnal de decizii

- **2026-12-22**: Faza 1 = orchestrator + research + webdev + voce + web + desktop. House și telefon amânate.
- **2026-12-22**: Frontend Angular, backend principal C#. Arhitectură poliglotă: servicii în Python acolo unde ecosistemul e mai bun (ex. Research cu `trafilatura`). Comunicare prin A2A + MCP.
- **2026-12-22**: Fără Docker Desktop (constrângere licență firmă). SQLite în loc de Postgres/Redis pentru început.
- **2026-12-22**: Agenții care DEZVOLTĂ proiectul sunt agenți custom Copilot (`.github/agents/`); skill-urile lor stau în `agents/<categorie>/<agent>/skills/` — aceleași fișiere vor fi folosite de agenții runtime ai aplicației.
- **2026-12-22**: Agenții se definesc în fișiere (`agents/**/agent.json`), citite de Gateway la fiecare cerere → maintainer-ul îi poate edita fără restart.
- **2026-12-22**: Componente UI: Angular Material (nu PrimeNG). .NET Aspire amânat până apare serviciul Python.
- **2026-12-22**: Documentația stă în `docs/` (Markdown, sursă unică, citibilă și pe GitHub) și e servită de Gateway, nu copiată în build-ul Angular (Angular nu permite assets din afara `apps/web`). Diagrame în Mermaid.
- **2026-12-22**: Skill-urile oficiale ale vendorilor se descarcă neschimbat (pin pe commit, cu licență), nu se copiază/rescriu; regulile proiectului stau în skill-uri proprii cu prioritate. Până la echipa Research, cercetarea de skill-uri o face asistentul AI de dezvoltare.
