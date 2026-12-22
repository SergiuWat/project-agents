# Frontend (Angular)

Interfața este aplicația Angular 22 din `apps/web`. Folosește **componente standalone**, **signals** pentru
stare, noua sintaxă de template (`@if`, `@for`) și **Angular Material** (Material Design 3) pentru componente.

## Structura

```
apps/web/
  angular.json              ← configurarea build-ului (assets, stiluri, proxy, buget de mărime)
  proxy.conf.json           ← /api, /hubs, /docs-content → Gateway (localhost:5113)
  knip.json                 ← configurarea detectorului de cod mort (npm run deadcode)
  .npmrc                    ← registry npm public (nu cel al firmei)
  src/
    main.ts                 ← punctul de pornire
    index.html              ← pagina HTML în care se montează <app-root>
    styles.scss             ← stiluri globale + tema Material
    styles/_markdown.scss   ← stiluri pentru documentație (Markdown + cod colorat)
    app/
      app.ts / .html / .scss  ← „scheletul”: meniul lateral, bara de sus, <router-outlet>
      app.config.ts         ← provideri globali (HTTP, router)
      app.routes.ts         ← rutele (ce pagină la ce URL)
      core/                 ← servicii și modele (fără UI)
        models.ts           ← tipurile TypeScript = oglinda contractului API din C#
        api.service.ts      ← cereri REST
        live.service.ts     ← starea live (REST + SignalR), sursa unică de adevăr
        docs.service.ts     ← încarcă paginile de documentație
      shared/               ← componente mici refolosite
        task-status.ts      ← „chip”-ul de status al unui task
        agent-state.ts      ← punctul colorat Liber/Ocupat/Planificat
        labels.ts           ← textele în română pentru statusuri
        markdown.ts         ← Markdown → HTML (cu evidențiere de cod)
        markdown-view.ts    ← afișează HTML-ul + desenează diagramele Mermaid
      pages/                ← câte un folder pentru fiecare pagină
        dashboard/ agents/ agent-detail/ tasks/ chat/ settings/ docs/
```

Convenție Angular 20+: fișierele nu mai au sufixe (`dashboard.ts`, nu `dashboard.component.ts`).

---

## Pornirea aplicației: `main.ts` și `app.config.ts`

```typescript
// main.ts
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
```

```typescript
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),            // erorile necapturate ajung în consola Angular
    provideHttpClient(),                             // face disponibil HttpClient pentru DI
    provideRouter(routes, withComponentInputBinding()),
  ],
};
```

`bootstrapApplication` creează componenta `App` în elementul `<app-root>` din `index.html`. **Providerii** sunt
echivalentul `builder.Services.Add...` din C#: înregistrează servicii disponibile în toată aplicația.

`withComponentInputBinding()` permite ca parametrii din URL să ajungă direct în `input()`-urile componentei —
de exemplu `/agents/webdev.ui` → `AgentDetail.id()` = `'webdev.ui'`.

## Rutele: `app.routes.ts`

```typescript
{
  path: 'agents/:id',
  title: 'Agent',
  loadComponent: () => import('./pages/agent-detail/agent-detail').then((m) => m.AgentDetail),
},
```

- `:id` — parametru de rută.
- `title` — titlul tabului din browser.
- `loadComponent` cu `import()` = **lazy loading**: codul paginii se descarcă abia când intri pe ea. De aceea, la
  build vezi fișiere separate `chunk-...js` pentru fiecare pagină — prima încărcare e mai rapidă.

---

## Anatomia unei componente

```typescript
@Component({
  selector: 'app-task-status',                 // tag-ul HTML: <app-task-status>
  imports: [MatIconModule],                    // ce alte componente/directive folosește în template
  template: `
    <span class="chip" [class]="'status-' + status().toLowerCase()">
      <mat-icon inline>{{ info().icon }}</mat-icon>{{ info().label }}
    </span>
  `,
  styles: `.chip { ... }`,                     // stiluri izolate: afectează doar această componentă
})
export class TaskStatus {
  readonly status = input.required<AgentTaskStatus>();               // „parametrul” componentei
  protected readonly info = computed(() => TASK_STATUS[this.status()]);
}
```

Folosire: `<app-task-status [status]="task.status" />`.

