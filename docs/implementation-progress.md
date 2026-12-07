# TERN – Umsetzungsfortschritt

## 1. Übernahme und Quellen

Stand: 2026-12-07. Implementierungsbranch: `codex/manual-moderation`. Ausgangscommit bei Übernahme: `5dc30ae9118b2a608f86077618948c40c96b4a05` (`updating next version`); damals kein Upstream und keine eigenen Commits gegenüber lokalem `develop`. Die Remote-Prüfung bei Übernahme bestätigte `main` und `develop` auf demselben Commit.

Bei Übernahme: 18 geänderte versionierte Dateien, nichts gestagt; zusätzlich unversionierte Moderationsmigration, Admin-Seiten/-APIs, `src/features`, `src/server`, `src/shared`, Tests, Skripte, `.env.example` und `docs/`. Die Bestandsaufnahme änderte nur Dokumentation und führte keinen Datenbankzugriff oder Deployment durch.

Moritz hat anschließend Commit und Push ausdrücklich freigegeben. Aufteilung: Implementierung einschließlich Tests, lokaler Testumgebung, Abhängigkeiten, Migration und diesem Fortschrittsbericht auf `codex/manual-moderation`; Projekt-/Workflow-Dokumentation (`AGENTS.md`, `docs/fork-pipeline.md`) als separater Commit auf dem darauf aufbauenden Branch `chore/project-setup-docs`. Der Implementierungsstand bleibt ein Zwischenstand ohne vollständige Abnahme.

Geprüft: Git-Status, Diffs, neue Implementierungsdateien, Tests, Skripte, Prisma-Schema/-Migration und Projektkonfiguration. Kein importierter Chat als Repo-Datei gefunden; frühere Prüfergebnisse sind damit nicht belegt. Der alte Bericht vom 2026-10-12 beschrieb noch alle fünf Pakete als offen und wird durch diesen Codeabgleich ersetzt.

## 2. Im Arbeitsverzeichnis umgesetzt, noch nicht vollständig abgenommen

### 2.1 Datenverträge und Zugriffsschutz

`src/features/questions/contracts.ts` bündelt Eingabe-, Entwurfs- und Freigabevalidierung sowie Koordinatenparser. Neue Freigaben verlangen genau drei verschiedene Antworten und vollständige Pflichtangaben; Nullkoordinaten bleiben erhalten. Einreichungen verwenden `lng`.

`src/server/auth/` und die Admin-APIs implementieren Passwortprüfung mit scrypt, Datenbanksessions mit Ablauf und Credential-Version, HttpOnly-/SameSite-Cookies, Origin-Prüfung und Datenbank-Ratenlimits. Öffentliche Fragenabfragen liefern nur `approved`. Alte direkte Schreibwege verlangen Adminzugang und verweigern danach Änderungen zugunsten der Moderation. Der alte KI-Prozessor ist gesperrt; auch der KI-Adapter wirft vor einem API-Aufruf unabhängig von einer Aktivierungsflag.

### 2.2 Manueller Moderationsablauf

`src/server/submissions/submit.ts` speichert Original, separaten vorgefüllten Entwurf und Mailauftrag zusammen. Idempotenzschlüssel und Payload-Hash schützen Wiederholungen; ähnliche Fragetexte werden als Duplikatverdacht verknüpft.

`src/server/moderation/service.ts` implementiert Speichern, Veröffentlichen, Ablehnen und Zurücknehmen in einer Transaktion mit Revisionsvergleich und Entscheidungsverlauf. Originalfelder werden dabei nicht verändert. Ein gespeicherter Entwurf ändert eine veröffentlichte Frage erst bei erneuter Freigabe. Alte `accepted`-Einreichungen gelten nur bei zugehöriger `approved`-Frage als veröffentlicht.

`src/app/admin/` und `src/features/moderation/` enthalten Login, gefilterten/paginierten Eingang, Originalansicht, Editor, Freigabeaktionen und erneutes Vormerken von Mail. Die additive Migration `20261012090000_manual_moderation` erweitert das Schema; ältere Migrationen sind unverändert. Eine Migration gegen eine Datenbank ist in dieser Übernahme nicht geprüft.

### 2.3 Mail, Einreichungsoberfläche und Datenhinweise

`src/server/notifications/service.ts` enthält Dateitransport für lokale Tests, SMTP, Versand-Lease, maximal fünf Versuche mit wachsender Wartezeit und manuelles Neu-Vormerken. `scripts/mail-worker.ts` verarbeitet höchstens zehn Aufträge je Aufruf; ein produktiver Scheduler ist nicht nachgewiesen.

`useSubmissionForm`, `ScreenSubmit` und `TextInput` verwenden gemeinsame Validierung, Feldfehler, Sende-/Erfolgszustand und Idempotenz. Der Menüeinstieg zum Einreichen ist ergänzt. `/terms` beschreibt manuelle Prüfung ohne KI und ohne persönliche Mailbestätigung. `scripts/maintenance.ts` entfernt abgelaufene Sessions/Zähler, alte Kontaktfelder und seit über 90 Tagen abgelehnte Beiträge. Laufplan und tatsächliche Ausführung sind offen.

## 3. Tatsächlich geprüft am 2026-12-07

Alle folgenden Kommandos wurden in `tern-worldwise/` mit vorhandenen Abhängigkeiten und Node `v22.18.0` ausgeführt:

