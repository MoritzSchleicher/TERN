# TERN – Umsetzungsfortschritt

## 1. Übernahme und Quellen

Aktualisiert am 2026-12-08: Die lokale Moderationsabnahme ist ausgeführt und bestanden (Abschnitt 6). Abschnitte 1–4 dokumentieren den Übernahmestand vom 2026-12-07; die dort noch fehlenden Integrations-, HTTP-, Browser- und Build-Prüfungen werden durch Abschnitt 6 ergänzt. Eine Produktionsabnahme folgt daraus nicht.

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

## 5. Lokaler Prüfablauf

Der bei Übernahme kleinste nächste Schritt war der vorhandene DB-Integrationstest auf der isolierten Testdatenbank. Er und die anschließenden Prüfungen wurden am 2026-12-08 ausgeführt; Ergebnisse stehen in Abschnitt 6.

### 5.1 Datenbank, Migration und Integrationstest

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

## 6. Tatsächlich ausgeführt am 2026-12-08

### 6.1 Ausgangsstand und Isolation

Branch `codex/manual-moderation`, HEAD `b80079f0b6805e5009a86bb6458707a0bccd9c0a`; Arbeitsverzeichnis vor Beginn sauber, lokaler Upstream-Ref identisch. Im Checkout liegt keine `AGENTS.md`; die im Auftrag eingefügten Anweisungen wurden verwendet. Vor dem Start zeigte `netstat -ano -p tcp` keinen Listener auf 3000 oder 55439. Die ergänzende CIM-Prozessabfrage war wegen fehlender Rechte nicht verfügbar; daraus wurde kein Laufstatus abgeleitet.

Nur `postgresql://tern_test:local-test-only@127.0.0.1:55439/tern_test` verwendet, beide Prisma-Verbindungsvariablen ausdrücklich gesetzt. PostgreSQL mit `node scripts/local-db.mjs` gestartet; vorhandenes persistentes Datenverzeichnis weiterverwendet. Kein Reset, kein Seed, keine Produktionsdatenbank. Migration und Client-Generierung liefen vor Next; Studio wurde nicht gestartet. Erst nach bestandenem Integrationstest wurde `node scripts/local-app.mjs` gestartet, danach der HTTP-Test ausgeführt. Die Testdateien liefen nacheinander. Next vor dem Build beendet; am Ende auch PostgreSQL beendet und beide Ports ohne Listener geprüft.

### 6.2 Prüfungen und Ergebnisse

Alle Shell-Kommandos liefen in `tern-worldwise/` mit Node `v22.18.0`, Prisma Client `6.16.3` und Next `15.5.7`.

| Prüfung | Tatsächliches Ergebnis |
| --- | --- |
| `npx.cmd --no-install prisma migrate deploy` | Exit 0; Ziel `tern_test` auf `127.0.0.1:55439`, sieben Migrationen gefunden, keine ausstehend. Die Anwendung einer noch nicht eingespielten Moderationsmigration auf einen Altbestand wurde damit nicht erneut geprüft. |
| `npx.cmd --no-install prisma generate` | Exit 0; Client erfolgreich erzeugt, keine DLL-Sperre. |
| `node --conditions=react-server --import tsx --test tests/integration.test.ts` | 1/1 bestanden, Exit 0: konkurrierende idempotente Einreichung, Payload-Konflikt, Original/Entwurf, konkurrierende Freigabe, unveröffentlichte Entwurfsänderung, Zurücknahme, erneute Freigabe, Ablehnung und Mail-Recovery. Die Prisma-Ausgabe zum eindeutigen `submissionKey` gehört zum erfolgreich abgefangenen Konkurrenzfall. |
| `node --import tsx --test tests/http.test.ts` | 1/1 bestanden, Exit 0: unberechtigter Zugriff, falsche Zugangsdaten, fremder Origin, sichere Rücksprungadresse, HttpOnly-Cookie, deaktivierte KI, ungültiges JSON/Query, Logout und Sessionablauf. Der bestehende Test setzt den Ablauf aller lokalen Admin-Sessions zurück; Browserlogin erfolgte anschließend. |
| Manueller Chrome-Lauf gegen `http://localhost:3000` | Bestanden; Einzelheiten in 6.3. Kein automatisierter Playwright-Test hinzugefügt. |
| `node --conditions=react-server --import tsx scripts/mail-worker.ts` | Exit 0; mit expliziter lokaler DB, `NODE_ENV=development`, Dateitransport und deaktivierter KI. Neue Datei und Datenbankstatus geprüft (6.3). Kein SMTP-Versand. |
| `npx.cmd --no-install tsc --noEmit --incremental false` | Exit 0. |
| `npm.cmd run lint` | Exit 0, 0 Fehler und 46 bestehende Warnungen. |
| `npm.cmd run build` | Exit 0 nach freigegebener Wiederholung außerhalb der Sandbox; Kompilierung, Typen/Lint, 13 statische Seiten und Build-Traces abgeschlossen. |

