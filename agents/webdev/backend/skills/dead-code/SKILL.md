---
name: dead-code
description: Cum găsești și elimini codul mort din backend-ul C# (src/Gateway, tests) înainte de a încheia un task.
---

# Dead code în C#

Rulează la finalul fiecărui task (și oricând ți se cere „verifică dacă e dead code”).

## 1. Analizoarele de build

```powershell
dotnet build
```

Trebuie să se termine cu **0 Warning(s)**. `Directory.Build.props` + `.editorconfig` raportează:
`IDE0005` using inutil, `IDE0051` membru privat nefolosit, `IDE0052` membru privat necitit,
`IDE0059` atribuire inutilă, `IDE0060` parametru nefolosit, `IDE0035` cod inaccesibil.
Nu le dezactiva — rezolvă cauza.

## 2. Verificare manuală (analizoarele nu văd membrii publici)

Pentru fiecare tip / metodă / proprietate `public` sau `internal` pe care ai atins-o sau care ți se pare suspectă:

1. Caută referințele în tot repo-ul (inclusiv `tests/`).
2. Folosit doar în propria clasă → fă-l `private` (din acel moment îl urmărește analizorul).
3. Folosit nicăieri → șterge-l.
4. Endpoint-uri: un endpoint nefolosit de UI **nu** e automat cod mort (e parte din contract și poate fi folosit de
   agenți). Întreabă înainte să ștergi o rută.
5. DTO-uri din `Models/`: dacă ștergi un câmp, actualizează și `apps/web/src/app/core/models.ts`.

## 3. După curățare

- `dotnet test` trece.
- Dacă ai șters sau redenumit fișiere, `DocsTests` îți arată ce pagini din `docs/` le mai menționează — actualizează-le.
- Notează în raport ce ai eliminat și de ce.
