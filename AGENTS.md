# TERN – Projekteinstieg

## 1. Struktur und Einstiegspunkte

- `tern-worldwise/`: Next.js-App (App Router), React, TypeScript, Prisma/PostgreSQL; Abhängigkeiten in `package.json` und `package-lock.json` prüfen.
- `tern-worldwise/src/app/page.tsx`: Quiz und Spielzustand; `src/components/GlobeView.tsx`: 3D-Globus; `src/components/screens/`: Spiel-/Einreichungsoberflächen.
- `tern-worldwise/src/app/admin/` und `src/app/api/admin/`: Moderation und Login; `src/app/api/questions/`: öffentliche Fragen und Einreichung.
- `tern-worldwise/src/features/`: Datenverträge, Einreichungs-Hook, Moderations-UI; `src/server/`: Auth, Moderation, Einreichung, Benachrichtigung; `src/shared/`: HTTP-Client.
- `tern-worldwise/prisma/`: Schema, Migrationen, Seed; `scripts/`: lokale Umgebung und Betrieb; `tests/`: vorhandene Node-Tests; `public/`: Karten, Texturen, Icons. `builds/` enthält ein historisches ZIP.

## 2. Entwicklung und Prüfung

Kommandos im Ordner `tern-worldwise/` ausführen. Unter Windows PowerShell bei gesperrten `.ps1`-Wrappern `npm.cmd`/`npx.cmd` verwenden.

| Zweck | Kommando |
| --- | --- |
| Installation aus Lockfile | `npm.cmd ci` (führt `prisma generate` als postinstall aus) |
| Entwicklung | `npm.cmd run dev` (Standardport 3000) |
| Typprüfung | `npx.cmd --no-install tsc --noEmit --incremental false` |
| Lint | `npm.cmd run lint` |
| Vertragstests | `node --import tsx --test tests/contracts.test.ts` |
| Produktionsbuild / Start | `npm.cmd run build` / `npm.cmd start` |

Für lokale DB-/HTTP-Tests die explizite Isolation und Reihenfolge in [Umsetzungsfortschritt, Abschnitt 5](docs/implementation-progress.md#5-kleinster-nächster-schritt) verwenden. Es gibt noch kein npm-Testskript. `.env.example` beschreibt Konfiguration; Geheimnisse nicht ausgeben oder committen. Build/Start nur mit bewusst gewählter Umgebung ausführen. Vor Prisma-CLI-Aufrufen Next/Studio stoppen (Windows-DLL-Sperre). Den Datenbank-Reset aus dem alten App-README nicht pauschal übernehmen.

## 3. Arbeitsregeln und Dokumentation

Zuerst [Umsetzungsfortschritt](docs/implementation-progress.md), Branch und `git status` lesen. Vorhandene uncommittete Arbeit erhalten, nur beauftragten Umfang ändern und tatsächlich ausgeführte Prüfungen dokumentieren. Neue Abhängigkeiten und zusätzliche Tests vorher abstimmen. Keine Commits, Pushes, Branch-Löschungen oder Produktionsmigrationen/-Deployments ohne ausdrückliche Freigabe.

[Fork-Pipeline und offene Betriebsfragen](docs/fork-pipeline.md), [Projektübersicht](README.md), [App-README](tern-worldwise/README.md). Fork dient der Git-Versionierung; Deployment erfolgt laut Moritz über Vercel. Konkrete Deployment-Einstellungen stehen nicht im README; dessen DB-Reset ist destruktiv.
