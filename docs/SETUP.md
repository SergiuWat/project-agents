# Setup — instalare și mutare pe alt PC

Ghid pentru a porni proiectul de la zero pe orice PC cu Windows (laptopul de firmă sau PC-ul de acasă).

## Pe scurt — PC-ul de acasă (RTX 5070 Ti, 16 GB VRAM)

1. Instalează Git, .NET 10 SDK, Node 22 LTS **x64** și Ollama (pasul 1). Acasă nu ai restricțiile firmei, deci
   installerele normale sunt OK (și `winget` merge).
2. `git clone` + `dotnet restore` + `npm ci` (pasul 2).
3. `ollama pull qwen3:14b` și `ollama pull gemma4:12b` — încap în 16 GB VRAM (pasul 3).
4. Setează din nou cheile API, dacă le folosești (pasul 4).
5. `powershell -ExecutionPolicy Bypass -File scripts/start.ps1` (pasul 5).
6. Pe PC-ul personal nu ai licența Copilot de la firmă — ai nevoie de Copilot Free/Pro pentru agenții din
   `.github/agents`.

## 1. Ce trebuie instalat

| Unealtă | Versiune | Pentru ce | Link |
|---|---|---|---|
| Git | orice recent | cod sursă | https://git-scm.com |
| .NET SDK | **10** | Gateway (C#) | https://dotnet.microsoft.com/download |
| Node.js | **22 LTS, x64** | aplicația Angular | https://nodejs.org |
| Angular CLI | 22 | `npm i -g @angular/cli` | — |
| Ollama | ultima | modele AI locale (gratuit) | https://ollama.com/download |
| uv | ultima | serviciul Python de research (ulterior) | https://docs.astral.sh/uv |
| Python | 3.11+ | serviciul de research (ulterior) | `uv python install 3.12` |

Verificare rapidă:

```powershell
dotnet --list-sdks          # trebuie să apară 10.x
node -p process.arch        # trebuie să fie x64 (NU ia32)
ollama --version
```

> **Node pe 32 de biți (ia32)?** Build-ul Angular nu merge (Sass și alte unelte native nu au binare ia32).
> Pe laptopul de firmă Node-ul de sistem e pe 32 de biți, așa că folosim un Node x64 portabil, fără admin:
> descarcă `node-v22.x.x-win-x64.zip` de pe nodejs.org și dezarhivează-l în `%LOCALAPPDATA%\Programs\node-x64`.
> Terminalele din VS Code îl pun automat primul în PATH (`.vscode/settings.json`). În alte terminale:
> `$env:Path = "$env:LOCALAPPDATA\Programs\node-x64;$env:Path"`.

## 2. Clonare și dependențe

```powershell
git clone https://github.com/SergiuWat/project-agents.git
cd project-agents
dotnet restore                 # folosește nuget.config din repo (doar nuget.org)
cd apps/web; npm ci; cd ../..  # folosește apps/web/.npmrc (registry-ul public npm)
```

Repo-ul are propriile `nuget.config` și `.npmrc`, deci **nu depinde** de feed-urile firmei.

## 3. Modele AI locale (Ollama)

Alege modelele după VRAM-ul plăcii video (`nvidia-smi`):

| PC | GPU | VRAM | Modele recomandate |
|---|---|---|---|
| Laptop firmă | RTX A2000 Laptop | 4 GB | `qwen3:4b` |
| PC acasă | RTX 5070 Ti | 16 GB | `qwen3:14b` (general, 9.3 GB), `gemma4:12b` (general + imagini, ~8 GB), `qwen3:4b` (rapid) |

```powershell
ollama pull qwen3:4b
# pe PC-ul de acasă, în plus:
ollama pull qwen3:14b
ollama pull gemma4:12b
```

După ce descarci modele noi, actualizează `agents/providers.json` (lista `models` de la `ollama`) și,
dacă vrei, `model` din `agent.json` al agenților care trebuie să le folosească. Poți cere asta agentului
`agent-maintainer` („pune orchestratorul pe qwen3:14b”).

## 4. Chei API (opțional, free tier)

Cheile **nu** stau în repo. Se setează local, per PC, cu `dotnet user-secrets`:

```powershell
dotnet user-secrets set "Providers:gemini:ApiKey" "<cheia>" --project src/Gateway   # aistudio.google.com
dotnet user-secrets set "Providers:groq:ApiKey"   "<cheia>" --project src/Gateway   # console.groq.com
```

Pagina **Setări** din aplicație arată ce lipsește. La mutarea pe alt PC trebuie setate din nou.

## 5. Pornire

Cel mai simplu, din rădăcina repo-ului:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start.ps1
```

Pornește Gateway-ul (http://localhost:5113) și aplicația web (http://localhost:4200) în două ferestre și deschide
browserul. Alte variante (task-uri VS Code, manual în două terminale) și verificări: [Pornirea aplicației](./running.md).

După pornire, toată documentația e disponibilă și în aplicație, în pagina **Documentație**.

## 6. Teste

```powershell
dotnet test                                  # backend (oprește Gateway-ul înainte)
cd apps/web; npx ng test --watch=false       # frontend
```

## 7. Ce NU se mută automat (de refăcut pe PC-ul nou)

- Cheile API (`dotnet user-secrets`) — vezi pasul 4.
- Modelele Ollama — vezi pasul 3.
- Taskurile din aplicație — momentan stau doar în memorie (se pierd la restart).

## Probleme cunoscute

| Simptom | Cauză | Rezolvare |
|---|---|---|
| `NU1101: Unable to find package` la restore | Feed NuGet global al firmei | Rulează din rădăcina repo-ului (se aplică `nuget.config`) |
| `Tried writing to closed dispatcher` la `ng build` | Node pe 32 de biți | Folosește Node x64 (vezi pasul 1) |
| `ng build` se oprește fără mesaj (exit `-2147483645`) | Cache Angular corupt | Șterge folderul `.angular` din `apps/web` |
| `dotnet build` nu poate copia `Gateway.dll` | Gateway-ul rulează | Oprește-l, apoi rebuild |
| `winget` dă eroare | Blocat de politica firmei | Folosește installerele oficiale (per-user) |
