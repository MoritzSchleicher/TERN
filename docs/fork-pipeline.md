# TERN – Versionierung mit Fork und Deployment über Vercel

## 1. Vereinbarter Branch-Ablauf

Stand: 2026-12-07. Moritz verwendet Fork als Git-Desktopclient und Vercel für Deployments. Sein bestehender Ablauf wird beibehalten:

1.1 Neue Arbeitsbranches vom aktuellen `develop` abzweigen.

1.2 Abgeschlossene Änderungen nach `develop` zusammenführen und dort gemeinsam prüfen. Neue Branches erben die dort vorhandene Projekt-/Workflow-Dokumentation. Bereits bestehende Branches erhalten spätere Änderungen an `develop` erst durch bewusste Übernahme.

1.3 Wenn Moritz mit dem Gesamtstand zufrieden ist, `develop` nach `main` übernehmen und den Release über Vercel veröffentlichen. Moritz nannte diesen Branch im Gespräch „master“; im tatsächlich konfigurierten Repository heißt er `main`. Es wird kein zusätzlicher `master` angelegt.

Das ist eine vereinfachte Struktur mit Integrations- und Release-Branch. Es werden keine zusätzlichen Release-Branches oder festen PR-Vorgaben eingeführt. Die konkrete Bedienung beim Merge und der technische Deployment-Auslöser in Vercel bleiben bis zur späteren Klärung offen.

## 2. Git-Konfiguration und getrennte Arbeitsstände

Quellen: `.git/config`, Branch-/Commit-Historie, `git status`, `git ls-remote` und Nutzerauskunft.

- `origin` zeigt für Fetch/Push auf `https://github.com/MoritzSchleicher/TERN.git`; kein zweiter Remote namens `upstream`.
- `main` und `develop` verfolgen die gleichnamigen Branches auf `origin`. Vor Übernahme dieser Dokumentation standen beide auf `5dc30ae9118b2a608f86077618948c40c96b4a05`; ein Remote-Branch `master` wurde nicht gefunden.
- `codex/manual-moderation`, Commit `b80079f`: laufende Implementierung mit Tests, lokaler Testumgebung und Fortschrittsbericht, noch nicht vollständig abgenommen.
- `chore/project-setup-docs`, Commit `84a1a91`: ursprünglicher Setup-Dokumentationscommit auf Basis der Implementierung.
- Für `develop` wird ausschließlich der Inhalt des Setup-Commits übernommen und an den dortigen Stand sowie diese Arbeitsregeln angepasst. Ein Merge des gesamten Setup-Branches würde auch den unfertigen Implementierungscommit übernehmen und ist deshalb nicht der gewählte Weg.

## 3. Lokale Prüfung und Build

Die Anwendung liegt unter `tern-worldwise/`. npm bietet `dev`, `build`, `start`, `lint`, `postinstall` und `db:seed`. `postinstall` generiert den Prisma-Client, führt aber keine Migration aus. `build` ruft `next build` auf, `start` ruft `next start` auf. Kommandos stehen in [AGENTS.md](../AGENTS.md).

`next.config.ts` setzt `trailingSlash: true` und deaktiviert Bildoptimierung. Es gibt keinen konfigurierten statischen Export. API-Routen und Prisma benötigen Serverbetrieb. Der Build verwendet Google-Schriften über `next/font/google`.

Die Moderations-/HTTP-Tests und lokalen Testskripte gehören derzeit zum separaten Implementierungsbranch. Ergebnisse und Ablauf: [Umsetzungsfortschritt](https://github.com/MoritzSchleicher/TERN/blob/codex/manual-moderation/docs/implementation-progress.md).

## 4. Vercel und noch offene Betriebsdetails

Deployment-Plattform laut Moritz: [Vercel-Dashboard moritzschleichers-projects](https://vercel.com/moritzschleichers-projects). Das App-README enthält zusätzlich einen allgemeinen Next.js/Vercel-Hinweis und nennt PostgreSQL/Neon. Die Vercel-Projekteinstellungen wurden nicht eingesehen; der vereinbarte Release-Branch `main` ist deshalb noch keine Bestätigung der dort tatsächlich gesetzten Produktionsbranch-Einstellung.

Keine eingecheckten CI-Workflows oder andere CI-/Container-/Deployment-Konfiguration gefunden. Lokale Git-Hooks enthalten nur `.sample`-Dateien; lokal ist kein `core.hooksPath` gesetzt. Externe GitHub-App-/Hosting-Integrationen sind dadurch nicht ausgeschlossen. Das ZIP unter `builds/` belegt keinen aktuellen Release-Prozess.

Bewusst später zu klären: automatischer oder manueller Vercel-Deployment-Auslöser, Produktions-/Preview-Einstellungen, erforderliche Prüfungen, Migrationen und Fehlerbehandlung. Eine automatische Migration beim Deployment ist im Repo nicht definiert.

Der Implementierungsbranch ergänzt `scripts/mail-worker.ts` für begrenzte Versand-Batches und `scripts/maintenance.ts` für Datenbereinigung. Scheduler, ausführende Umgebung und Zuständigkeit sind noch nicht nachgewiesen. Diese Skripte wurden bei der Dokumentationsübernahme nicht ausgeführt.
