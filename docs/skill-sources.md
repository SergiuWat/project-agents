# Surse pentru skill-uri

Skill-urile agenților **nu** sunt scrise toate de la zero. Când există un skill bun, întreținut de echipa care face
tehnologia (Angular, .NET, Microsoft, FastAPI), îl folosim pe acela. Peste el, skill-urile proiectului adaugă doar
regulile noastre și spun ce suprascriu.

```mermaid
flowchart LR
    V["Skill oficial (vendor)<br/>ex. angular-developer"] --> A["Agentul<br/>ex. ui-dev"]
    P["Skill al proiectului<br/>ex. angular-ui<br/>(prioritate mai mare)"] --> A
    M["MCP oficial<br/>ex. angular-cli"] -. "la nevoie" .-> A
```

**Regula de prioritate:** skill-ul proiectului → skill-ul oficial → documentația oficială (MCP / site).

## Skill-uri descărcate neschimbat (vendored)

Lista e în `agents/vendor-skills.json`; se descarcă/actualizează cu `scripts/update-skills.ps1`. Fiecare folder are un
`SOURCE.md` (commit exact, dată, licență) și `LICENSE.txt`. **Nu se editează de mână** — scriptul le suprascrie.

| Skill | Agent | Sursă | Licență | Ce acoperă |
|---|---|---|---|---|
| `angular-developer` | `webdev.ui` | `angular/skills` (oficial Angular) | MIT | Angular 22: componente, signals, resource, Signal Forms, DI, routing, testare Vitest, CLI, MCP |
| `dotnet-webapi` | `webdev.backend` | `dotnet/skills` (oficial .NET) | MIT | Minimal APIs, TypedResults, OpenAPI, ProblemDetails |
| `dotnet-ai-technology-selection` | `webdev.backend` | `dotnet/skills` (oficial .NET) | MIT | Microsoft.Extensions.AI, Agent Framework, Ollama |
| `agent-framework-dotnet` | `webdev.backend` | `microsoft/agent-framework` (oficial) | MIT | agenți și workflow-uri multi-agent în C# |
| `dotnet-mcp-builder` | `webdev.backend` | `github/awesome-copilot` | MIT | servere/clienți MCP cu SDK-ul C# 2.x |
| `fastapi` | `webdev.backend` | `fastapi/fastapi` (oficial) | MIT | serviciul Python de research |

Fișiere excluse la descărcare: `tailwind-css.md` și `server-side-rendering.md` din `angular-developer` (folosim
Material, fără SSR); `fastapi-cloud.md` (serviciu plătit).

## Skill-uri ale proiectului

| Skill | Agent | Bazat pe |
|---|---|---|
| `angular-ui` | `webdev.ui` | ghidul oficial Angular (`ng new --ai-config`, `get_best_practices`) + regulile noastre (Material 3, fără sufixe) |
| `api-client` | `webdev.ui` | contractul nostru; regulile SignalR scrise de noi (nu există skill oficial) |
| `angular-testing` | `webdev.ui` | `angular-developer/references/testing-fundamentals.md` + `HttpTestingController` |
| `aspnet-api` | `webdev.backend` | `dotnet-webapi` + ce suprascriem (fără interfață per serviciu, fără Docker) |
| `signalr-hub` | `webdev.backend` | scris de noi (`dotnet-webapi` exclude SignalR) |
| `ai-integration` | `webdev.backend` | skill-urile .NET AI / Agent Framework / MCP + constrângerile noastre (local-first, 4 GB VRAM, fără Azure) |
| `python-service` | `webdev.backend` | skill-ul `fastapi` + uv, fără Docker |
| `api-contract`, `dead-code` | ambii | scrise de noi |
| `skill-sourcing` | `core.maintainer` | procesul descris pe pagina asta |
| `skill-authoring` | `core.maintainer` | adaptat după `awesome-copilot` (agent-skills.instructions, MIT) și `anthropics/skills` skill-creator (Apache-2.0) |
| `research-plan`, `web-search`, `extract-content`, `synthesize-report`, `verify-claims` — câte două variante: `-full` (modele performante) și `-compact` (modele mici, ex. `qwen3:4b`) | `research.*` | `-full`: prompturile LangChain `open_deep_research` (MIT), traduse integral; `-compact`: același flux, scurtat. Regula de alegere: `agents/research/README.md` |
| `skill-research` | `research.planner` | cum face echipa Research căutarea de skill-uri |

## Unelte oficiale pentru agenții de dezvoltare (MCP)

`.vscode/mcp.json` pornește serverul MCP **oficial Angular** din CLI-ul instalat local (`ng mcp`). Agenții Copilot din
VS Code primesc tool-uri ca `get_best_practices` (regulile pentru versiunea instalată) și `search_documentation`
(angular.dev). La prima folosire, VS Code îți cere permisiunea să pornească serverul.

## Ce lipsește (scris de noi până apare ceva oficial)

- **Angular Material 3** (teme, override-uri) — reguli în `angular-ui`.
- **Clientul SignalR JS** și **hub-urile SignalR** — `api-client`, `signalr-hub`.
- **A2A în C#** — `a2aproject/a2a-dotnet` are SDK, dar nu skill; îl vom scrie când implementăm comunicarea cu Research.
- **Modele locale mici** (tool calling pe ~4B) — reguli în `ai-integration`.
- **Electron / PWA** — de căutat când ajungem la desktop / telefon.

## Candidați evaluați, dar nefolosiți (deocamdată)

| Candidat | De ce nu |
|---|---|
| `analogjs/angular-skills` | marcat *deprecated*, trimite la `angular/skills` |
| `awesome-copilot` `aspnet-rest-apis.instructions.md` | tutorial cu controllere, Docker, Application Insights |
| `awesome-copilot` `csharp-mcp-server.instructions.md` | învechit față de SDK-ul MCP 2.x (`dotnet-mcp-builder` e mai nou) |
| `awesome-copilot` `playwright-typescript.instructions.md` | util când adăugăm teste end-to-end |
| `awesome-copilot` `ef-core`, `csharp-xunit` | generice; de reevaluat la SQLite (EF Core) |
| `anthropics/skills` `webapp-testing` | bazat pe Python, nu pe stack-ul nostru |

## Cine caută skill-uri noi

- **Acum**: asistentul AI care dezvoltă proiectul (sesiunea Copilot), după procesul din skill-ul `skill-sourcing`.
- **După ce rulează echipa Research**: `agent-maintainer` trimite cererea la `research.planner` (skill-ul `skill-research`),
  apoi aplică rezultatul.

## Actualizare

```powershell
powershell -ExecutionPolicy Bypass -File scripts/update-skills.ps1            # toate
powershell -ExecutionPolicy Bypass -File scripts/update-skills.ps1 -Only angular
git diff --stat agents/                                                       # vezi ce s-a schimbat
dotnet test                                                                   # verifică frontmatter-ul
```
