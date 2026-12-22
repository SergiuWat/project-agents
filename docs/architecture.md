# Cum se leagă totul

Pagina asta arată, cu diagrame, cum comunică părțile aplicației. Diagramele sunt scrise în
[Mermaid](https://mermaid.js.org) direct în Markdown, deci se actualizează odată cu textul.

## 1. Imaginea de ansamblu (acum)

```mermaid
flowchart TB
    subgraph Browser["Browser (telefon / PC)"]
        UI["Aplicația Angular<br/>apps/web"]
    end

    subgraph Dev["ng serve :4200"]
        Proxy["Proxy de dev<br/>proxy.conf.json"]
    end

    subgraph GW["Gateway C# :5113 — src/Gateway"]
        REST["REST API<br/>/api/*"]
        Hub["SignalR Hub<br/>/hubs/agents"]
        Docs["Fișiere statice<br/>/docs-content"]
        Registry["AgentRegistry"]
        Store["TaskStore<br/>(în memorie)"]
        Probe["ProviderStatusService"]
    end

    AgentsFolder[("agents/<br/>agent.json + SKILL.md")]
    DocsFolder[("docs/<br/>*.md")]
    Ollama["Ollama :11434<br/>qwen3:4b"]

    UI -- "HTTP /api, /docs-content" --> Proxy
    UI <-. "WebSocket /hubs" .-> Proxy
    Proxy --> REST
    Proxy -.-> Hub
    Proxy --> Docs
    REST --> Registry
    REST --> Store
    REST --> Probe
    REST -- "trimite evenimente" --> Hub
    Registry -- "citește la fiecare cerere" --> AgentsFolder
    Docs --> DocsFolder
    Probe -- "GET /api/tags" --> Ollama
```

**De reținut:**

- UI-ul nu vorbește niciodată direct cu Ollama sau cu fișierele — doar cu **Gateway-ul**.
- În dezvoltare, browserul vede un singur server (`:4200`); proxy-ul trimite cererile mai departe la `:5113`.
  Așa nu avem probleme de CORS și codul Angular folosește URL-uri relative (`/api/tasks`).
- Linia punctată = conexiune **permanentă** (WebSocket). Linia plină = cerere HTTP obișnuită.

## 2. Ce se întâmplă când pornește aplicația

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as App (app.ts)
    participant L as LiveService
    participant G as Gateway

    B->>A: încarcă index.html + main.js
    A->>L: ngOnInit() → live.start()
    par în paralel
        L->>G: GET /api/categories
        L->>G: GET /api/tasks
    end
    G-->>L: CatalogResponse + AgentTask[]
    L->>L: catalog.set(...), tasks.set(...)
    Note over A,L: semnalele se schimbă →<br/>Dashboard-ul se redesenează singur
    L->>G: conectare WebSocket /hubs/agents
    G-->>L: conectat
    L->>L: connection.set('connected') → punct verde
```

## 3. Ce se întâmplă când creezi un task

Acesta e cel mai important flux — arată de ce toate taburile deschise se actualizează instant.

```mermaid
sequenceDiagram
    autonumber
    participant T as Pagina Taskuri
    participant L as LiveService
    participant E as TaskEndpoints.cs
    participant R as AgentRegistry
    participant S as TaskStore
    participant H as AgentsHub
    participant O as Alte taburi / dispozitive

    T->>L: createTask({title, agentId})
    L->>E: POST /api/tasks
    E->>R: Load() — agentul există și e enabled?
    alt invalid
        E-->>L: 400 ValidationProblem
        L-->>T: mesaj de eroare sub formular
    else valid
        E->>S: Create(request)
        S-->>E: AgentTask (status Queued)
        E->>H: Clients.All.SendAsync("taskCreated", task)
        H-->>O: taskCreated
        H-->>L: taskCreated
        E-->>L: 201 Created + task
        L->>L: upsertTask(task) — ignoră copia mai veche
        L->>E: GET /api/categories (starea agenților)
    end
```

Același lucru se întâmplă la `PATCH /api/tasks/{id}` (eveniment `taskUpdated`). Starea agentului
(**Liber / Ocupat**) nu e salvată nicăieri — e **calculată** din taskuri (vezi diagrama 5).

## 4. Ciclul de viață al unui task

```mermaid
stateDiagram-v2
    [*] --> Queued: POST /api/tasks
    Queued --> Running: agentul începe
    Running --> Running: progres 0..100
    Running --> Completed: gata (progres forțat la 100)
    Running --> Failed: eroare
    Queued --> Cancelled
    Running --> Cancelled
    Completed --> [*]
    Failed --> [*]
    Cancelled --> [*]
```

> Momentan serverul nu impune tranzițiile (poți trece din orice status în orice status prin `PATCH`).
> Diagrama arată fluxul *intenționat*, folosit de butoanele din pagina Taskuri.

## 5. Cum se construiește lista de agenți (`GET /api/categories`)

```mermaid
flowchart TD
    Req["GET /api/categories"] --> Load["AgentRegistry.Load()"]
    Load --> P["citește providers.json"]
    Load --> C["pentru fiecare folder cu category.json"]
    C --> A["pentru fiecare subfolder cu agent.json"]
    A --> V{"valid?"}
    V -- "JSON stricat, id greșit,<br/>provider inexistent" --> I["adaugă în issues[]<br/>(nu oprește încărcarea)"]
    V -- da --> SK["citește skills/*/SKILL.md<br/>(frontmatter name + description)"]
    SK --> Content["RegistryContent"]
    I --> Content
    Content --> Build["CatalogBuilder.Build(registry, tasks)"]
    Tasks["TaskStore.All()"] --> Build
    Build --> St{"starea agentului"}
    St -- "enabled = false" --> D["Disabled (Planificat)"]
    St -- "are task Running" --> Bu["Busy (Ocupat)"]
    St -- altfel --> Id["Idle (Liber)"]
    D --> Resp["CatalogResponse JSON"]
    Bu --> Resp
    Id --> Resp
```

Fișierele sunt citite **la fiecare cerere**, deci dacă agentul `agent-maintainer` adaugă un agent nou,
acesta apare după un simplu refresh — fără repornirea serverului.

## 6. Unde vrem să ajungem (planificat)

```mermaid
flowchart LR
    You(("Tu<br/>voce / text")) --> UI["Web / Desktop (Electron) / Telefon (PWA)"]
    UI <--> GW["Gateway + Orchestrator (C#)"]
    GW -- "Whisper.net" --> STT["Speech-to-text local"]
    GW -- "Microsoft.Extensions.AI" --> LLM["Ollama / Gemini / Groq"]
    GW -- "A2A" --> Research["Research (Python)<br/>planner, searcher, reader,<br/>writer, fact-checker"]
    GW -- "A2A" --> WebDev["WebDev<br/>UI + Backend"]
    GW -- "A2A" --> House["House (mai târziu)<br/>Home Assistant"]
    Research -- "MCP" --> Tools["Tool-uri: căutare web,<br/>fișiere, ..."]
    GW --> DB[("SQLite")]
```

- **A2A** (Agent2Agent) — protocolul prin care orchestratorul dă taskuri serviciilor de agenți, indiferent de limbaj.
- **MCP** (Model Context Protocol) — protocolul prin care agenții folosesc tool-uri.
- Detalii și decizii: `AGENTS.md`.
