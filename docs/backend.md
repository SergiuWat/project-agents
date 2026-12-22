# Backend (C# / ASP.NET Core)

Backend-ul este proiectul `src/Gateway` (.NET 10). E un server web care:

1. citește definițiile agenților din `agents/`;
2. ține lista de taskuri (deocamdată în memorie);
3. expune un **API REST** (`/api/...`) și un **hub SignalR** (`/hubs/agents`) pentru evenimente live;
4. servește documentația (`/docs-content`).

## Structura proiectului

```
src/Gateway/
  Program.cs                   ← punctul de pornire: configurare + rute
  Models/                      ← tipurile de date (record-uri) trimise ca JSON
    AgentModels.cs             ← categorii, agenți, skill-uri, starea agentului
    TaskModels.cs              ← AgentTask + request-urile de creare/actualizare
    ProviderModels.cs          ← providerii LLM și starea lor
  Services/                    ← logica
    AgentRegistry.cs           ← citește folderul agents/
    CatalogBuilder.cs          ← combină agenții cu taskurile → stare Idle/Busy/Disabled
    TaskStore.cs               ← taskurile, în memorie, thread-safe
    ProviderStatusService.cs   ← verifică cheile API și dacă Ollama rulează
  Endpoints/                   ← rutele HTTP, grupate pe funcționalitate
    CatalogEndpoints.cs        ← /api/categories, /api/agents/{id}, /api/providers
    TaskEndpoints.cs           ← /api/tasks
    DocsEndpoints.cs           ← /docs-content (fișierele din docs/)
  Hubs/AgentsHub.cs            ← hub-ul SignalR
  Properties/launchSettings.json ← portul 5113 și mediul Development
  appsettings.json             ← configurare (fără secrete!)
tests/Gateway.Tests/           ← teste xUnit
```

Regula de organizare: **endpoint-urile sunt subțiri** (validează și răspund), **logica stă în servicii**.

---

## Concepte C# folosite în proiect (mini-curs)

Dacă vii din alt limbaj, astea sunt construcțiile pe care le vei vedea des:

| Construcție | Exemplu din proiect | Ce înseamnă |
|---|---|---|
| `record` | `public record SkillInfo(string Name, string Description, string Path);` | Clasă de date *imutabilă*, cu constructor, egalitate pe valori și `ToString` generate automat. |
| `with` | `current with { Status = status }` | Creează o **copie** a unui record cu câteva câmpuri schimbate (originalul rămâne neatins). |
| Primary constructor | `public class TaskStore(TimeProvider time)` | Parametrii constructorului sunt disponibili în toată clasa — nu mai scrii câmpuri + constructor. |
| Nullable `?` | `string? Description`, `Guid? CurrentTaskId` | Valoarea poate fi `null`. Compilatorul te avertizează dacă o folosești fără să verifici. |
| `??` și `??=` | `request.Status ?? current.Status` | „Folosește valoarea din stânga, iar dacă e `null`, pe cea din dreapta.” |
| Collection expressions | `return [];`, `["Titlul este obligatoriu."]` | Sintaxă scurtă pentru liste/array-uri. |
| LINQ | `tasks.Where(t => ...).GroupBy(...).ToDictionary(...)` | Operații pe colecții, ca `filter/map/reduce` din JavaScript. |
| Pattern matching | `request.Progress is < 0 or > 100`, `agent is null` | Verificări expresive pe valori și tipuri. |
| `async` / `await` | `await hub.Clients.All.SendAsync(...)` | Cod asincron (nu blochează firul de execuție cât așteaptă rețeaua). |
| Extension methods | `app.MapTaskEndpoints()` | Metode statice care „se lipesc” de un tip existent (`this IEndpointRouteBuilder app`). |
| Raw string literals | `"""{ "id": "core" }"""` (în teste) | String-uri pe mai multe linii, fără escape pentru ghilimele. |

---

## `Program.cs` — pornirea serverului