- **Standalone**: componenta își declară singură dependențele în `imports` (nu mai există `NgModule`).
- `protected` — vizibil în template, dar nu din afara componentei. Template-ul e considerat „parte” din clasă.
- Componentele mici au `template` inline; cele mari au `templateUrl` + `styleUrl` (fișiere separate).

## Sintaxa template-urilor

| Sintaxă | Exemplu | Ce face |
|---|---|---|
| `{{ }}` | `{{ agent.name }}` | Afișează o valoare (text, escapat automat). |
| `[prop]` | `[routerLink]="['/agents', agent.id]"` | Leagă o proprietate de o expresie. |
| `(event)` | `(click)="drawer.toggle()"` | Rulează cod la un eveniment. |
| `@if / @else` | `@if (live.error(); as error) { ... }` | Afișare condiționată; `as` dă un nume rezultatului. |
| `@for` | `@for (task of tasks(); track task.id) { ... } @empty { ... }` | Listă. `track` spune cum se identifică elementele (performanță). `@empty` = lista e goală. |
| `#ref` | `<mat-sidenav #drawer>` | Referință locală la un element/componentă, folosibilă în template. |
| Pipe | `{{ task.updatedAt \| date: 'HH:mm:ss' }}` | Transformă o valoare la afișare. |

---

## Signals — cum funcționează reactivitatea

Un **signal** e o valoare care își anunță cititorii când se schimbă. E baza întregului UI.

```typescript
readonly tasks = signal<AgentTask[]>([]);                          // valoare modificabilă
readonly agents = computed(() => this.categories().flatMap((c) => c.agents));  // derivată, read-only

this.tasks();               // citire (e o funcție!)
this.tasks.set([...]);      // înlocuire
this.tasks.update((old) => [...old, nou]);  // calcul pe baza valorii vechi
```

- Când un template citește `live.tasks()`, Angular ține minte dependența. La `tasks.set(...)`, **doar** părțile care
  depind de `tasks` se redesenează.
- `computed` se recalculează automat (și leneș — doar când e citit) când se schimbă semnalele pe care le citește.
  Exemplu: `Dashboard.stats` numără agenții ocupați; când vine un eveniment SignalR, cifra se actualizează singură.
- `input()` este tot un signal — de aceea în template scrii `status()`, cu paranteze.

### Signals vs. RxJS (Observable)

Proiectul folosește ambele: **`HttpClient` întoarce `Observable`-uri** (fluxuri asincrone), iar **starea** e ținută în
signals. Puntea dintre ele:

- `firstValueFrom(observable)` → transformă un Observable într-un `Promise` (folosit cu `await` în `LiveService`).
- `toSignal(observable)` → transformă un Observable într-un signal (folosit pentru `isMobile` în `app.ts`).
- `rxResource({ params, stream })` → încarcă date asincron, cu stări `isLoading()` / `error()` / `value()`
  (folosit în pagina Documentație).

---

## Dependency Injection în Angular

```typescript
@Injectable({ providedIn: 'root' })        // un singur obiect pentru toată aplicația (ca Singleton în C#)
export class ApiService {
  private readonly http = inject(HttpClient);
}
```

