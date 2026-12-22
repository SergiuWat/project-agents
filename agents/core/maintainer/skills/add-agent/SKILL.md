---
name: add-agent
description: Creează un agent nou (și categoria lui, dacă nu există) în folderul agents/.
---

# Adăugarea unui agent

Formatul exact este descris în `agents/README.md`. Pași:

1. Clarifică cu utilizatorul: **ce face** agentul, în ce **categorie** intră, ce **provider/model** folosește
   și cu ce agenți **colaborează**. Dacă lipsește ceva, întreabă — nu inventa.
2. Dacă categoria nu există, creează `agents/<categorie>/category.json` (alege un `icon` din Material Symbols
   și un `order` după cele existente).
3. Creează `agents/<categorie>/<agent>/agent.json` cu `id` = `<categorie>.<agent>`.
4. Creează cel puțin un skill în `agents/<categorie>/<agent>/skills/<skill>/SKILL.md`, cu frontmatter `name` + `description`.
5. Verifică: `provider` există în `agents/providers.json`; fiecare `collaborators[]` există; JSON-ul e valid.
6. Verifică în aplicație (pagina **Agenți**) sau cu `GET /api/categories` că agentul apare.
7. Spune-i utilizatorului ce mai trebuie de la el (vezi skill-ul `add-provider` pentru secrete/modele).
