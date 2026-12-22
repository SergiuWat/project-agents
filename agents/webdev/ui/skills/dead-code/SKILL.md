---
name: dead-code
description: Cum găsești și elimini codul mort din aplicația Angular (apps/web) înainte de a încheia un task.
---

# Dead code în Angular

Rulează la finalul fiecărui task (și oricând ți se cere „verifică dacă e dead code”), din `apps/web`.

## 1. Compilatorul

```powershell
npx ng build
```

- `tsconfig.json` are `noUnusedLocals` și `noUnusedParameters` → importuri, variabile și parametri nefolosiți
  opresc build-ul.
- Angular avertizează când o componentă are în `imports` ceva nefolosit în template (ex. `RouterLinkActive`).
  Build-ul trebuie să fie fără warning-uri.

## 2. knip — fișiere, exporturi și pachete nefolosite

```powershell
npm run deadcode
```

Trebuie să nu raporteze nimic. La rezultate:

- **Unused files** → șterge fișierul (după ce verifici că nu e încărcat dinamic, ex. `loadComponent`).
- **Unused exports** → scoate `export` sau șterge simbolul.
- **Unused dependencies** → `npm uninstall <pachet>`.
- Fals pozitiv real (ex. pachet folosit doar de editor) → adaugă-l în `knip.json`, cu explicație în raport.

## 3. Verificare manuală

Membrii `protected`/`public` ai componentelor și serviciilor nu sunt verificați de TypeScript:

- caută fiecare membru suspect în `.ts` **și** în template-uri (`.html` sau `template:` inline);
- stiluri: clase CSS din `.scss` care nu mai apar în niciun template → șterge-le;
- semnale/computed nefolosite în `LiveService` → șterge-le.

## 4. După curățare

`npx ng test --watch=false` trece, iar paginile din `docs/` care menționau codul șters sunt actualizate.