Umgebungsfehler wurden getrennt von Produktfehlern behandelt: Datenbankstart und erster Integrationstest scheiterten in der Sandbox an `uv_os_get_passwd ENOMEM`; freigegebene Wiederholungen bestanden. HTTP-Test und Mail-Worker liefen wegen desselben tsx-Hindernisses ebenfalls mit Freigabe außerhalb. Der erste Build scheiterte am Netzwerkverbot (`EACCES`) beim Download von Geist, Geist Mono, Manrope und Newsreader durch `next/font`; dieselbe lokale Buildkonfiguration außerhalb der Sandbox bestand. Keine Codekorrektur war durch diese Prüfungen erforderlich. Keine neuen Abhängigkeiten oder Testdateien angelegt. Vertragstests aus Abschnitt 3 wurden diesmal nicht erneut ausgeführt.

### 6.3 Browser und Benachrichtigung

Im sichtbaren Chrome über „Frage einreichen“ den neuen Beitrag `cmxdw4wlz0000vq4k227x5gy9` angelegt: „Browserabnahme 2026-12-08: Wo liegt der Nullpunkt?“, richtige Antwort „Golf von Guinea“, optionale Angaben leer. Die Oberfläche bestätigte den Eingang und den unveröffentlichten Zustand. Mit dem Testadmin aus `scripts/local-app.mjs` angemeldet; Beitrag im Eingang und Originalansicht geprüft.

Im separaten Entwurf den Text auf „Browserabnahme 2026-12-08: Wo liegt 0 Grad Nord und Ost?“ geändert, „Nordpol“/„Berlin“, Kategorie Geografie, Testland, Koordinaten `0/0`, Wissenshäppchen und einen lokalen Quellenhinweis ergänzt. Speichern bestätigt und durch erneutes Öffnen geprüft. Die öffentliche Browserabfrage `/api/questions/?q=Browserabnahme%202026-12-08` lieferte vor Freigabe `total: 0`, nach Freigabe `total: 1` mit genau diesem Entwurf und Nullkoordinaten, nach Zurücknahme wieder `total: 0`. Anschließend mit Begründung abgelehnt; Bestätigung und weiterhin `total: 0` geprüft. Die erneut aufgeklappte Originalansicht enthielt weiter den ursprünglichen Fragetext und leere optionale Angaben.

Zusätzliche lokale DB-Leseprüfung bestätigte am Ende Revision 4, Einreichung und verknüpfte Frage `rejected`, unverändertes Original und vervollständigten Entwurf. Der Browser-Testbeitrag samt Entscheidungen bleibt erhalten und ist nicht öffentlich verfügbar. Der ältere Beitrag „Browserprüfung: Wo liegt Berlin?“ ist weiterhin vorhanden; er wurde nicht moderiert oder gelöscht. Die vorhandenen Tests verwenden ihre bestehenden Aufräumroutinen für selbst erzeugte Datensätze.

Mail-Worker ausdrücklich mit `MAIL_TRANSPORT=file`, `MAIL_OUTBOX_DIR=.local-test/mail`, `ADMIN_EMAIL=editor@example.invalid`, `APP_BASE_URL=http://localhost:3000`, leeren SMTP-Zugangsdaten und leerem OpenAI-Key ausgeführt. Die neue Datei `.local-test/mail/_tern-cmxdw4wlz0001vq4kmtddwno4_localhost_.json` enthält Testempfänger, ursprünglichen Fragetext und den korrekten lokalen Admin-Link. Datenbankstatus danach `sent`, `attempts: 1`, `lastError: null`. Die ältere Maildatei blieb erhalten. Vorhandene lokale Daten oder Artefakte allein wurden nicht als Testerfolg gewertet.

