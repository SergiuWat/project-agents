---
name: add-provider
description: Adaugă un provider LLM (local sau cloud) sau un model nou și îi spune utilizatorului ce trebuie să facă.
---

# Adăugarea unui provider / model

## Model local nou (Ollama)

1. Verifică VRAM-ul disponibil (`nvidia-smi`). Regulă: modelul trebuie să încapă în VRAM cu ~1 GB rezervă.
   - 4 GB VRAM → max ~4B parametri (ex. `qwen3:4b`).
   - 16 GB VRAM → până la ~14B (ex. `qwen3:14b`, `gemma4:12b`).
2. Cere-i utilizatorului să ruleze `ollama pull <model>` (sau rulează tu comanda, dacă ai acces la terminal).
3. Adaugă modelul în `models[]` la providerul `ollama` din `agents/providers.json`.

## Provider cloud nou

1. Adaugă o intrare în `agents/providers.json` cu `id`, `name`, `kind: "cloud"`, `baseUrl`, `models`,
   `requiredSecrets` (ex. `"Providers:<id>:ApiKey"`) și `notes` (de unde se obține cheia, limitele free tier).
2. **Nu scrie niciodată cheia în repo.** Spune-i utilizatorului exact comanda:

   ```powershell
   dotnet user-secrets set "Providers:<id>:ApiKey" "<cheia>" --project src/Gateway
   ```

3. Pagina **Setări** din aplicație arată dacă secretul e configurat.

## Ce îi comunici utilizatorului

Încheie mereu cu o listă clară „**Am nevoie de la tine:**” (chei, comenzi de rulat, decizii), sau „nimic” dacă e gata.