| Prüfung | Ergebnis |
| --- | --- |
| `node --import tsx --test tests/contracts.test.ts` | 4/4 bestanden: Koordinaten, Einreichung, Entwurf/Freigabe, Passwort/interne Rücksprungziele. Nach Sandbox-Startfehler (`uv_os_get_passwd ENOMEM`) mit Freigabe außerhalb wiederholt. |
| `npx.cmd --no-install tsc --noEmit --incremental false` | Bestanden, Exit 0. |
| `npm.cmd run lint` | Exit 0, keine Fehler, 46 Warnungen, u. a. `any`, ungenutzte Variablen und Hook-Abhängigkeiten. |

PowerShell blockiert hier die `.ps1`-Wrapper von npm/npx; die mitgelieferten `.cmd`-Wrapper funktionieren. Keine neuen Tests hinzugefügt. Integrations- und HTTP-Tests nur gelesen, nicht ausgeführt. Kein Produktionsbuild, Browserlauf, echter SMTP-Versand oder Produktionsabnahme. Vorhandene `.next`-Artefakte sind kein Nachweis einer aktuellen Abnahme.

## 4. Begonnen und offen

### 4.1 Paket 4: isolierte Integration, Browser und Betrieb

`scripts/local-db.mjs` richtet PostgreSQL unter `.local-test/postgres` auf `127.0.0.1:55439/tern_test` ein. `scripts/local-app.mjs` startet Next mit expliziter lokaler DB, Test-Admin, deaktivierter KI und Dateitransport. `tests/integration.test.ts` prüft Idempotenz, Original/Entwurf, konkurrierende Veröffentlichung und Mail-Recovery; `tests/http.test.ts` prüft Zugriff, Origin, Sessions und API-Fehler. Beide benötigen eine migrierte lokale Datenbank; HTTP zusätzlich die lokale App auf Port 3000.

Playwright ist als Abhängigkeit ergänzt, aber Browsertests und Playwright-Konfiguration fehlen. Es gibt kein npm-Testskript und keine eingecheckte CI-/Deployment-Pipeline. Missbrauchsschutz ist implementiert, aber dessen Grenzen und Proxy-Konfiguration sind nicht praktisch abgenommen. Bei `TRUST_PROXY=false` teilen sich Anfragen einen Zähler je Scope/Zeitfenster.

### 4.2 Paket 5 und verbleibende Punkte

Spielzustand und Globus-Verantwortlichkeiten sind noch nicht umgebaut: `src/app/page.tsx` hat nur den neuen Menü-Callback; `GlobeView.tsx` ist unverändert. Der Einreichungs-Hook ist ausgelagert, daraus folgt keine abgeschlossene UI-Neustrukturierung.

Vor öffentlichem Betrieb fehlen konkrete Admin-/SMTP-/Hosting-Konfiguration, Wartungs- und Mail-Scheduler sowie Betreiber-/Dienstangaben. Vercel ist durch Moritz als Deployment-Plattform bestätigt; die Projekteinstellungen sind noch nicht geprüft. `PRIVACY_CONTACT_EMAIL` wird von `/terms` gelesen, fehlt aber in `.env.example`. Der deaktivierte KI-Adapter enthält noch unerreichbaren Altcode; hier nicht entfernt. Diese Punkte sind nicht durch die bestandenen Vertragstests abgedeckt.

## 5. Kleinster nächster Schritt

Zuerst den bereits vorhandenen DB-Integrationstest auf der isolierten Testdatenbank ausführen und einen dabei auftretenden Fehler gezielt beheben. Das prüft den zentralen Ablauf ohne zusätzliche Architektur oder neue Abhängigkeiten; die anschließende HTTP-/Browserabnahme kann darauf aufbauen.

### 5.1 Lokaler Ablauf für die Fortsetzung (noch nicht ausgeführt)

In `tern-worldwise/` zuerst `node scripts/local-db.mjs` in einem eigenen Terminal starten. In einem zweiten PowerShell-Terminal ausdrücklich nur diese Testverbindung setzen:

```powershell
$env:DATABASE_URL = 'postgresql://tern_test:local-test-only@127.0.0.1:55439/tern_test'
$env:DATABASE_URL_UNPOOLED = $env:DATABASE_URL
npx.cmd --no-install prisma migrate deploy
npx.cmd --no-install prisma generate
node --conditions=react-server --import tsx --test tests/integration.test.ts
```

Prisma-Kommandos vor Next/Studio ausführen, um Windows-DLL-Sperren zu vermeiden. `--conditions=react-server` wird für die direkt importierten `server-only`-Module benötigt. Keinen Reset und keinen Seed für diese Tests ausführen.

### 5.2 Danach

`node scripts/local-app.mjs` in einem weiteren Terminal starten und nach Bereitschaft `node --import tsx --test tests/http.test.ts` ausführen. Tests nacheinander laufen lassen; HTTP verändert Sessions der Testdatenbank. Anschließend den manuellen Einreichungs-/Moderationsablauf im Browser und den Build mit explizit lokaler Konfiguration prüfen. Ports sind für die Tests 3000/55439; der ältere README-Aufruf auf Port 8000 passt nicht ohne Anpassung zu deren festem Origin.

Moritz hat am 2026-12-07 klargestellt: Fork ist der Git-Desktopclient, das Deployment erfolgt über Vercel. Die ergänzende Datei `docs/fork-pipeline.md` liegt im separaten Setup-Branch `chore/project-setup-docs`. Konkrete Merge-/Deployment-Einstellungen werden auf Wunsch später geklärt; keine Abläufe aus Branch-Namen oder dem Vercel-README-Template ableiten.