Der direkte Browserhost war nicht verfügbar; der Ablauf wurde über native Chrome-Steuerung ausgeführt. Fensteraktivierung und Tastennamen verursachten zunächst Eingabeprobleme; erst sichtbare Erfolgsbestätigungen und öffentliche Abfragen wurden als Ergebnis gezählt.

### 6.4 Explizite Konfiguration für Typen, Lint und Build

Für Typen/Lint waren DB, Basis-URL, Testadminname, Sessionsecret, deaktivierte KI, leerer OpenAI-Key, Dateitransport, lokales Outboxverzeichnis, Testempfänger, leere SMTP-Zugangsdaten und `TRUST_PROXY=false` ausdrücklich gesetzt. Für den Build zusätzlich den Testpassworthash wie im bestehenden Startskript erzeugt, `MAIL_FROM` geleert, `PRIVACY_CONTACT_EMAIL=privacy@example.invalid` und `NODE_ENV=production` gesetzt. Next meldet weiterhin das Laden von `.env`; die ausdrücklich gesetzten Prozessvariablen haben Vorrang. Die Datei selbst wurde nicht verändert.

Reproduzierbare Buildkonfiguration in PowerShell, anschließend `npm.cmd run build`:

```powershell
$env:DATABASE_URL = 'postgresql://tern_test:local-test-only@127.0.0.1:55439/tern_test'
$env:DATABASE_URL_UNPOOLED = $env:DATABASE_URL
$env:APP_BASE_URL = 'http://localhost:3000'
$env:ADMIN_NAME = 'editor'
$env:ADMIN_PASSWORD_HASH = node -e "const c=require('node:crypto'),s='1234567890abcdef1234567890abcdef';process.stdout.write('scrypt:'+s+':'+c.scryptSync('local-test-password',s,64).toString('hex'))"
$env:SESSION_SECRET = 'local-only-session-secret-01234567890123456789'
$env:AI_FILL_ENABLED = 'false'
$env:OPENAI_API_KEY = ''
$env:MAIL_TRANSPORT = 'file'
$env:MAIL_OUTBOX_DIR = '.local-test/mail'
$env:ADMIN_EMAIL = 'editor@example.invalid'
$env:SMTP_HOST = ''
$env:SMTP_USER = ''
$env:SMTP_PASSWORD = ''
$env:MAIL_FROM = ''
$env:TRUST_PROXY = 'false'
$env:PRIVACY_CONTACT_EMAIL = 'privacy@example.invalid'
$env:NODE_ENV = 'production'
```

Der Dateitransport wird vom Produktcode bei `NODE_ENV=production` absichtlich verweigert; der erfolgreiche Build ist kein Nachweis eines laufenden Produktions-Mailversands. Der Dateiversand wurde separat im lokalen Entwicklungsmodus tatsächlich ausgeführt. Kein Produktionsserver, Deployment oder echter Mailversand getestet.

### 6.5 Vor Übernahme nach develop und vor öffentlichem Betrieb

Die angeforderten lokalen Prüfungen sind bestanden; kein dabei nachgewiesener Produktfehler bleibt offen. Geändert wurde ausschließlich dieser Bericht. Vor einer Übernahme nach `develop` stehen die abschließende Code-/Migrationsprüfung und die ausdrückliche Git-Freigabe durch Moritz aus; ein Merge wurde nicht vorgenommen. Ein frisch migrierter Altbestand, Proxy-/Ratenlimitgrenzen und die reale Vercel-Konfiguration sind weiterhin nicht praktisch abgenommen.

Vor öffentlichem Betrieb bleiben Admin-/SMTP-/Hostingkonfiguration, Mail- und Wartungsscheduler sowie vollständige Betreiber-/Datenschutzhinweise einschließlich `PRIVACY_CONTACT_EMAIL` in der Beispielkonfiguration offen. 46 Lintwarnungen, Prisma-Konfigurationswarnungen und der unerreichbare KI-Altcode bleiben unverändert. Spielzustand und Globus bleiben ein separates Arbeitspaket. Keine zusätzliche CI oder Browser-Testdatei angelegt. Kein Commit, Push, Branchlöschen oder Deployment.

