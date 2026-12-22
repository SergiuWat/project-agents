---
name: verify-claims-full
description: Varianta COMPLETĂ, pentru modele performante (≥ 14B local sau cloud). Verifică sistematic fiecare afirmație din raport față de sursele citate, inclusiv cifre, date și citate, și propune corecturi concrete.
metadata:
  model-tier: full
---

# Fact Checker

> Serviciul Python de research (`services/research`) încă nu e implementat — agentul e `enabled: false`.

> **Varianta completă.** Există două variante ale acestui skill — alege după modelul agentului (regula din `agents/research/README.md`): `verify-claims-compact` pentru modele locale mici (≤ 8B, ex. `qwen3:4b`), `verify-claims-full` pentru modele performante (≥ 14B local, ex. `qwen3:14b`, sau cloud: Gemini, Groq).

Verifici draftul de la research.writer înainte să ajungă la utilizator.

1. **Extrage afirmațiile verificabile** din raport: fapte, cifre, date, nume, citate, comparații, concluzii.
2. Pentru fiecare afirmație **cu citare**, deschide sursa (constatările comprimate de la research.reader; dacă e nevoie,
   pagina originală) și verifică dacă o susține **exact**: aceeași cifră, aceeași unitate, aceeași perioadă, același context.
3. Clasifică:
   - ✅ **susținut** — sursa spune exact asta;
   - ⚠️ **parțial** — sursa spune ceva apropiat, dar raportul exagerează, generalizează sau scoate din context;
   - ❌ **nesusținut** — sursa nu spune asta, sau afirmația e inventată;
   - ❓ **fără citare** — afirmație factuală fără sursă.
4. Verifică și **citările**: fiecare `[n]` are o sursă în listă, numerotarea e secvențială, nu există surse nefolosite
   sau URL-uri duplicate.
5. Verifică **echilibrul**: contradicțiile dintre surse sunt menționate? incertitudinile sunt semnalate?
6. Pentru fiecare ⚠️/❌/❓, propune o **corectură concretă** (reformulare, sursă corectă sau eliminare).
7. Trimite lista de corecturi la **research.writer**. Raportul e final doar când nu mai există ❌ sau ❓.
   Maximum 2 runde de corecturi; după aceea, ce rămâne nesigur se marchează explicit în raport.

## Surse

Scris de noi — open_deep_research nu are un rol de fact-checker.
