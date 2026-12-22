# Documentație și dead code

Proiectul e în lucru continuu, iar codul e scris parțial de agenți AI. Două lucruri se strică ușor fără reguli:
**documentația rămâne în urmă** și **se adună cod mort** (cod care nu mai e folosit de nimeni). Pagina asta descrie
regulile și uneltele care previn asta.

## Regula 1 — orice schimbare de cod actualizează documentația

| Dacă ai schimbat... | Actualizează |
|---|---|
| ceva în `src/Gateway` sau `tests/Gateway.Tests` | [Backend](./backend.md), tabelul API din `AGENTS.md` |
| ceva în `apps/web` | [Frontend](./frontend.md) |
| un flux (cine cheamă pe cine) | diagramele din [Arhitectură](./architecture.md) |
| comenzi de pornire, porturi, scripturi | [Pornirea aplicației](./running.md) |
| unelte de instalat, versiuni, configurări per PC | [Setup](./SETUP.md) |
| formatul agenților / agenți noi | [Agenți](./agents.md) și `agents/README.md` |

Exemplele de cod din documentație trebuie să corespundă codului real. Nu e nevoie să copiezi fișiere întregi — doar
fragmentele care explică ideea.

### Pagină nouă de documentație

1. Creează `docs/<nume>.md`.
2. Adaug-o în `docs/index.json` (categorie, titlu, icon din [Material Symbols](https://fonts.google.com/icons)).
3. Legăturile către alte pagini se scriu `[text](./alta-pagina.md)` — merg și în aplicație, și pe GitHub.
4. Diagramele se scriu în blocuri ` ```mermaid `.

### Verificarea automată (`DocsTests`)

`dotnet test` rulează și `tests/Gateway.Tests/DocsTests.cs`, care pică dacă:

- o pagină din `docs/` lipsește din `index.json` (sau `index.json` indică un fișier inexistent);
- documentația menționează între backticks o cale din repo (ex. `src/Gateway/Program.cs`) care **nu mai există** —
  semn că un fișier a fost redenumit sau șters și documentația a rămas în urmă.

## Regula 2 — fără cod mort

**Cod mort** = fișiere, funcții, câmpuri, parametri, `using`/`import`-uri sau dependențe pe care nu le mai folosește
nimic. Încurcă (citești cod inutil), poate ascunde bug-uri și face aplicația mai mare.

### Backend (C#) — analizoare la build

`Directory.Build.props` + `.editorconfig` activează analizoarele .NET în `dotnet build`. Raportează ca **warning**:

| Regulă | Ce găsește |
|---|---|
| `IDE0005` | `using` inutil |
| `IDE0051` | membru privat nefolosit (metodă, câmp, proprietate) |
| `IDE0052` | membru privat scris dar niciodată citit |
| `IDE0059` | valoare atribuită care nu e folosită niciodată |
| `IDE0060` | parametru nefolosit |
| `IDE0035` | cod imposibil de atins (după `return`/`throw`) |

```powershell
dotnet build      # trebuie să se termine cu "0 Warning(s)"
```

> Analizoarele **nu** văd membrii `public` nefolosiți (compilatorul nu știe cine îi va folosi din afară).
> De aceea: fă membrii `private` când se folosesc doar în clasă, iar pentru cei publici caută manual
> referințele (în VS Code: click dreapta → *Find All References*, `Shift+F12`).

### Frontend (Angular) — TypeScript + knip

- `tsconfig.json` are `noUnusedLocals` și `noUnusedParameters` → build-ul **pică** la variabile, importuri sau
  parametri nefolosiți.
- Angular avertizează la build dacă o componentă are în `imports` ceva ce nu folosește în template.
- **knip** găsește fișiere, exporturi și pachete npm nefolosite:

```powershell
cd apps/web
npm run deadcode
```

Configurarea e în `apps/web/knip.json`. Excepții acceptate:

- `prettier` — folosit de editor (formatare), nu de cod;
- tipurile exportate folosite în același fișier (ex. `SkillInfo` din `models.ts`, care oglindește contractul API).

### Exemple găsite și rezolvate deja

| Unde | Problema | Rezolvare |
|---|---|---|
| `Program.cs` | `public partial class Program;` — necesar doar pentru teste de integrare, care nu există | șters |
| `AgentRegistry.Root`, `ParseFrontmatter` (acum `ReadFrontmatter`) | publice, dar folosite doar în clasă | făcute `private` (acum analizorul le poate urmări) |

## Checklist înainte de „gata” (pentru oameni și agenți)

```powershell
dotnet build                                   # 0 warnings
dotnet test                                    # include DocsTests
cd apps/web
npx ng build                                   # fără erori/warnings
npx ng test --watch=false
npm run deadcode                               # fără rezultate
```

Apoi: documentația actualizată (Regula 1) și secțiunea **Progres** din `AGENTS.md`.