Commit-Message-Vorschlag für die reine Berichtsänderung: `docs: record local moderation acceptance results`.

## 7. Übergabe an den zentralen Sprintauftrag

Stand: 2026-12-08. Die geprüfte Moderationsimplementierung einschließlich Abschnitt 6 wurde auf ausdrücklichen Auftrag nach `develop` gemergt und gepusht (Merge-Commit `d4a1cdf`). Die Aussagen zum noch ausstehenden Merge in Abschnitt 6.5 beschreiben den Stand vor diesem Auftrag.

Die fünf offenen Pakete zur Betriebsabnahme wurden mit Voraussetzungen, Umfang und Abnahmekriterien nach [TODO.md](../TODO.md) übertragen. Diese Datei ist ab jetzt die einzige aktive Aufgabenliste. Die Paketplanung ist kein Nachweis einer Umsetzung; die fünf Betriebspakete sind weiterhin offen. Künftige Prüfergebnisse und Änderungen werden hier dokumentiert und aus der TODO verlinkt.

Der Fortsetzungsablauf ist in `AGENTS.md` und im Projektskill `.agents/skills/tern-continue-project/SKILL.md` hinterlegt. Der aktuelle Einrichtungsauftrag umfasst Workflow und Planung; mit der Betriebsabnahme wurde dabei noch nicht begonnen.

Geprüft: Skill-Frontmatter mit dem vorhandenen YAML-Parser, lokale Dateiverweise und `git diff --check`. Der Python-Validator war mangels Python nicht ausführbar; keine Abhängigkeit dafür installiert. Eine unabhängige rein lesende Trockenübung prüfte die Fortsetzung bei fortgeschrittenem Remote-Branch und bei fehlendem Zugang mit fremden lokalen Änderungen. Daraus wurde die ausdrückliche Remote-Synchronisierung vor jeder Integration ergänzt. Keine App-, DB- oder Betriebsprüfung in diesem Einrichtungsauftrag ausgeführt.

## 8. Isolierte Betriebsprüfungen am 2026-12-08

Ausgangsstand: sauberes `develop` auf `f44c407`, nach `git fetch origin` identisch mit `origin/develop`. Arbeitsbranch `codex/legacy-migration-check`. Node 22.18.0, Prisma Client 6.16.3, Next 15.5.7; vorhandene Abhängigkeiten verwendet. Keine neuen Testdateien oder Abhängigkeiten angelegt. Alle nachfolgend genannten Daten sind synthetisch. Der bestehende Bestand `127.0.0.1:55439/tern_test` wurde weder gestartet noch verändert.

### 8.1 Altbestandsmigration

Eigene persistente PostgreSQL-Instanz mit vorhandenem `embedded-postgres`, Datenverzeichnis `tern-worldwise/.local-test/legacy-postgres`, Port 55440, Benutzer `tern_legacy`. Eigentliche Altbestandsprüfung in `tern_legacy_acceptance`; lokale synthetische Zugangsdaten nur im Prozess verwendet. Kein Produktionszugriff und kein Datenbankreset.

Historischer Ausgangsstand: Schema und sechs Migrationen bis einschließlich `20260127185452_add_submission_retry_fields` per `git show 5dc30ae:tern-worldwise/...` nach `.local-test/legacy-prisma` kopiert. Der aktuelle Moderationsstand ergänzt ausschließlich die siebte Migration `20261012090000_manual_moderation`; die sechs älteren SQL-Dateien sind unverändert.

Ausgeführte Prisma-Kommandos in `tern-worldwise/`, beide Verbindungsvariablen ausdrücklich auf die lokale Prüfdatenbank gesetzt:

```powershell
$env:DATABASE_URL = 'postgresql://tern_legacy:local-legacy-only@127.0.0.1:55440/tern_legacy_acceptance'
$env:DATABASE_URL_UNPOOLED = $env:DATABASE_URL
npx.cmd --no-install prisma migrate deploy --config .local-test/legacy-prisma/prisma.config.ts
# Synthetischen Altbestand einfügen und vollständigen Snapshot erfassen.
npx.cmd --no-install prisma migrate deploy
```

