---
name: aspnet-api
description: Convențiile PROIECTULUI pentru endpoint-uri și servicii în Gateway-ul ASP.NET Core din src/Gateway (au prioritate față de skill-ul oficial dotnet-webapi). Folosește-l pentru orice endpoint, DTO, serviciu sau configurare în backend.
---

# ASP.NET Core API — convențiile proiectului (src/Gateway)

## Ordinea de prioritate

1. **Skill-ul ăsta**.
2. Skill-ul oficial **`dotnet-webapi`** (echipa .NET, `skills/dotnet-webapi/`) — semantica HTTP, OpenAPI, erori.
3. Documentația Microsoft Learn (MCP `https://learn.microsoft.com/api/mcp`, dacă e configurat) pentru API-uri noi.

## Ce preluăm din `dotnet-webapi`

- Un singur stil: **Minimal APIs** (fără controllere).
- Handler-ele întorc `TypedResults` cu tip explicit `Results<T1, T2>` (ex. `Results<Created<AgentTask>, ValidationProblem>`).
- Coduri: POST care creează → **201** + `Location`; DELETE → **204**; validare → **400 ValidationProblem**; inexistent → **404**.
- Fiecare endpoint: `.WithName()` + `.WithSummary()` (și `.WithDescription()` când e nevoie de detalii).
- OpenAPI doar prin `AddOpenApi()` / `MapOpenApi()` — **niciodată** Swashbuckle.
- Erori ca ProblemDetails (RFC 7807): `AddProblemDetails()` + `UseExceptionHandler()`.
- `DateTimeOffset` pentru timp; enum-uri ca string (`JsonStringEnumConverter`).
- Endpoint-urile care fac I/O primesc un `CancellationToken` și îl transmit mai departe.
- `dotnet build` cu **0 warning-uri**.

## Ce suprascriem

| `dotnet-webapi` spune | În proiectul ăsta |
|---|---|
| Interfață pentru fiecare serviciu | Doar când există mai multe implementări sau e nevoie de înlocuire în teste. Altfel clasă concretă cu primary constructor. |
| `sealed record` pentru DTO-uri, folder `Middleware/` | `record` simple în `Models/`; erorile globale prin `UseExceptionHandler()` (fără middleware propriu încă). |
| Fișier `.http` pentru fiecare endpoint | Opțional. Verificarea se face prin teste xUnit și `/openapi/v1.json`. |
| Controllere / containerizare | Nu folosim. Fără Docker (constrângere de licență pe laptopul de firmă). |

## Structura proiectului

- Endpoint-uri grupate pe funcționalitate în `Endpoints/` (`MapGroup` + metodă de extensie `MapXxxEndpoints`).
- Logica în `Services/`, înregistrată în DI în `Program.cs`; endpoint-urile sunt subțiri.
- Rute REST sub `/api/`, hub-uri sub `/hubs/`.
- Orice schimbare de stare relevantă pentru UI se trimite și live (vezi skill-ul `signalr-hub`).
- Secretele se citesc din `IConfiguration` (`Providers:<id>:ApiKey`, setate cu `dotnet user-secrets`), niciodată hardcodate.
- Membrii folosiți doar în clasă sunt `private` (ca analizoarele de dead code să-i poată verifica).

## Teste (xUnit, `tests/Gateway.Tests`)

- Nume: `Metoda_Scenariu_RezultatAșteptat`; structură Arrange / Act / Assert.
- `[Theory]` + `[InlineData]` pentru variații ale aceluiași caz.
- Fișiere/foldere temporare pentru cod care citește de pe disc; curăță în `Dispose()`.
- Rulare: `dotnet test` (oprește Gateway-ul înainte sau folosește `--artifacts-path`).
