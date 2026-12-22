---
name: angular-ui
description: Convențiile PROIECTULUI pentru paginile și componentele Angular din apps/web (au prioritate față de skill-ul oficial angular-developer). Folosește-l pentru orice modificare de UI, pagină nouă, componentă, stil sau temă Material.
---

# Angular UI — convențiile proiectului (apps/web)

## Ordinea de prioritate

1. **Skill-ul ăsta** (regulile proiectului).
2. Skill-ul oficial **`angular-developer`** (din `skills/angular-developer/`, de la echipa Angular) — pentru tot ce nu e
   acoperit aici: signals, resource, forms, DI, routing, testare. Citește referința potrivită din `references/`.
3. Serverul MCP **`angular-cli`** (`.vscode/mcp.json`): `get_best_practices` (reguli pentru versiunea instalată) și
   `search_documentation` (angular.dev) când nu ești sigur de un API.

## Ce suprascriem din skill-ul oficial

| Skill-ul oficial spune | În proiectul ăsta |
|---|---|
| Tailwind CSS pentru stilizare | **Angular Material 3** + variabile `--mat-sys-*`. Fără Tailwind. |
| Naming: respectă convenția existentă, altfel sufixul `.component.ts` | **Mereu fără sufix**: `dashboard.ts`, clasa `Dashboard`. Teste: `<nume>.spec.ts`. |
| SSR / hydration | Aplicația e doar client-side (`ssr: false`). Ignoră SSR. |
| Componentele pot folosi `HttpClient` / `httpResource` direct | Datele vin **doar** prin serviciile din `src/app/core/` (vezi skill-ul `api-client`). |

## Reguli Angular 22 (din ghidul oficial, aplicate aici)

- Componente standalone; **nu** scrie `standalone: true` și **nu** seta `ChangeDetectionStrategy.OnPush` (implicite în v22).
- Stare cu **signals**: `signal`, `computed`, `linkedSignal` pentru stare sincronizată; `set`/`update`, niciodată mutații.
- `input()`, `output()`, `model()` în loc de decoratori; `inject()` în loc de constructor injection.
- **Servicii noi: `@Service()`** (Angular 22) în loc de `@Injectable({ providedIn: 'root' })`. Cele existente pot rămâne
  până le modifici oricum.
- **Formulare noi: Signal Forms** (`@angular/forms/signals`). Formularul existent din Taskuri e Reactive Forms — păstrează-l
  până la o rescriere.
- Control flow nativ `@if` / `@for` (cu `track`) / `@switch`; binding-uri `[class.x]` / `[style.x]`, nu `ngClass`/`ngStyle`;
  nu importa `CommonModule` (importă doar pipe-urile folosite, ex. `DatePipe`).
- Host bindings în obiectul `host: {}` al decoratorului, nu `@HostBinding`/`@HostListener`.
- Nimic costisitor în template (filtrare, sortare, construit array-uri) → `computed()`.
- `resource`/`rxResource`: verifică `hasValue()` înainte de `value()` (aruncă excepție în starea de eroare).
- Lazy loading pentru fiecare pagină (`loadComponent` în `app.routes.ts`).

## Structură și stil

- Pagini în `src/app/pages/<pagina>/`, componente refolosite în `src/app/shared/`, servicii și modele în `src/app/core/`.
- Componente mici: `template`/`styles` inline. Mari: `<nume>.html` + `<nume>.scss`.
- Textele din UI sunt în **română**.
- Responsive: verifică la 390px (telefon). Meniul devine sertar sub 800px.

## Angular Material 3 (nu există skill oficial — reguli scrise de noi)

- Tema se definește o singură dată, în `src/styles.scss`, cu `mat.theme((color: ..., typography: ..., density: ...))`.
  `color-scheme: light dark` → urmează tema sistemului.
- Culori, fonturi, colțuri: **doar** token-uri de sistem — `var(--mat-sys-primary)`, `var(--mat-sys-surface-container)`,
  `font: var(--mat-sys-body-medium)` etc. Fără culori hardcodate (excepție: `--app-*` definite cu `light-dark()`).
- Personalizarea unei componente Material: mixin-urile `mat.<componenta>-overrides(...)` / `mat.theme-overrides(...)`,
  **nu** selectori pe clasele interne `.mat-mdc-*` (se schimbă între versiuni).
- Importă doar modulele Material folosite (`MatButtonModule`, `MatCardModule`...) în `imports` ale componentei.

## Accesibilitate (cerință oficială Angular)

- Trebuie să treacă verificările AXE și minimele WCAG AA: focus vizibil, contrast, etichete.
- Butoanele doar cu icon au `aria-label`; câmpurile au `<mat-label>`.

## Verificare

`npx ng build` (fără erori/warning-uri), `npx ng test --watch=false`, `npm run deadcode` — din `apps/web`.
Pe laptopul de firmă: Node x64 (vezi `docs/SETUP.md`).