Die lokale historische Konfiguration enthält `defineConfig({schema:'schema.prisma',migrations:{path:'migrations'}})` und liegt neben dem kopierten Schema. Wichtig: `--schema` allein genügt im Projekt nicht, weil `prisma.config.ts` den Migrationspfad separat festlegt. Ein erster noch leerer Probelauf in `tern_legacy_migration` hatte deshalb bereits sieben Migrationen angewendet; er zählt ausdrücklich nicht als Altbestandsnachweis. Die eigentliche Abnahme erfolgte anschließend frisch in `tern_legacy_acceptance` mit nachgewiesenen sechs Migrationen und noch fehlender Spalte `draft` vor der Befüllung.

Altbestand: ein Benutzer, vier Fragen (`approved`, `pending`, `processing`, `rejected`) mit Benutzerverknüpfung sowie acht Einreichungen. Fünf `accepted`-Fälle: jeweils Verknüpfung zu einer dieser vier Fragen und ein Fall ohne Frage; zusätzlich je eine `pending`-, `processing`- und `rejected`-Einreichung. Originale enthalten Antworten, Nullkoordinaten, synthetische Kontaktfelder, Zeitstempel, Ablehnungs-/Retrydaten.

Nach der Befüllung wandte das zweite Prisma-Kommando genau die Moderationsmigration an (Exit 0). Ein Inline-Node-Lauf mit dem vorhandenen PostgreSQL-Treiber verglich sämtliche Zeilen und alten Spalten von `User`, `Question` und `QuestionSubmission` gegen den Snapshot: identisch, einschließlich aller 17 alten Einreichungsspalten, IDs und Verknüpfungen. Alle acht Einreichungen haben danach `revision=0` und leere neue optionale Felder; sieben abgeschlossene Migrationen vorhanden. Lokale Artefakte: `.local-test/legacy-before.json`, `legacy-after.json`.

Moderationsprüfung mit `node --conditions=react-server --import tsx --input-type=module` über Inline-Code und echten HTTP-Abfragen gegen einen eigenen Next-Entwicklungsserver auf `127.0.0.1:3001`. Beide DB-Variablen auf `tern_legacy_acceptance`, KI deaktiviert, OpenAI-Key leer, ausschließlich lokaler Dateitransport, SMTP-Zugangsdaten leer, synthetischer Testadmin. Kein Mailversand während dieser Prüfung.

Ergebnisse: `getSubmission` meldet nur den `accepted`-Fall mit `approved`-Frage als veröffentlicht; die anderen vier als `legacyReview`. `/api/questions/?q=Legacy&take=50` liefert zunächst exakt die eine freigegebene Frage. Alten Beitrag `legacy-s-no-question` vervollständigt und mit Revision 0 gespeichert: weiterhin nur eine öffentliche Frage. Mit Revision 1 freigegeben: genau zwei öffentliche Fragen, neue Frage mit `0/0`, Verknüpfung und zwei Moderationsereignissen. Ursprüngliche Angaben einschließlich Kontakt-/Retrydaten und Zeitstempeln bleiben erhalten. Artefakt: `.local-test/legacy-publication.json`.

Prüfgrenzen und korrigierte Prüfansätze: Der direkte Import der HTTP-Route unter der React-Server-Bedingung scheiterte an Next/React-Context; deshalb echte HTTP-Abfragen verwendet. Der erste Vergleich eines Datums zwischen PostgreSQL-Treiber und Prisma zeigte unterschiedliche Zeitzoneninterpretationen eines `timestamp without time zone`; der abschließende Originalvergleich verwendete denselben Treiber wie der Vorher-Snapshot und bestand. Dies waren Prüfansatzfehler, keine nachgewiesenen Produktfehler. Der Next-Prozess wurde anschließend beendet.

### 8.2 Lokaler Mailbetrieb

Weitere separate Datenbank `tern_ops_acceptance` auf derselben lokalen Instanz erstellt und mit `npx.cmd --no-install prisma migrate deploy` vollständig migriert (Exit 0). Mailprüfungen als Inline-Node-Lauf mit `--conditions=react-server --import tsx --input-type=module`; DB ausdrücklich auf diese Datenbank gesetzt. `NODE_ENV=development`, `MAIL_TRANSPORT=file`, `MAIL_OUTBOX_DIR=.local-test/ops-mail`, `APP_BASE_URL=http://localhost:3001`, `ADMIN_EMAIL=editor@example.invalid`, KI deaktiviert, SMTP-Host/-Benutzer/-Passwort und OpenAI-Key leer.

