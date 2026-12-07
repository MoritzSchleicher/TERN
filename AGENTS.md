# TERN – Projekteinstieg

## 1. Struktur und Einstiegspunkte

- `tern-worldwise/`: Next.js-App (App Router), React, TypeScript, Prisma/PostgreSQL; Versionen in `package.json` und `package-lock.json` prüfen.
- `tern-worldwise/src/app/page.tsx`: Quiz und Spielzustand; `src/components/GlobeView.tsx`: 3D-Globus; `src/components/screens/`: Spiel-/Einreichungsoberflächen; `src/app/api/`: Serverrouten.
- `tern-worldwise/prisma/`: Schema, Migrationen, Seed; `public/`: Karten, Texturen, Icons. `builds/` enthält ein historisches ZIP.
- Noch separat auf `codex/manual-moderation`: `src/app/admin/`, `src/app/api/admin/`, `src/features/`, `src/server/`, `src/shared/`, `scripts/`, `tests/` und `.env.example`. Diese gehören zur laufenden Moderationsimplementierung, nicht zum bisherigen Stand von `develop`.

## 2. Entwicklung und Prüfung

Kommandos im Ordner `tern-worldwise/` ausführen. Unter Windows PowerShell bei gesperrten `.ps1`-Wrappern `npm.cmd`/`npx.cmd` verwenden.

| Zweck | Kommando |
| --- | --- |
| Installation aus Lockfile | `npm.cmd ci` (führt `prisma generate` als postinstall aus) |
| Entwicklung | `npm.cmd run dev` (Standardport 3000) |
| Typprüfung | `npx.cmd --no-install tsc --noEmit --incremental false` |
| Lint | `npm.cmd run lint` |
| Produktionsbuild / Start | `npm.cmd run build` / `npm.cmd start` |

Nur auf Branches mit Moderationsimplementierung: `node --import tsx --test tests/contracts.test.ts`. Für DB-/HTTP-Tests dort zuerst `docs/implementation-progress.md`, Abschnitt 5, lesen; es gibt noch kein npm-Testskript. Geheimnisse nicht ausgeben oder committen. Build/Start nur mit bewusst gewählter Umgebung ausführen. Vor Prisma-CLI-Aufrufen Next/Studio stoppen (Windows-DLL-Sperre). Den Datenbank-Reset aus dem alten App-README nicht pauschal übernehmen.

## 3. Zusammenarbeit, Git und Genehmigungen

- Aufträge im genehmigten Umfang selbstständig bis zum Abschluss ausführen. Bereits erteilte Freigaben gelten weiter; keine wiederholten Bestätigungsfragen für einzelne notwendige Schritte. Nur bei blockierenden Unklarheiten oder zusätzlichem, nicht freigegebenem Umfang nachfragen.
- Moritz bevorzugt automatische Genehmigungsprüfung (Auto-review / „Approve for me“). Diese Präferenz ersetzt keine technischen Berechtigungen: `AGENTS.md` kann den App-Modus nicht aktivieren. Wenn eine technische Freigabe erforderlich bleibt, den konkreten Grund nennen und vorhandene passende Freigaben nutzen.
- Neue Arbeitsbranches von aktuellem `develop` erstellen; abgeschlossene Änderungen nach `develop` integrieren. Einen geprüften Gesamtstand erst nach ausdrücklichem Release-Auftrag nach `main` übernehmen. Fork ist der Git-Desktopclient, Vercel die Deployment-Plattform.
- Zuerst Branch, `git status` und – sofern vorhanden – `docs/implementation-progress.md` lesen. Vorhandene uncommittete Arbeit erhalten, nur beauftragten Umfang ändern und tatsächlich ausgeführte Prüfungen dokumentieren. Neue Abhängigkeiten und zusätzliche Tests vorher abstimmen.
- Commit, Push, Branch-Löschung und Produktionsmigration/-Deployment brauchen einen entsprechenden Auftrag; enthält der Auftrag diese Aktionen ausdrücklich, nicht erneut um dieselbe Freigabe bitten. Technisch erzwungene Genehmigungsdialoge sind davon getrennt.
- Standardmäßig Deutsch; Berichte, Pläne und Rückfragen hierarchisch mit eindeutigen Nummern gliedern.

## 4. Dokumentation

[Fork-/Vercel-Ablauf](docs/fork-pipeline.md), [Projektübersicht](README.md), [App-README](tern-worldwise/README.md). Der [Umsetzungsfortschritt auf codex/manual-moderation](https://github.com/MoritzSchleicher/TERN/blob/codex/manual-moderation/docs/implementation-progress.md) bleibt bei der Implementierung. Konkrete Vercel-Einstellungen sind noch nicht geprüft; der DB-Reset im App-README ist destruktiv.
