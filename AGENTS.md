# TERN – Projekteinstieg

## 1. Struktur und Einstiegspunkte

- `tern-worldwise/`: Next.js-App (App Router), React, TypeScript, Prisma/PostgreSQL; Versionen in `package.json` und `package-lock.json` prüfen.
- `tern-worldwise/src/app/page.tsx`: Quiz und Spielzustand; `src/components/GlobeView.tsx`: 3D-Globus; `src/components/screens/`: Spiel-/Einreichungsoberflächen; `src/app/api/`: Serverrouten.
- `tern-worldwise/prisma/`: Schema, Migrationen, Seed; `public/`: Karten, Texturen, Icons. `builds/` enthält ein historisches ZIP.
- Die manuelle Moderation mit Adminoberfläche, Serverdiensten, lokalen Prüfskripten und Tests ist seit Merge `d4a1cdf` auf `develop`. Aktuelles Sprintziel und nächste Schritte stehen ausschließlich in [TODO.md](TODO.md); Prüfnachweise stehen in [docs/implementation-progress.md](docs/implementation-progress.md).

## 2. Entwicklung und Prüfung

Kommandos im Ordner `tern-worldwise/` ausführen. Unter Windows PowerShell bei gesperrten `.ps1`-Wrappern `npm.cmd`/`npx.cmd` verwenden.

| Zweck | Kommando |
| --- | --- |
| Installation aus Lockfile | `npm.cmd ci` (führt `prisma generate` als postinstall aus) |
| Entwicklung | `npm.cmd run dev` (Standardport 3000) |
| Typprüfung | `npx.cmd --no-install tsc --noEmit --incremental false` |
| Lint | `npm.cmd run lint` |
| Produktionsbuild / Start | `npm.cmd run build` / `npm.cmd start` |

Vertragstests: `node --import tsx --test tests/contracts.test.ts`. Für DB-/HTTP-Tests zuerst `docs/implementation-progress.md`, Abschnitte 5 und 6, lesen; es gibt noch kein npm-Testskript. Geheimnisse nicht ausgeben oder committen. Build/Start nur mit bewusst gewählter Umgebung ausführen. Vor Prisma-CLI-Aufrufen Next/Studio stoppen (Windows-DLL-Sperre). Den Datenbank-Reset aus dem alten App-README nicht pauschal übernehmen.

## 3. Zusammenarbeit, Git und Genehmigungen

- Aufträge im genehmigten Umfang selbstständig bis zum Abschluss ausführen. Bereits erteilte Freigaben gelten weiter; keine wiederholten Bestätigungsfragen für einzelne notwendige Schritte. Nur bei blockierenden Unklarheiten oder zusätzlichem, nicht freigegebenem Umfang nachfragen.
- Moritz bevorzugt automatische Genehmigungsprüfung (Auto-review / „Approve for me“). Diese Präferenz ersetzt keine technischen Berechtigungen: `AGENTS.md` kann den App-Modus nicht aktivieren. Wenn eine technische Freigabe erforderlich bleibt, den konkreten Grund nennen und vorhandene passende Freigaben nutzen.
- Neue Arbeitsbranches von aktuellem `develop` erstellen; abgeschlossene Änderungen nach `develop` integrieren. Einen geprüften Gesamtstand erst nach ausdrücklichem Release-Auftrag nach `main` übernehmen. Fork ist der Git-Desktopclient, Vercel die Deployment-Plattform.
- Zuerst Branch, `git status`, `TODO.md` und `docs/implementation-progress.md` lesen. Vorhandene uncommittete Arbeit erhalten, nur beauftragten Umfang ändern und tatsächlich ausgeführte Prüfungen dokumentieren. Neue Abhängigkeiten und zusätzliche Testdateien vorher abstimmen.
- Dauerhafte Git-Freigabe von Moritz (2026-12-08): Beim Fortsetzen des beauftragten Sprints Arbeitsbranches selbstständig anlegen/wechseln, zusammengehörige Änderungen committen, nach bestandenen Prüfungen nach `develop` mergen und zu `origin` pushen. Branches nach Zusammenhang und Risiko schneiden, nicht pro Miniänderung. Keine erneute fachliche Freigabe für diese Schritte erforderlich. Arbeitsstände anderer Sessions erhalten; kein Force-Push, kein Umschreiben geteilter Historie und kein automatisches Branchlöschen.
- Produktionsmigration, Deployment, Release nach `main`, echter Mailversand und Branchlöschung brauchen weiterhin einen eigenen entsprechenden Auftrag. Technisch erzwungene Genehmigungsdialoge bleiben unabhängig von der dauerhaften Git-Freigabe bestehen.
- Standardmäßig Deutsch; Berichte, Pläne und Rückfragen hierarchisch mit eindeutigen Nummern gliedern.

## 4. Dokumentation

[Aktueller Sprintauftrag](TODO.md), [Prüf- und Fortschrittsbericht](docs/implementation-progress.md), [Fork-/Vercel-Ablauf](docs/fork-pipeline.md), [Projektübersicht](README.md), [App-README](tern-worldwise/README.md). Konkrete Vercel-Einstellungen sind noch nicht geprüft; der DB-Reset im App-README ist destruktiv.

## 5. Einstieg „Arbeite weiter am Projekt“

Bei „Arbeite weiter am Projekt“, „Mach weiter“ im Projektkontext oder einem vergleichbaren Fortsetzungsauftrag den Skill [tern-continue-project](.agents/skills/tern-continue-project/SKILL.md) lesen und anwenden. Falls er im Skillkatalog nicht angezeigt wird, die verlinkte Datei direkt lesen. Für reine Statusfragen keine Implementierung beginnen.

`TODO.md` ist der einzige aktive Sprintauftrag: Ziel, Paketstatus, Abnahmekriterien, nächste Aktion und Blocker dort pflegen. Den tatsächlichen Stand gegen Code/Git prüfen, das nächste ausführbare Paket sinnvoll unterteilen und innerhalb der Freigaben selbstständig bis zur Abnahme weiterarbeiten. `docs/implementation-progress.md` dokumentiert Ergebnisse und Prüfungen, ohne eine parallele Aufgabenliste zu führen. Bei fehlender Freigabe oder Information an unabhängigen erlaubten Schritten weiterarbeiten; nur bei erreichtem Ziel oder einem echten Blocker ohne ausführbare Restarbeit anhalten. Nach bestandenem Arbeitsschritt Git gemäß Abschnitt 3 abschließen. Keine neuen Sprintziele erfinden.
