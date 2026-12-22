# Pornirea aplicației (fără ajutor)

Aplicația are **două procese** care trebuie să ruleze în același timp:

| Proces | Ce face | Port | Comandă |
|---|---|---|---|
| **Gateway** (C#) | API REST, evenimente live, servește documentația | `5113` | `dotnet run --project src/Gateway --launch-profile http` |
| **Web** (Angular) | Interfața; trimite `/api` etc. la Gateway | `4200` | `npx ng serve` (din `apps/web`) |

Opțional, **Ollama** rulează în fundal (pornește singur cu Windows, iconița din system tray). Fără el aplicația
merge, doar că pagina Setări arată „Nu răspunde”.

## Varianta 1 — un singur script (recomandat)

Din rădăcina repo-ului:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start.ps1
```

Scriptul `scripts/start.ps1`:

1. deschide o fereastră **Gateway** și una **Web**;
2. pe laptopul de firmă pune automat Node x64 în PATH (vezi [Setup](./SETUP.md));
3. așteaptă până răspunde http://localhost:4200 și deschide browserul (`-NoBrowser` ca să nu-l deschidă).

Ca să oprești: închide cele două ferestre (sau `Ctrl+C` în fiecare).

> `-ExecutionPolicy Bypass` e necesar pentru că Windows blochează implicit scripturile `.ps1` nesemnate.
> Afectează doar comanda curentă, nu schimbă setările calculatorului.

## Varianta 2 — din VS Code

`Ctrl+Shift+P` → **Tasks: Run Task** → **Pornește tot**. Apar două terminale (*Gateway* și *Web*).
Task-urile sunt definite în `.vscode/tasks.json`. Le oprești cu iconița de coș de gunoi din panoul Terminal.

## Varianta 3 — manual, în două terminale

```powershell
# Terminal 1 — din rădăcina repo-ului
dotnet run --project src/Gateway --launch-profile http
# așteaptă: "Now listening on: http://localhost:5113"

# Terminal 2
cd apps/web
npx ng serve
# așteaptă: "Local: http://localhost:4200/"
```

Pe laptopul de firmă, terminalele din **VS Code** au deja Node x64. Într-un terminal Windows obișnuit rulează
întâi `$env:Path = "$env:LOCALAPPDATA\Programs\node-x64;$env:Path"`.

## Cum verifici că merge

| Ce deschizi | Ce trebuie să vezi |
|---|---|
| http://localhost:4200 | Dashboard-ul, cu punctul **verde** „Conectat live” sus-dreapta |
| http://localhost:5113/api/health | `{"status":"ok"}` |
| http://localhost:5113/openapi/v1.json | contractul API (JSON) |
| http://localhost:4200/settings | Ollama „Pornit”, lista de modele instalate |

Test rapid de „live”: deschide aplicația în **două** taburi, creează un task în unul (pagina Taskuri) — apare
instant și în celălalt. Asta e SignalR în acțiune.

## Teste

```powershell
dotnet test                                   # backend — oprește Gateway-ul înainte (ține DLL-urile blocate)
cd apps/web; npx ng test --watch=false        # frontend
cd apps/web; npm run deadcode                 # caută cod nefolosit în Angular
```

## Probleme frecvente

| Simptom | Rezolvare |
|---|---|
| Banner roșu „Nu mă pot conecta la Gateway” | Gateway-ul nu rulează → pornește-l. |
| Punct gri / „Deconectat” | Gateway-ul a fost oprit; după repornire apasă „Reîncearcă” sau dă refresh. |
| `Port 4200 is already in use` | Mai rulează un `ng serve`; închide-l sau folosește `npx ng serve --port 4201`. |
| `Failed to bind to address http://localhost:5113` | Mai rulează un Gateway; închide fereastra veche. |
| `dotnet build` nu poate copia `Gateway.dll` | Oprește Gateway-ul înainte de build/test. |
| Erori ciudate la `ng build`/`ng serve` | Verifică `node -p process.arch` → trebuie `x64`. Vezi [Setup](./SETUP.md). |