Fișierul are două faze: **configurarea serviciilor** (`builder.Services...`) și **configurarea pipeline-ului HTTP**
(`app.Use...` / `app.Map...`).

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();                       // generează /openapi/v1.json din cod
builder.Services.AddProblemDetails();                // erori în format standard (RFC 7807)
builder.Services.ConfigureHttpJsonOptions(o =>       // enum-urile devin "Running", nu 1
    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddSignalR().AddJsonProtocol(o =>   // la fel și pentru evenimentele SignalR
    o.PayloadSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddHttpClient("probe", c => c.Timeout = TimeSpan.FromSeconds(2));
```

### Dependency Injection (DI)

```csharp
builder.Services.AddSingleton(new AgentRegistry(agentsRoot));
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<TaskStore>();
builder.Services.AddSingleton<ProviderStatusService>();
```

DI înseamnă: **nu creezi tu obiectele**, le *ceri*. Le înregistrezi o dată aici, iar ASP.NET Core le dă
automat oricui le cere în constructor sau ca parametru de endpoint. De exemplu `TaskStore` cere un
`TimeProvider` în constructor — containerul îl găsește și i-l dă.

- **Singleton** = un singur obiect pentru toată durata aplicației. Potrivit pentru `TaskStore`, care *trebuie*
  să fie același pentru toate cererile (altfel fiecare cerere ar vedea altă listă de taskuri).
- De ce `TimeProvider` în loc de `DateTime.Now`? Ca în teste să putem „controla timpul”.

### Pipeline-ul HTTP

```csharp
var app = builder.Build();

app.UseExceptionHandler();   // orice excepție → răspuns 500 curat (ProblemDetails)
app.MapDocs(docsRoot);       // /docs-content/* → fișierele din docs/

if (app.Environment.IsDevelopment())
    app.MapOpenApi();        // /openapi/v1.json doar în dezvoltare

app.MapGet("/api/health", () => TypedResults.Ok(new { status = "ok" }));
app.MapCatalogEndpoints();
app.MapTaskEndpoints();
app.MapHub<AgentsHub>(AgentsHub.Path);

app.Run();                   // pornește serverul și blochează până la Ctrl+C
```

`Use...` adaugă **middleware** (cod care rulează pentru fiecare cerere, în ordine), `Map...` adaugă **rute**.

### Configurare și secrete

`builder.Configuration["AgentsRoot"]` citește din, în ordine: `appsettings.json`, `appsettings.Development.json`,
**user-secrets** (doar în Development), variabile de mediu, argumente din linia de comandă. Ultima sursă câștigă.
Cheile API se pun cu `dotnet user-secrets set "Providers:gemini:ApiKey" "..." --project src/Gateway` — sunt
salvate în profilul tău Windows, **nu** în repo.

---

## `AgentRegistry` — citirea folderului `agents/`

Fișier: `src/Gateway/Services/AgentRegistry.cs`. Metoda principală este `Load()`.

```csharp
public RegistryContent Load()
{
    var issues = new List<string>();
    // ...
    var providers = LoadProviders(issues);
    foreach (var categoryDir in Directory.EnumerateDirectories(Root).Order())
    {
        var category = ReadJson<CategoryDefinition>(categoryFile, issues);
        if (category is null) continue;            // fișier stricat → sărim peste, dar am notat problema

        foreach (var agentDir in Directory.EnumerateDirectories(categoryDir).Order())
        {
            var agent = ReadJson<AgentDefinition>(agentFile, issues);
            // validări: id-ul = "<categorie>.<folder>", providerul există
            agents.Add(new LoadedAgent(agent, LoadSkills(agentDir, issues)));
        }
    }
    // la final: verifică că fiecare colaborator există
}
```

**Ideea importantă: colectarea problemelor în loc de excepții.** Fiecare metodă primește lista `issues` și adaugă
în ea ce găsește greșit (JSON invalid, id greșit, provider inexistent, `SKILL.md` fără frontmatter). Un singur
fișier stricat nu „dărâmă” toată aplicația — restul agenților se încarcă, iar problemele apar în pagina **Setări**.

```csharp
private T? ReadJson<T>(string file, List<string> issues) where T : class
{
    try
    {
        return JsonSerializer.Deserialize<T>(File.ReadAllText(file), JsonOptions);
    }
    catch (JsonException ex)
    {
        issues.Add($"{Relative(file)}: JSON invalid ({ex.Message}).");
        return null;
    }
}
```

- `ReadJson<T>` e o metodă **generică**: aceeași logică pentru `CategoryDefinition`, `AgentDefinition` sau
  `List<ProviderDefinition>`. `where T : class` înseamnă „T trebuie să fie un tip referință”, ca să putem întoarce `null`.
- `JsonOptions` permite comentarii și virgule în plus în JSON și nu ține cont de majuscule (`"id"` = `Id`).

`ReadFrontmatter` citește antetul YAML dintre `---` din `SKILL.md`:

```markdown
---
name: dotnet-webapi
description: >
  Guides creation and modification of ASP.NET Core Web API endpoints ...
license: MIT
---
```

```csharp
private static readonly IDeserializer Yaml = new DeserializerBuilder().Build();

private static (string? Name, string? Description) ReadFrontmatter(string markdown)
{
    var lines = markdown.Replace("\r\n", "\n").Split('\n');
    if (lines[0].Trim() != "---") return (null, null);
    var end = Array.FindIndex(lines, 1, l => l.Trim() == "---");
    if (end < 0) return (null, null);

    var data = Yaml.Deserialize<Dictionary<string, object?>>(string.Join('\n', lines[1..end])) ?? [];
    string? Text(string key) => data.TryGetValue(key, out var value) && value is string s ? s.Trim() : null;
    return (Text("name"), Text("description"));
}
```

- Folosește biblioteca **YamlDotNet**, pentru că skill-urile oficiale (descărcate de la Angular, .NET etc.) au descrieri
  pe mai multe rânduri (`>`), ghilimele și câmpuri imbricate (`metadata:`) — un parser „linie cu linie” le-ar citi greșit.
- Întoarce un **tuple** `(Name, Description)`; `Text` e o *funcție locală* definită în interiorul metodei.
- YAML invalid aruncă `YamlException`, pe care `LoadSkills` o transformă într-o problemă în `issues`.

---

## `TaskStore` — taskurile în memorie, thread-safe

Fișier: `src/Gateway/Services/TaskStore.cs`.

ASP.NET Core procesează cereri **în paralel**, pe mai multe fire de execuție. Dacă două cereri modifică același
task simultan, un `Dictionary` normal se poate strica. De aceea folosim `ConcurrentDictionary`:

```csharp
private readonly ConcurrentDictionary<Guid, AgentTask> _tasks = new();

public AgentTask? Update(Guid id, UpdateTaskRequest request)
{
    while (_tasks.TryGetValue(id, out var current))
    {
        var status = request.Status ?? current.Status;
        var progress = status == AgentTaskStatus.Completed ? 100 : request.Progress ?? current.Progress;
        var updated = current with { Status = status, Progress = progress, /* ... */ };
        if (_tasks.TryUpdate(id, updated, current)) return updated;   // reușește doar dacă nimeni n-a schimbat între timp
    }
    return null;   // taskul nu există
}
```

Bucla `while` + `TryUpdate(id, nou, vechi)` este tehnica **compare-and-swap**: „înlocuiește valoarea *doar dacă*
e încă cea pe care am citit-o”. Dacă alt fir a modificat-o între timp, `TryUpdate` întoarce `false` și reîncercăm
cu valoarea proaspătă. Nu pierdem nicio actualizare și nu folosim `lock`.

Alte detalii:

- Actualizarea e **parțială**: câmpurile `null` din request înseamnă „nu schimba”.
- `Completed` forțează progresul la 100.
- Pentru că `AgentTask` e un `record` imutabil, nu modificăm niciodată obiectul existent — creăm unul nou cu `with`.

---

## `CatalogBuilder` — starea agenților

Fișier: `src/Gateway/Services/CatalogBuilder.cs`. Starea unui agent nu e stocată, ci **calculată**:

```csharp
var running = tasks
    .Where(t => t.Status == AgentTaskStatus.Running && t.AgentId is not null)
    .GroupBy(t => t.AgentId!)
    .ToDictionary(g => g.Key, g => g.OrderByDescending(t => t.UpdatedAt).First().Id);

var state = !a.Agent.Enabled ? AgentState.Disabled
    : currentTask is not null ? AgentState.Busy
    : AgentState.Idle;
```

1. Ia taskurile `Running`, le grupează pe agent și păstrează cel mai recent → dicționar `agentId → taskId`.
2. Pentru fiecare agent: dezactivat → `Disabled`; are task în lucru → `Busy`; altfel → `Idle`.

Avantajul: nu pot apărea inconsistențe de tipul „agentul e Busy dar nu are niciun task”.
`AgentId!` — semnul `!` îi spune compilatorului „știu că nu e null aici” (am filtrat deja cu `is not null`).

---

## `ProviderStatusService` — verificarea providerilor

Fișier: `src/Gateway/Services/ProviderStatusService.cs`.

```csharp
public async Task<IReadOnlyList<ProviderStatus>> GetStatusesAsync(IEnumerable<ProviderDefinition> providers, CancellationToken ct)
{
    var tasks = providers.Select(p => GetStatusAsync(p, ct));
    return await Task.WhenAll(tasks);     // toți providerii verificați în paralel
}
```

- **Secretele:** pentru fiecare cheie din `requiredSecrets` verifică dacă există în configurare
  (`configuration[key]`). Nu trimite cheia nicăieri, doar verifică dacă e setată.
- **Ollama:** face `GET http://localhost:11434/api/tags` cu timeout de 2 secunde și citește lista de modele instalate.
- `IHttpClientFactory` creează `HttpClient`-uri corect (refolosește conexiunile; `new HttpClient()` la fiecare cerere
  poate epuiza socket-urile).
- `catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException ...)` — un **filtru de excepții**:
  prinde doar erorile „așteptate” (Ollama oprit, timeout), restul ajung la `UseExceptionHandler`.
- `CancellationToken ct` — dacă browserul închide cererea, verificarea se oprește și ea.

---

## Endpoint-urile (Minimal APIs)

Fișier: `src/Gateway/Endpoints/TaskEndpoints.cs`.

```csharp
var api = app.MapGroup("/api/tasks").WithTags("Tasks");

api.MapPost("/", async Task<Results<Created<AgentTask>, ValidationProblem>> (
        CreateTaskRequest request, TaskStore tasks, AgentRegistry registry, IHubContext<AgentsHub> hub) =>
    {
        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(request.Title))
            errors["title"] = ["Titlul este obligatoriu."];
        // ... validarea agentului
        if (errors.Count > 0) return TypedResults.ValidationProblem(errors);

        var task = tasks.Create(request);
        await hub.Clients.All.SendAsync(AgentsHub.TaskCreated, task);
        return TypedResults.Created($"/api/tasks/{task.Id}", task);
    })
    .WithName("CreateTask")
    .WithSummary("Creează un task, opțional asignat unui agent.");
```

Ce se întâmplă aici:

- **`MapGroup`** — toate rutele din grup încep cu `/api/tasks`.
- **Parametrii lambda-ului** sunt completați automat: `request` din corpul JSON, `tasks` / `registry` / `hub` din DI,
  `Guid id` din URL (`/{id:guid}` — `:guid` e o *constrângere*: `/api/tasks/abc` dă 404).
- **`Results<Created<AgentTask>, ValidationProblem>`** — tipul de retur enumeră *toate* răspunsurile posibile.
  Avantaje: compilatorul verifică, iar OpenAPI documentează corect ambele răspunsuri (201 și 400).
- **`ValidationProblem`** produce un 400 standard: `{ "errors": { "title": ["..."] } }`. UI-ul afișează exact aceste mesaje.
- **`.WithName` / `.WithSummary`** — apar în contractul OpenAPI (vezi skill-ul `api-contract` al agentului Backend).

`CatalogEndpoints.cs` urmează același model pentru `/api/categories`, `/api/agents/{id}` și `/api/providers`.

---

## SignalR — evenimente live

Fișier: `src/Gateway/Hubs/AgentsHub.cs`.

```csharp
public class AgentsHub : Hub
{
    public const string Path = "/hubs/agents";
    public const string TaskCreated = "taskCreated";
    public const string TaskUpdated = "taskUpdated";
}
```

Hub-ul e gol pentru că deocamdată comunicarea e într-un singur sens (server → client). Evenimentele se trimit din
endpoint-uri prin **`IHubContext<AgentsHub>`**, care permite trimiterea de mesaje din afara hub-ului:

```csharp
await hub.Clients.All.SendAsync(AgentsHub.TaskUpdated, task);
```

`Clients.All` = toți clienții conectați (toate taburile, telefonul etc.). Numele evenimentelor sunt constante, ca să
nu apară greșeli de scriere — UI-ul trebuie să folosească exact aceleași nume (`'taskCreated'`, `'taskUpdated'`).

---

## `DocsEndpoints` — servirea documentației

Fișier: `src/Gateway/Endpoints/DocsEndpoints.cs`. Folosește middleware-ul de fișiere statice cu trei restricții:

- **doar** extensiile `.md` și `.json` sunt servite (`FileExtensionContentTypeProvider` cu un dicționar propriu);
- fișierele sunt citite de pe disc la fiecare cerere, cu `Cache-Control: no-cache` → modificările apar la refresh;
- dacă folderul nu există, se scrie un warning în log și aplicația pornește oricum.

---

## Testele (`tests/Gateway.Tests`)

Rulare: `dotnet test` (din rădăcina repo-ului, cu Gateway-ul oprit).

| Fișier | Ce verifică |
|---|---|
| `AgentRegistryTests.cs` | Citirea agenților în ordine, cu skill-uri; problemele sunt raportate fără să oprească încărcarea; starea Busy/Idle/Disabled. |
| `TaskStoreTests.cs` | Actualizări parțiale, progres 100 la `Completed`, task inexistent → `null`. |
| `DocsTests.cs` | Fiecare pagină din `docs/` e în `index.json`, iar căile de fișiere menționate în documentație există. |

Testele de registry creează un folder temporar cu fișiere false (`Directory.CreateTempSubdirectory`) și îl șterg în
`Dispose()` — așa nu depind de conținutul real al folderului `agents/`.

---

## Rețetă: cum adaugi un endpoint nou

1. Adaugă DTO-urile (record-uri) în `Models/`.
2. Pune logica într-un serviciu din `Services/` și înregistrează-l în `Program.cs` (`AddSingleton`/`AddScoped`).
3. Adaugă ruta în fișierul potrivit din `Endpoints/` (sau unul nou + `app.MapXxxEndpoints()` în `Program.cs`), cu
   `TypedResults`, `.WithName()` și `.WithSummary()`.
4. Dacă schimbarea interesează UI-ul live, trimite un eveniment prin `IHubContext<AgentsHub>`.
5. Actualizează tipurile din `apps/web/src/app/core/models.ts` și tabelul API din `AGENTS.md`.
6. Scrie un test, rulează `dotnet build` (0 warning-uri) și `dotnet test`.
7. Actualizează **pagina asta** dacă ai schimbat ceva explicat aici.
