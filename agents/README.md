# agents/ — definițiile agenților

Acest folder este **sursa unică de adevăr** pentru agenții aplicației. Gateway-ul (`src/Gateway`) îl citește la fiecare cerere, deci orice modificare apare imediat în dashboard.

## Structură

```
agents/
  providers.json                 # providerii LLM (Ollama, Gemini, Groq...)
  <categorie>/
    category.json                # metadata categorie
    <agent>/
      agent.json                 # definiția agentului
      skills/
        <skill>/SKILL.md         # un skill = instrucțiuni (+ scripturi opționale)
```

## `category.json`

```json
{ "id": "webdev", "name": "Web Development", "description": "...", "icon": "code", "order": 2 }
```

`icon` = nume de icon [Material Symbols](https://fonts.google.com/icons).

## `agent.json`

```json
{
  "id": "webdev.ui",
  "name": "UI Developer",
  "description": "Ce face agentul.",
  "provider": "ollama",
  "model": "qwen3:4b",
  "enabled": true,
  "collaborators": ["webdev.backend"]
}
```

- `id` = `<categorie>.<folder-agent>` (unic).
- `provider` trebuie să existe în `providers.json`.
- `collaborators` = agenții cu care comunică direct (ex. UI ↔ Backend prin contractul API).
- `enabled: false` = agent planificat, încă neimplementat.

## `SKILL.md` (format Agent Skills)

```markdown
---
name: angular-ui
description: Când și pentru ce se folosește skill-ul (o propoziție).
---

# Instrucțiuni detaliate...
```

Frontmatter-ul e YAML (sunt acceptate și descrieri pe mai multe rânduri). Cum scrii un skill bun: skill-ul
`core/maintainer/skills/skill-authoring`.

## Skill-uri oficiale descărcate (vendored)

Folderele care conțin `SOURCE.md` + `LICENSE.txt` (ex. `webdev/ui/skills/angular-developer`) sunt copii **neschimbate**
ale unor skill-uri oficiale, listate în `vendor-skills.json` și actualizate cu `scripts/update-skills.ps1`.
**Nu le edita** — regulile proiectului se pun în skill-urile proprii (care au prioritate). Detalii: `docs/skill-sources.md`.

## `providers.json`

Fiecare provider declară ce **secrete** îi trebuie (`requiredSecrets`). Secretele NU se pun în repo —
se setează cu `dotnet user-secrets` (vezi `docs/SETUP.md`). Pagina **Setări** arată ce lipsește.
