---
name: signalr-hub
description: Cum se trimit evenimente live din Gateway către UI prin SignalR (AgentsHub, IHubContext, nume de evenimente, payload-uri). Folosește-l când adaugi sau schimbi un eveniment live. Skill-ul oficial dotnet-webapi exclude explicit SignalR.
---

# SignalR în Gateway (reguli scrise de noi — nu există skill oficial)

- Un singur hub pentru agenți: `Hubs/AgentsHub.cs`, mapat la `AgentsHub.Path` (`/hubs/agents`).
- Numele evenimentelor sunt **constante** în `AgentsHub` (`TaskCreated = "taskCreated"`). Nu scrie string-uri literale
  în endpoint-uri.
- Evenimentele se trimit din endpoint-uri/servicii prin `IHubContext<AgentsHub>`:
  `await hub.Clients.All.SendAsync(AgentsHub.TaskUpdated, task);` — **după** ce starea a fost salvată.
- Payload-ul este același DTO (`record`) ca în răspunsul REST, ca UI-ul să-l trateze identic.
- Enum-urile se serializează ca string și pe SignalR (`AddSignalR().AddJsonProtocol(...)` în `Program.cs`).
- Hub-ul nu conține logică de business. Metode client → server se adaugă doar când e nevoie și se documentează.
- `Clients.All` acum; când apar utilizatori/dispozitive separate, folosește grupuri (`Groups.AddToGroupAsync`).

## Eveniment nou — pași

1. Constantă nouă în `AgentsHub` + comentariu cu payload-ul.
2. `SendAsync` în locul unde se schimbă starea.
3. Actualizează tabelul de evenimente din skill-ul `api-contract`, `AGENTS.md` și `docs/backend.md`.
4. Anunță agentul `webdev.ui` (handler nou în `LiveService`, vezi skill-ul lui `api-client`).
