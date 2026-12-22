---
name: api-client
description: Cum consumă UI-ul API-ul REST și evenimentele SignalR ale Gateway-ului (ApiService, LiveService, models.ts) și ce face când îi trebuie un endpoint nou. Folosește-l pentru orice cod care citește sau modifică date din backend.
---

# Consumarea API-ului (REST + SignalR)

## Contractul

1. Sursa adevărului este contractul OpenAPI expus de Gateway la `/openapi/v1.json`
   (în dev: `http://localhost:5113/openapi/v1.json`) + evenimentele SignalR din `src/Gateway/Hubs/AgentsHub.cs`.
2. Tipurile din `apps/web/src/app/core/models.ts` corespund exact record-urilor C# (enum-urile vin ca string).
3. **Îți trebuie un endpoint sau un câmp nou?** Nu-l inventa în UI. Cere-l agentului **webdev.backend**:
   metoda, ruta, request, response și pentru ce pagină e. Continuă după ce apare în contract.

## REST

- Toate cererile trec prin `ApiService` (o metodă pe endpoint, întoarce `Observable`). Componentele nu injectează `HttpClient`.
- URL-uri **relative** (`/api/...`); în dev le preia `proxy.conf.json`.
- `HttpClient` e „rece”: o cerere de modificare (POST/PATCH/DELETE) pleacă doar la subscribe → folosește
  `firstValueFrom(...)` cu `await`.
- Tipul generic (`get<T>`) e doar o afirmație, nu validare — datele de la surse nesigure trebuie validate.
- Citiri reactive într-o pagină: `rxResource({ params, stream })` peste o metodă din serviciu; afișează
  `isLoading()`, `error()` și `value()` doar după `hasValue()`.
- Erorile 400 vin ca `ValidationProblem` (`error.errors: Record<string, string[]>`) → afișează mesajele serverului.

## SignalR (nu există skill oficial — reguli scrise de noi)

- **O singură conexiune** pentru toată aplicația, în `LiveService`. Nu crea `HubConnection` în componente.
- Înregistrează handler-ele (`hub.on(...)`) **înainte** de `hub.start()`, ca să nu pierzi evenimente.
- `withAutomaticReconnect()` + la `onreconnected` reîncarcă starea prin REST (`refresh()`): evenimentele din timpul
  deconectării sunt pierdute.
- Numele evenimentelor (`'taskCreated'`, `'taskUpdated'`) trebuie să fie identice cu constantele din `AgentsHub`.
- Handler-ele sunt **idempotente**: același obiect poate veni și din răspunsul REST, și din eveniment, în orice
  ordine → `upsert` după `id` și ignoră copiile mai vechi (`updatedAt`).
- Starea de conexiune e expusă ca signal (`connection`) și afișată în UI; erorile de rețea setează `error`, nu aruncă.
- Actualizează lista cu un array **nou** (`update(list => [...])`), ca signal-ul să detecteze schimbarea.