Mit einer synthetischen Einreichung `ops-mail` nachgewiesen:

- Acht gleichzeitige Aufrufe von `notifyAdminOfSubmission`: genau ein Adapteraufruf und ein Versandversuch; Dateiversand mit korrektem Empfänger und Admin-Link tatsächlich geprüft.
- Nach Neu-Vormerken fünf kontrollierte Adapterfehler: nachvollziehbarer `lastError`, erneuter Versuch mit künftigem Termin, fünfter Fehler setzt `failed`; kein sechster automatischer Versand. Für die Prüfung wurden Wartezeiten durch gezieltes Zurücksetzen des synthetischen `nextAttemptAt` verkürzt.
- Manuelles Neu-Vormerken setzt Status und Versuche zurück. Künstlich abgelaufene Versand-Lease wird übernommen; lokaler Dateiversand erfolgreich, Status `sent`, Lease und Fehler geleert.

Kein SMTP, kein Scheduler und keine gehostete Mailkonfiguration eingerichtet. Diese lokale Vorbereitung ersetzt nicht die Betriebsabnahme von Paket 2.3.

### 8.3 Wartungskorrektur und isolierte Prüfung

Vor Änderung zwei Fälle in `tern_ops_acceptance` angelegt und das vorhandene `node --import tsx scripts/maintenance.ts` ausgeführt: Ein 100 Tage alter abgelehnter Beitrag mit Mailadresse blieb erhalten, weil die Kontaktbereinigung sein `updatedAt` auf jetzt setzte. Ein Beitrag mit `email=null` und `termsAccepted=true` behielt den Einwilligungswert. Beide Fehler anschließend durch Datenbankabfrage bestätigt.

Gezielte Korrektur: Das Prisma-`updateMany` für Kontaktfelder durch ein festes `$executeRaw`-Update ersetzt. Es leert `email` und `termsAccepted`, wenn eines der beiden Felder gesetzt ist, ohne den historischen Bearbeitungszeitpunkt zu ändern. Prisma-`@updatedAt` machte den bisherigen Aufruf ungeeignet; keine Änderung an Fristen, Schema oder Fragebestand. SQL bleibt innerhalb der vorhandenen Transaktion. Rein lesendes Agentenreview ohne Findings; Behauptung zur Timestamp-Erhaltung zusätzlich anhand Schema/Migrationen und tatsächlicher Datenbankprüfung kontrolliert.

Vorher-/Nachher-Prüfung mit synthetischen Daten und erneutem `node --import tsx scripts/maintenance.ts`:

- Zwei 100 Tage alte abgelehnte Beiträge, mit und ohne Kontaktfeld: gelöscht.
- Kürzlich abgelehnter, alter offener und alter akzeptierter Beitrag: erhalten. Alle Kontakt-/Einwilligungsfelder, einschließlich des Falls ohne Mailadresse: geleert. Zeitstempel sämtlicher verbleibender Beiträge identisch zum Vorher-Snapshot.
- Abgelaufene Session und RateBucket gelöscht; gültige Gegenstücke erhalten.
- Verknüpfte veröffentlichte Frage und bereits versandter Mailauftrag erhalten.
- Zweiter Wartungslauf: vollständig identischer erhaltener Zustand.
- Fehlerprobe gegen den absichtlich unbelegten lokalen Port 55441: sichtbarer Prisma-Verbindungsfehler und Exit 1; kein stiller Erfolg.

Artefakte: `.local-test/ops-maintenance-before.json`, `ops-maintenance-after.json`. Die vorhandene 90-Tage-Regel wird weiter anhand der letzten Bearbeitung (`updatedAt`) ausgewertet; die Betreiberbestätigung und ein produktiver Lauf stehen aus.

`npx.cmd --no-install tsc --noEmit --incremental false`: bestanden. `npm.cmd run lint`: Exit 0, keine Fehler, unverändert 46 Warnungen. `git diff --check`: bestanden. Ein erneuter App-Build war für diese Änderung am separat ausgeführten Wartungsskript und der Beispielkonfiguration nicht erforderlich. Datenbankstart und tsx waren in der Sandbox durch `uv_os_get_passwd ENOMEM` blockiert; freigegebene Wiederholungen außerhalb bestanden. Prisma-Deprecation-Warnungen bleiben bestehen.

