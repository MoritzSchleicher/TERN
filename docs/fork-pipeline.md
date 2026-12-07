# TERN – Pipeline über Fork

## 1. Belegter Git-Stand

Stand: 2026-12-07. Quellen: `.git/config`, `git branch -avv`, `git log`, `git status`, `git ls-remote`, Repo-Dateiliste sowie `tern-worldwise/package.json`, `next.config.ts`, Prisma-Konfiguration und Skripte.

- Ein Remote: `origin` → `https://github.com/MoritzSchleicher/TERN.git` für Fetch und Push. Kein `upstream` und kein zweiter Fork-Remote konfiguriert.
- `main` verfolgt `origin/main`, `develop` verfolgt `origin/develop`. Beide stehen lokal und laut aktuellem `git ls-remote` auf `5dc30ae9118b2a608f86077618948c40c96b4a05`.
- Bei Übernahme lag die Moderationsimplementierung uncommittet auf `codex/manual-moderation`, ohne Upstream und mit demselben Ausgangscommit. Für die anschließend freigegebene Versionierung bleibt die Implementierung einschließlich Fortschrittsbericht auf diesem Branch; `AGENTS.md` und diese Datei bilden einen separaten Commit auf dem darauf aufbauenden Branch `chore/project-setup-docs`.
- Weitere `feature/*`-Branches sind vorhanden. Deren Namen belegen keine verbindliche Merge-Reihenfolge oder Pull-Request-Pflicht.

## 2. Belegte technische Schritte und Grenzen

### 2.1 Lokale Prüfung und Build

Die Anwendung liegt unter `tern-worldwise/`. npm bietet `dev`, `build`, `start`, `lint`, `postinstall` und `db:seed`. `postinstall` generiert den Prisma-Client; es führt keine Migration aus. `build` ruft `next build` auf, `start` ruft `next start` auf. Die vorhandenen Node-Tests müssen direkt gestartet werden; Ablauf und Ergebnisse stehen in [implementation-progress.md](implementation-progress.md).

`next.config.ts` setzt `trailingSlash: true` und deaktiviert Bildoptimierung. Es gibt keinen konfigurierten statischen Export. Admin/API-Routen und Prisma benötigen Serverbetrieb. Der Build verwendet Google-Schriften über `next/font/google`.

### 2.2 CI, Veröffentlichung und Betrieb

Keine Workflowdateien unter `.github/workflows`, keine andere eingecheckte CI-, Container- oder Deployment-Konfiguration gefunden. Lokale `.git/hooks` enthalten nur `.sample`-Dateien; `core.hooksPath` ist in der lokalen Git-Konfiguration nicht gesetzt. Das belegt keine externen GitHub-App-Integrationen oder Hosting-Einstellungen.

Das App-README enthält unter „Deploy on Vercel“ (Zeile 79) das allgemeine Next.js/Vercel-Template und nennt PostgreSQL/Neon. Moritz hat am 2026-12-07 bestätigt: Fork wird ausschließlich für die Git-Versionierung verwendet; das Deployment erfolgt über Vercel im [Dashboard moritzschleichers-projects](https://vercel.com/moritzschleichers-projects). Diese Zuordnung stammt aus der Nutzerauskunft; die Vercel-Projekteinstellungen wurden nicht eingesehen. Deployment-Trigger, Zielbranch und Produktionsdatenbank sind daraus nicht bekannt. Das ZIP unter `builds/` belegt ebenfalls keinen aktuellen Release-Prozess.

Migrationen liegen unter `prisma/migrations/`; eine automatische Ausführung beim Deployment ist nicht definiert. `scripts/mail-worker.ts` verarbeitet einen begrenzten Mail-Batch und muss wiederholt aufgerufen werden. `scripts/maintenance.ts` verändert/löscht Daten und benötigt einen bewusst eingerichteten Betriebsablauf. Scheduler, ausführende Umgebung und Zuständigkeit sind nicht nachgewiesen.

## 3. Bestätigter Ablauf und verbleibende Lücken

**Bestätigt:** Fork ist der Git-Desktopclient für die lokale Versionierung; Remote-Repository auf GitHub unter `MoritzSchleicher/TERN`; Deployment über Vercel.

**Bewusst vertagt:** Merge-Ziel und Reihenfolge (`develop`/`main`), Merge lokal oder per PR sowie der in Vercel konfigurierte Produktionsbranch und automatische oder manuelle Deployment-Auslöser. Moritz möchte diese Einstellungen später klären; deshalb wird keine konkrete Klick- oder Mergefolge als bestehender Prozess ausgegeben.

**Offen – anschließend konkret zu dokumentieren:** Wo laufen erforderliche Prüfungen, Migrationen, Mail-Worker und Wartung? Wer löst sie aus, und wie wird ein fehlgeschlagenes Deployment behandelt? Keine Annahme aus dem Vercel-Template treffen.

Diese Datei beschreibt den überprüfbaren Teil der bestehenden Pipeline und markiert die unbelegten Übergänge. Sie führt keine neue CI oder Merge-Strategie ein. Commit und Push der beiden getrennten Arbeitsstände wurden anschließend ausdrücklich freigegeben. Eine Zusammenführung oder manuelle Bereitstellung ist damit nicht beauftragt.
