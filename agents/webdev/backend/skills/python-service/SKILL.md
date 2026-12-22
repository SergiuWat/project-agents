---
name: python-service
description: Regulile PROIECTULUI pentru serviciile Python (ex. services/research) — uv, FastAPI, rulare locală fără Docker. Folosește-l împreună cu skill-ul oficial fastapi când creezi sau modifici un serviciu Python.
---

# Servicii Python — regulile proiectului

## Ordinea de prioritate

1. **Skill-ul ăsta**.
2. Skill-ul oficial **`fastapi`** (descărcat în acest agent): `Annotated` pentru parametri, dependențe reutilizabile,
   `def` pentru cod blocant și `async def` doar când chiar aștepți I/O non-blocant, tipuri de retur declarate, streaming
   cu `EventSourceResponse`.

## Ce suprascriem

| Skill-ul `fastapi` | În proiectul ăsta |
|---|---|
| Deploy pe FastAPI Cloud | Nu. Totul rulează local (exclus la descărcare). |
| Unelte recomandate în plus (Ruff, ty, SQLModel...) | Opționale; adaugă-le doar când e nevoie și documentează-le în `docs/SETUP.md`. |

## Reguli

- Fiecare serviciu stă în `services/<nume>/` cu propriul `pyproject.toml`; dependențele se adaugă cu `uv add <pachet>`.
- Python 3.11+ (instalat). Rulare în dev: `uv run fastapi dev`; testare: `uv run pytest`.
- **Fără Docker.** Pornirea împreună cu Gateway-ul se va face cu .NET Aspire (planificat) — până atunci, documentează
  comanda în `docs/running.md` și `scripts/start.ps1`.
- Comunicarea cu Gateway-ul: protocolul **A2A** (taskuri + status/stream). Tool-urile externe prin **MCP**.
- Apelurile LLM prin **LiteLLM**, cu providerul/modelul primit de la agent (vezi `agents/providers.json`); local-first (Ollama).
- Respectă `robots.txt` și pune timeout-uri pe toate cererile HTTP (`httpx`).