### 8.4 Betriebsgrenzen und Übergabe

`PRIVACY_CONTACT_EMAIL=privacy@example.invalid` mit Hinweis auf die tatsächliche öffentliche Kontaktadresse in `.env.example` ergänzt. Keine Betreiberangaben erfunden und keine öffentlichen Texte als rechtlich abgenommen markiert.

Repository-Abgleich: keine lokale Vercel-Projektzuordnung; `docs/fork-pipeline.md` nennt lediglich das Teamdashboard. Plugin-Suche findet Vercel, aber ohne bestätigte Installation/Verbindung. Browser-Fallback wurde wegen konkurrierender Benutzereingaben beendet; Dashboard oder Projekteinstellungen wurden dabei nicht erreicht. Projekt/Zielumgebung, Datenbankzuordnung, Maildienst/Absender/Adminempfänger und Betreiber/Kontakt wurden gebündelt erfragt. Für die Wartung fehlt zusätzlich die Bestätigung der vorhandenen Fristen. Kein gehosteter Zugang, keine gehosteten Änderungen, Produktionsmigration, SMTP, produktive Wartung oder Release nach `main` aus diesen Prüfungen ableiten.

Moritz hat anschließend ausdrücklich zunächst Platzhalter und Debugbetrieb gewünscht. Der vorhandene Dateitransport bleibt die lokale Lösung; Empfängerplatzhalter und Dateiausgabe werden in `.env.example` erklärt. Ein echter Maildienst, Absender und Empfänger werden erst später eingerichtet. Dafür wurde kein neuer Transport oder Konfigurationsmechanismus gebaut.

Die aktive Fortsetzung und der genaue Paketstatus stehen ausschließlich in [TODO.md](../TODO.md). Die lokalen Prüfdaten und Artefakte bleiben unter dem ignorierten `.local-test/` erhalten; die eigene PostgreSQL-Instanz und Next wurden nach den Prüfungen gestoppt. Git-Abschluss: geprüfte Änderungen gemäß dauerhafter Freigabe nach `develop` integrieren, pushen und tatsächlichen Remote-Ref verifizieren. Commit-Vorschläge: `fix: preserve retention timestamps during maintenance` und `docs: record isolated operational acceptance and blockers`.

### 8.5 Bestätigte Hosting- und Mailentscheidungen

Die Änderungen aus Abschnitt 8 wurden unter `2f663b2` nach `develop` integriert und gepusht; tatsächlicher Remote-Ref und sauberer Status wurden geprüft.

Anschließende rein lesende Browserprüfung am 2026-12-08: [Vercel-Projekt `tern`](https://vercel.com/moritzschleichers-projects/tern) im angemeldeten Chrome erreichbar. Die Projektübersicht bestätigt Produktion unter `https://tern-nu.vercel.app/`, Branch `main`, Commit `5dc30ae9118b2a608f86077618948c40c96b4a05`, Status Ready. Für `develop` wird eine separate bereite Preview angezeigt. Datenbank, Umgebungsvariablen, Proxy und Adminzugang wurden dabei nicht geprüft. Keine gehosteten Einstellungen geändert und kein Deployment ausgelöst. Die zuvor fehlende Projektzuordnung und der Browserzugang aus Abschnitt 8.4 sind damit geklärt.

Moritz bestätigt Resend für späteren automatischen Versand und mailbox.org für das künftige Adminpostfach; das Postfach richtet er später selbst ein. Konkrete Adresse und Absender bleiben offen. Vercel-Plugin wird vorerst weggelassen; Browserzugang genügt für die bisherige Sichtung. Platzhalter und lokaler Dateitransport bleiben bestehen. Diese Entscheidungen sind keine Freigabe für echten Versand oder Produktionsänderungen.

Geprüft für diese reine Dokumentationsänderung: Abgleich mit der beobachteten Vercel-Projektübersicht und den ausdrücklichen Nutzerentscheidungen sowie `git diff --check`. Keine erneuten App-/DB-Tests erforderlich.
