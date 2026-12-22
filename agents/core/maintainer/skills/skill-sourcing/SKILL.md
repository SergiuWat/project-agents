---
name: skill-sourcing
description: Procesul prin care se caută, se verifică și se adaugă skill-uri existente (oficiale sau din comunitate) pentru agenți, în loc să fie scrise de la zero. Folosește-l ori de câte ori se adaugă un agent, o tehnologie nouă în stack sau se cere „caută skill-uri pentru X”.
---

# Găsirea skill-urilor (skill sourcing)

## Cine face cercetarea

- **Acum** (până când echipa Research rulează): asistentul AI care dezvoltă proiectul (sesiunea Copilot), la cererea
  utilizatorului sau a agentului `agent-maintainer`.
- **După** ce agenții `research.*` sunt activi: cererea se trimite echipei Research (`research.planner` primește taskul,
  vezi skill-ul lui `skill-research`). Maintainer-ul doar aplică rezultatul.

## Unde cauți, în ordinea priorității

1. **Surse oficiale ale vendorului**: `angular/skills`, `dotnet/skills`, `microsoft/agent-framework` (`skills/`),
   repo-ul framework-ului (ex. `fastapi/fastapi` → `.agents/skills/`), ghidurile AI oficiale (angular.dev/ai, llms.txt),
   servere MCP oficiale (ex. `ng mcp`, Microsoft Learn MCP).
2. **`github/awesome-copilot`** (skills, instructions, agents — MIT).
3. **`anthropics/skills`** (Apache-2.0; bun mai ales pentru metodologie, ex. `skill-creator`).
4. Colecții din comunitate bine întreținute. Evită repo-urile fără licență, fără activitate sau marcate *deprecated*
   (ex. `analogjs/angular-skills` trimite la `angular/skills`).

## Ce verifici pentru fiecare candidat

- **Licența** — citește fișierul `LICENSE` (sau `license:` din frontmatter). Fără licență clară = nu se folosește.
- **Actualitatea** — data ultimului commit; versiunea tehnologiei pe care o țintește (ex. Angular 22, .NET 10).
- **Conflicte cu proiectul** — `AGENTS.md`: Angular Material (nu Tailwind), fișiere fără sufix, Minimal APIs,
  fără Docker, fără Azure, local-first (Ollama), date ale firmei doar local.
- **Conținutul real** — citește regulile, nu doar descrierea.

## Cum îl adaugi

- **Skill bun și întreținut de vendor → îl descarci neschimbat** („vendoring”):
  1. adaugă o intrare în `agents/vendor-skills.json` (`target`, `repo`, `branch`, `path`, `license`, `licenseUrl`,
     `exclude` + `excludedBecause`, `why`);
  2. rulează `powershell -ExecutionPolicy Bypass -File scripts/update-skills.ps1 -Only <nume>`;
  3. scriptul fixează commit-ul și scrie `SOURCE.md` + `LICENSE.txt`. **Nu edita** fișierele descărcate.
- **Conflicte sau lipsuri → skill-ul propriu al proiectului** (ex. `angular-ui`, `aspnet-api`): secțiunile
  „Ordinea de prioritate” și „Ce suprascriem” spun clar ce înlocuiește regulile oficiale.
- **Doar idei/flux de lucru utile** (ex. prompturile unui proiect open-source) → le adaptezi în skill-ul propriu și
  treci sursa + licența în secțiunea „Surse” a skill-ului.
- **Nimic bun găsit** → scrii skill-ul de la zero (vezi `skill-authoring`) și notezi lipsa.

## La final

- Actualizează `docs/skill-sources.md` (ce s-a folosit, de unde, licență, ce lipsește).
- Rulează `dotnet test` (verifică frontmatter-ul skill-urilor și documentația).
- Actualizarea periodică: rulează din nou `scripts/update-skills.ps1` și verifică diff-ul cu git înainte de commit.
