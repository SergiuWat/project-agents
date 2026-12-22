---
name: skill-authoring
description: Cum scrii un SKILL.md bun pentru agenții proiectului (frontmatter, descriere care declanșează skill-ul, structură, referințe). Folosește-l când creezi sau rescrii un skill propriu.
---

# Scrierea unui skill

Adaptat după `github/awesome-copilot` → `instructions/agent-skills.instructions.md` (MIT) și
`anthropics/skills` → `skill-creator` (Apache-2.0).

## Frontmatter

```markdown
---
name: angular-ui            # litere mici și cratime, max. 64 caractere
description: Ce face skill-ul ȘI când se folosește, cu cuvintele-cheie după care agentul îl va alege.
---
```

- **`description` decide dacă skill-ul e folosit.** Scrie *ce* face + *când* („Folosește-l pentru...”) + cuvinte-cheie.
  Modelele tind să ignore skill-urile cu descrieri vagi — fii explicit.
- YAML valid (descrierile cu `:` sau `#` se pun între ghilimele). Gateway-ul raportează în **Setări** frontmatter-ul invalid.

## Conținut

- Scrie doar ce **nu** știe deja un model: convențiile proiectului, capcanele (*gotchas*), deciziile luate și de ce.
- Imperativ și concret („Folosește X”, „Nu face Y, pentru că Z”). Explică *de ce* la regulile neevidente.
- Sub ~200 de linii; dacă crește, mută detaliile în `references/<subiect>.md` și leagă-le din `SKILL.md`
  (agentul le citește doar când are nevoie).
- Folderul poate avea `references/` (documentație), `scripts/` (scripturi rulate ca atare), `assets/` (fișiere folosite ca atare).
- Când există un skill oficial pentru aceeași tehnologie, skill-ul propriu are secțiunile **„Ordinea de prioritate”** și
  **„Ce suprascriem”** (vezi `skill-sourcing`).
- Textul în română (limba proiectului); termenii tehnici și codul rămân în engleză.

## Verificare

1. Gateway-ul îl încarcă fără probleme (pagina **Setări** / `dotnet test`).
2. Testează-l: dă unui agent un task tipic și verifică dacă a folosit skill-ul și a respectat regulile.
3. Treci skill-ul în `docs/skill-sources.md` (sursa: „scris de noi” sau adaptat după...).
