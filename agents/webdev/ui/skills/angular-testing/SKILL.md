---
name: angular-testing
description: Cum scrii și rulezi teste unitare pentru apps/web cu Vitest și TestBed, inclusiv cereri HTTP simulate cu HttpTestingController. Folosește-l când adaugi sau modifici teste Angular.
---

# Teste Angular (Vitest)

Bazat pe referința oficială `angular-developer/references/testing-fundamentals.md`, plus regulile proiectului.

## Reguli

- Runner: **Vitest** (`npx ng test --watch=false`). Nu folosi API-uri Karma/Jasmine (`jasmine.createSpy`,
  `spyOn`) — folosește `vi.fn()` / `vi.spyOn()`.
- Fișierul de test stă lângă cod: `live.service.spec.ts` lângă `live.service.ts`.
- Testează comportamentul, nu implementarea. Câteva cazuri bine alese (inclusiv cazurile de eroare) > multe teste triviale.
- **Funcțiile pure** (ex. `renderMarkdown`) se testează direct, fără `TestBed`.
- **Componente**: acționează (click, input), apoi `await fixture.whenStable()`, apoi verifică DOM-ul
  (recomandarea oficială pentru aplicații zoneless; evită `detectChanges()` repetat).

## HTTP simulat

```typescript
TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
const http = TestBed.inject(HttpTestingController);

const promise = service.refresh();
http.expectOne('/api/categories').flush(catalog);              // răspuns reușit
http.expectOne('/api/tasks').error(new ProgressEvent('error')); // eroare de rețea
await promise;

afterEach(() => http.verify());   // nicio cerere neașteptată sau neservită
```

- `provideHttpClient()` **înainte** de `provideHttpClientTesting()`.
- Pentru cereri care pornesc în paralel, folosește `http.match(url)` când ordinea nu e garantată.
- Membrii `private` se testează prin efectele lor publice; doar excepțional (ex. un handler SignalR) prin cast explicit.