`inject(X)` cere un serviciu din containerul DI (echivalentul parametrului de constructor din C#).

> **Angular 22:** pentru servicii **noi**, ghidul oficial recomandă decoratorul `@Service()` (face același lucru, mai
> scurt). Serviciile existente folosesc încă `@Injectable({ providedIn: 'root' })` — ambele funcționează. La fel,
> pentru formulare noi se recomandă **Signal Forms** (`@angular/forms/signals`). Regulile complete: skill-ul
> `angular-ui` și skill-ul oficial `angular-developer` (vezi [Surse pentru skill-uri](./skill-sources.md)).

## `ApiService` — cererile REST

Fișier: `apps/web/src/app/core/api.service.ts`. O clasă subțire, câte o metodă pe endpoint:

```typescript
getCatalog(): Observable<CatalogResponse> {
  return this.http.get<CatalogResponse>('/api/categories');
}
updateTask(id: string, request: UpdateTaskRequest): Observable<AgentTask> {
  return this.http.patch<AgentTask>(`/api/tasks/${id}`, request);
}
```

URL-urile sunt **relative** (`/api/...`) — în dezvoltare le preia proxy-ul, în producție vor fi pe același server.
Tipurile generice (`get<CatalogResponse>`) vin din `models.ts`, care trebuie să corespundă exact record-urilor C#.

## `LiveService` — inima UI-ului

Fișier: `apps/web/src/app/core/live.service.ts`. Toate paginile citesc datele de aici, nu direct de la API.

### `start()` — conectarea

```typescript
this.hub = new HubConnectionBuilder()
  .withUrl('/hubs/agents')
  .withAutomaticReconnect()          // dacă serverul cade, încearcă singur să se reconecteze
  .build();

this.hub.on('taskCreated', (task: AgentTask) => this.upsertTask(task));
this.hub.on('taskUpdated', (task: AgentTask) => this.upsertTask(task));
this.hub.onreconnected(() => { this.connection.set('connected'); void this.refresh(); });

await this.refresh();                // întâi datele prin REST
await this.hub.start();              // apoi conexiunea live
```

După o reconectare se face `refresh()`, pentru că în timpul deconectării s-ar fi putut pierde evenimente.
`void` în fața unui Promise înseamnă „pornește-l, nu aștept rezultatul” (și liniștește linter-ul).

### `refresh()` — încărcarea inițială

```typescript
const [catalog, tasks] = await Promise.all([
  firstValueFrom(this.api.getCatalog()),
  firstValueFrom(this.api.getTasks()),
]);
```

`Promise.all` trimite ambele cereri **în paralel**. Dacă una eșuează, se setează `error`, iar `app.html` arată bannerul
roșu cu butonul „Reîncearcă”.

### `upsertTask()` — aplicarea unui task nou/modificat

```typescript
private upsertTask(task: AgentTask): void {
  const existing = this.tasksById().get(task.id);
  if (existing && existing.updatedAt > task.updatedAt) return;   // copie mai veche → ignor

  this.tasks.update((tasks) => {
    const others = tasks.filter((t) => t.id !== task.id);
    return [task, ...others].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });
  // starea agenților (Liber/Ocupat) e calculată de server → reîncarcă catalogul
  void firstValueFrom(this.api.getCatalog()).then((c) => this.catalog.set(c)).catch(() => undefined);
}
```

„Upsert” = *update* dacă există, *insert* dacă nu. Același task poate veni de **două ori**: din răspunsul REST și din
evenimentul SignalR, în ordine nedeterminată. Comparația `updatedAt` garantează că o copie veche nu suprascrie una nouă.
Lista nu se modifică pe loc — se creează un **array nou**, ca signal-ul să detecteze schimbarea.

---

## Paginile

| Pagină | Fișier | Ce merită observat |
|---|---|---|
| Dashboard | `pages/dashboard/dashboard.ts` | `stats` și `recentTasks` sunt `computed` → se actualizează live fără cod suplimentar. |
| Agenți | `pages/agents/agents.ts` | Template inline; carduri grupate pe categorii cu `@for` imbricat. |
| Detaliu agent | `pages/agent-detail/agent-detail.ts` | `id = input.required<string>()` vine din URL; `agent`, `category`, `tasks` sunt derivate cu `computed`. |
| Taskuri | `pages/tasks/tasks.ts` | **Reactive Forms** (`FormBuilder`, `Validators.required`); afișează erorile de validare de la server. |
| Setări | `pages/settings/settings.ts` | Încarcă providerii la `ngOnInit`; arată comanda exactă `dotnet user-secrets` pentru cheile lipsă. |
| Orchestrator | `pages/chat/chat.ts` | Placeholder — aici vine chat-ul și vocea. |
| Documentație | `pages/docs/docs.ts` | `rxResource` pentru index și pagină; Markdown + Mermaid. |

### Formularul din Taskuri (Reactive Forms)

```typescript
protected readonly form = inject(FormBuilder).nonNullable.group({
  title: ['', [Validators.required, Validators.maxLength(200)]],
  description: [''],
  agentId: [''],
});
```

În template: `<form [formGroup]="form" (ngSubmit)="create()">` și `formControlName="title"` pe input. Butonul e
dezactivat cu `[disabled]="form.invalid || submitting()"`. `nonNullable` înseamnă că `reset()` readuce valorile la `''`,
nu la `null`.

Erorile 400 de la server (`ValidationProblem`) sunt transformate în text de `describe()`:
`Object.values(e.error.errors).flat().join(' ')`.

---

## Layout-ul și responsive (`app.html`)

```typescript
protected readonly isMobile = toSignal(
  inject(BreakpointObserver).observe('(max-width: 800px)').pipe(map((r) => r.matches)),
  { initialValue: false },
);
```

```html
<mat-sidenav #drawer [mode]="isMobile() ? 'over' : 'side'" [opened]="!isMobile()">
```

Pe ecran lat meniul e fix (`side`); pe telefon devine un sertar care se deschide peste conținut (`over`) cu butonul ☰
și se închide după ce alegi o pagină.

## Stiluri și temă

- `styles.scss` aplică tema Material cu `mat.theme(...)` și setează `color-scheme: light dark` → tema urmează
  automat setarea de light/dark a sistemului.
- Culorile vin din variabile CSS `--mat-sys-*` (ex. `var(--mat-sys-primary)`), deci se schimbă corect în dark mode.
  Culorile proprii (`--app-success`, `--app-warning`) folosesc `light-dark(culoare-light, culoare-dark)`.
- **Stilurile componentelor sunt izolate**: un `.chip` din `task-status.ts` nu afectează alte componente. Excepție:
  HTML-ul inserat cu `[innerHTML]` (documentația) nu primește stilurile componentei — de aceea stilurile Markdown sunt
  globale, în `styles/_markdown.scss`.

---

## Pagina de documentație — cum funcționează

```mermaid
flowchart LR
    Docs["Docs (pagina)"] -- "rxResource" --> DS["DocsService"]
    DS -- "GET /docs-content/index.json<br/>GET /docs-content/backend.md" --> GW["Gateway<br/>DocsEndpoints"]
    GW --> F[("docs/*.md")]
    Docs -- "[source]" --> MV["MarkdownView"]
    MV -- "renderMarkdown()" --> M["marked + highlight.js"]
    MV -- "dacă există diagrame" --> Mer["mermaid (încărcat lazy)"]
```

1. `DocsService.getIndex()` citește `docs/index.json` și calculează `slug`-ul din numele fișierului (`SETUP.md` → `setup`).
2. `Docs` găsește pagina după `slug` (din URL) și o încarcă cu `rxResource` — când se schimbă URL-ul, `params`
   se schimbă și resursa se reîncarcă singură.
3. `renderMarkdown()` (în `shared/markdown.ts`) transformă textul în HTML cu **marked**:
   - blocurile de cod sunt colorate cu **highlight.js** (doar limbajele folosite sunt incluse, ca să fie mic);
   - blocurile ` ```mermaid ` devin `<pre class="mermaid">`;
   - legăturile `./alt-fisier.md` devin rute `/docs/alt-fisier` (așa merg și pe GitHub, și în aplicație).
4. `MarkdownView` pune HTML-ul în pagină cu `[innerHTML]` — Angular îl **sanitizează** (elimină `<script>` și atributele
   periculoase). Apoi, în `afterRenderEffect`, caută `pre.mermaid` și le transformă în SVG. Biblioteca mermaid
   (~1 MB) e încărcată cu `import()` doar prima dată când o pagină chiar are diagrame.
5. Click-urile pe linkuri interne sunt interceptate și trimise la router → navigare fără reîncărcarea paginii.

---

## Testele

Rulare: `npx ng test --watch=false` (din `apps/web`). Runner-ul este **Vitest**.

| Fișier | Ce verifică |
|---|---|
| `core/live.service.spec.ts` | încărcarea datelor, mesajul de eroare când Gateway-ul e oprit, ignorarea copiilor vechi ale unui task |
| `shared/markdown.spec.ts` | rescrierea linkurilor între documente, blocurile Mermaid, colorarea codului |

`HttpTestingController` interceptează cererile HTTP: testul verifică ce cerere s-a făcut (`expectOne('/api/tasks')`) și
alege ce răspuns primește (`flush(...)` sau `error(...)`), fără server real.

---

## Rețetă: cum adaugi o pagină nouă

1. Creează `src/app/pages/<nume>/<nume>.ts` (+ `.html`, `.scss` dacă e mare).
2. Adaug-o în `app.routes.ts` cu `loadComponent`.
3. Dacă trebuie în meniu, adaug-o în lista `nav` din `app.ts`.
4. Datele vin din `LiveService` / `ApiService` / alt serviciu din `core/` — nu folosi `HttpClient` direct în componentă.
5. Texte în română, culori din `--mat-sys-*`, verifică pe lățime de telefon (390px).
6. Rulează `npx ng build`, `npx ng test --watch=false` și `npm run deadcode`.
7. Actualizează **pagina asta**.
