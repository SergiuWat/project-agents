---
name: ai-integration
description: Regulile PROIECTULUI pentru apelarea modelelor LLM din C# (orchestrator, agenți, tool calling, MCP) cu modele locale Ollama și provideri cloud gratuiți. Folosește-l împreună cu skill-urile oficiale technology-selection, agent-framework-builder-dotnet și dotnet-mcp-builder.
---

# Integrarea AI — regulile proiectului

## Ordinea de prioritate

1. **Skill-ul ăsta** (constrângeri hardware, cost, confidențialitate).
2. Skill-urile oficiale descărcate în acest agent:
   - `dotnet-ai-technology-selection` (echipa .NET) — ce bibliotecă alegi: **Microsoft.Extensions.AI** (`IChatClient`)
     ca abstracție, **Microsoft Agent Framework** pentru agenți și workflow-uri multi-pas; `references/ollama.md`.
   - `agent-framework-dotnet` (Microsoft) — `AIAgent`, `ChatClientAgent`, workflows.
   - `dotnet-mcp-builder` — servere/clienți MCP cu SDK-ul `ModelContextProtocol` 2.x.
3. Documentația actuală (Microsoft Learn) — API-urile AI se schimbă des; nu te baza pe sintaxă reținută din memorie.

## Ce suprascriem / ignorăm din skill-urile oficiale

| Skill-ul oficial | În proiectul ăsta |
|---|---|
| Exemple cu Azure OpenAI / Foundry / `DefaultAzureCredential` | **Nu folosim Azure.** Provideri: Ollama (local), Gemini și Groq (free tier) — `agents/providers.json`. |
| Versiuni fixe de pachete (ex. `Microsoft.Extensions.AI 9.*`, `OllamaSharp 5.*`) | Verifică ultima versiune stabilă pe nuget.org la momentul instalării. |
| Hosting în containere / cloud | Rulăm local, **fără Docker**. |

## Reguli

- **Local-first**: providerul implicit e Ollama (`http://localhost:11434`). Modelul fiecărui agent vine din `agent.json`
  (`provider` + `model`), nu e hardcodat.
- **Hardware**: laptop 4 GB VRAM → `qwen3:4b`; PC acasă 16 GB → `qwen3:14b` / `gemma4:12b`. Verifică modelul instalat
  (`GET /api/tags`) înainte de a-l folosi și dă un mesaj clar dacă lipsește („rulează `ollama pull <model>`”).
- **Modele mici (~4B)**: puține tool-uri per apel (ideal ≤ 5), descrieri scurte și precise, parametri simpli
  (string/număr), prompturi scurte. Limitează iterațiile (ex. `MaximumIterations`) și pune timeout pe fiecare apel.
- Tool-urile se definesc cu `AIFunctionFactory.Create` și `[Description]` pe metodă și parametri.
- **Nu amesteca** apeluri HTTP brute către provideri cu `IChatClient` în același flux.
- **Confidențialitate**: pe free tier (Gemini, Groq) datele pot fi folosite pentru antrenare → nu trimite cod sau date
  ale firmei. Cheile doar din `IConfiguration` (`dotnet user-secrets`).
- **MCP**: pentru tool-uri locale folosește transportul **stdio**; serverele stdio nu scriu nimic pe stdout în afară de
  protocol (log-urile pe stderr).
- Fiecare acțiune a unui agent care schimbă starea (task creat, progres) trece prin `TaskStore` + eveniment SignalR,
  ca UI-ul să o vadă live.
