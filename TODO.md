# TERN – aktueller Sprint

## 1. Ziel und Ausgangsstand

Stand: 2026-12-08. **Sprintziel: Die manuelle Moderation für den öffentlichen Betrieb vorbereiten und die fünf Betriebspakete nachweisbar abnehmen.** Produktionsschritte werden erst nach ausdrücklicher Freigabe ausgeführt. Eine fehlende Freigabe wird als Blocker dokumentiert und gilt nicht als bestandene Abnahme.

Die Moderationsimplementierung ist auf `develop` gemergt und gepusht (`d4a1cdf`). Lokale DB-Integration, HTTP, Browserablauf, Dateiversand, Typen, Lint und Produktionsbuild wurden geprüft; Lint hat 46 bestehende Warnungen. Nachweise und lokale Konfiguration: [Fortschrittsbericht, Abschnitt 6](docs/implementation-progress.md#6-tatsächlich-ausgeführt-am-2026-12-08). Die folgende Planung ersetzt die bisherige aktive Paketliste in dessen Abschnitt 7.

**Aktuelle Aktion:** Paket 2.1 bestanden; lokale Vorbereitungen abgeschlossen. Moritz wünscht zunächst Platzhalter und Debugbetrieb. Vercel-Projekt und Branchzuordnung sind inzwischen im Browser bestätigt. Beim nächsten Fortsetzungsauftrag die verbleibende Vercel-Konfiguration einschließlich Datenbank-/Umgebungstrennung rein lesend prüfen; reale Mail-/Betreiberkonfiguration bleibt zurückgestellt.

**Arbeitsstand:** Arbeitsbranch `codex/legacy-migration-check`, Abschlussziel `develop` mit geprüftem Remote-Stand; Branch bleibt erhalten. Wartungskorrektur in `36d08c1`. Altbestandsmigration, lokale Mail-Grenzfälle und korrigierte Wartung geprüft; `PRIVACY_CONTACT_EMAIL` in der Beispielkonfiguration ergänzt. [Nachweise: Fortschrittsbericht, Abschnitt 8](docs/implementation-progress.md#8-isolierte-betriebsprüfungen-am-2026-12-08). Keine neuen Abhängigkeiten oder Testdateien.

## 2. Arbeitspakete

Bearbeitungsreihenfolge 2.1 bis 2.5. Unabhängige Vorbereitungen dürfen bei einem Blocker vorgezogen werden; die jeweiligen Voraussetzungen für eine Abnahme bleiben bestehen. Status je Paket als `offen`, `in Arbeit`, `blockiert` oder `abgenommen` pflegen und bei Änderungen den Nachweis im Fortschrittsbericht verlinken.

### 2.1 Migration auf einem isolierten Altbestand prüfen

**Status:** Abgenommen. **Voraussetzung:** Altstand `5dc30ae`, letzte historische Migration `20260127185452_add_submission_retry_fields`. Vollständiger Datenvergleich sowie HTTP-Sichtbarkeit und Freigabe bestanden; [Nachweis 8.1](docs/implementation-progress.md#81-altbestandsmigration).

**Umfang:** Eine separate, ausdrücklich benannte lokale Prüfdatenbank mit dem alten Schema und synthetischen Beispieldaten vorbereiten. Die vorhandene Datenbank `127.0.0.1:55439/tern_test` samt Testdaten erhalten. Beispiele für alte Einreichungen, bestehende Fragen und deren Verknüpfungen vor der Migration erfassen. Anschließend die additive Moderationsmigration anwenden und die Behandlung des Altbestands sowie den Moderationsablauf prüfen. Keine Produktionsdaten verwenden, keinen Reset des bestehenden Testbestands ausführen.

**Abnahme:** Migration ohne Datenverlust erfolgreich; ursprüngliche Angaben und Verknüpfungen bleiben erhalten. Alte `accepted`-Einreichungen gelten nur mit verknüpfter `approved`-Frage als veröffentlicht. Nicht freigegebene Fragen bleiben öffentlich unsichtbar. Ein Altbeitrag lässt sich prüfen und freigeben; der Vorher-/Nachher-Vergleich und die ausgeführten Kommandos sind dokumentiert.

### 2.2 Vercel-Konfiguration und Adminzugang einrichten

**Status:** In Arbeit. Paket 2.1 bestanden. Browserzugang zu Projekt `tern` bestätigt: Produktion `main` unter `tern-nu.vercel.app`, separate Vorschau für `develop`. Datenbankzuordnung, Umgebungsvariablen, Proxy und Adminzugang noch nicht geprüft. Vercel-Plugin wird nicht benötigt. Keine gehosteten Einstellungen geändert. [Nachweis 8.5](docs/implementation-progress.md#85-bestätigte-hosting--und-mailentscheidungen).

**Umfang:** Vorhandene Vercel-Projekteinstellungen, Build-/Startkonfiguration, Branchzuordnung und Trennung der Umgebungen prüfen. Benötigte Variablen für Datenbank, Basis-URL, Adminname, Passworthash und Sessionsecret vollständig zuordnen; Geheimnisse nicht im Repository speichern. KI deaktiviert lassen. Proxy-Verhalten und dazu passende Ratenlimitkonfiguration prüfen. Änderungen an einer gehosteten Umgebung und ein etwaiges Deployment erst nach entsprechendem Auftrag ausführen.

**Abnahme:** Nach Freigabe in der vorgesehenen Umgebung Anmeldung, Abmeldung, Sessionablauf, Zugriffsschutz und Origin-Prüfung erfolgreich geprüft. App verwendet die vorgesehene Datenbank und Basis-URL; Testzugangsdaten gelangen nicht in eine öffentliche Produktionsumgebung. Die Ratenlimits passen zur tatsächlichen Proxy-Konfiguration. Konfiguration und Ergebnisse sind ohne Geheimnisse dokumentiert.

### 2.3 Mailbetrieb und regelmäßigen Mail-Worker einrichten

**Status:** Blockiert. Lokale Dateiversand-, Konkurrenz-, Wiederholungs- und Lease-Prüfung bestanden ([Nachweis 8.2](docs/implementation-progress.md#82-lokaler-mailbetrieb)); keine Betriebsabnahme. Paket 2.2, Maildienst, Absender, Adminempfänger, Scheduler und echte Versandfreigabe fehlen.

**Umfang:** SMTP-Konfiguration und regelmäßigen Aufruf des vorhandenen begrenzten Mail-Workers einrichten. Den Ausführungsweg passend zum tatsächlichen Hosting festlegen. Wiederholungen, Versand-Lease, maximal fünf Versuche und manuelles Neu-Vormerken prüfen. Zunächst den vorhandenen lokalen Dateitransport verwenden; echten SMTP-Versand erst mit ausdrücklicher Freigabe für den vorgesehenen Empfänger prüfen.

**Abnahme:** Nach Versandfreigabe trifft eine Benachrichtigung mit korrektem Admin-Link beim vorgesehenen Empfänger ein. Der regelmäßige Worker verarbeitet neue Aufträge. Ein kontrollierter Versandfehler führt zu nachvollziehbarem Status und erneutem Versuch; endgültig fehlgeschlagene Aufträge lassen sich erkennen und neu vormerken. Gleichzeitige Worker übernehmen denselben Auftrag nicht gleichzeitig. Zeitplan, Aufruf und Prüfergebnisse sind dokumentiert.

### 2.4 Regelmäßige Wartung einrichten

**Status:** Blockiert. Zwei nachgewiesene Bereinigungsfehler behoben; isolierte Datenprüfung einschließlich Wiederholung und sichtbarem Ausführungsfehler bestanden ([Nachweis 8.3](docs/implementation-progress.md#83-wartungskorrektur-und-isolierte-prüfung)). Scheduler aus Paket 2.3, Bestätigung der vorhandenen Fristen und produktiver Ausführungsauftrag fehlen; keine Betriebsabnahme.

**Umfang:** Das vorhandene Wartungsskript und seine Löschbedingungen gegen die vorgesehenen Fristen prüfen und seinen regelmäßigen Aufruf konfigurieren. Die Bereinigung mit gezielt vorbereiteten synthetischen Daten in einer isolierten Umgebung prüfen; bestehenden lokalen Testbestand erhalten. Produktive Ausführung erst nach entsprechendem Auftrag.

**Abnahme:** Ausschließlich die vorgesehenen abgelaufenen Sessions/Zähler, alten Kontaktfelder und zur Löschung vorgesehenen abgelehnten Beiträge werden bereinigt. Noch aufzubewahrende Daten und veröffentlichte Fragen bleiben erhalten. Wiederholter Lauf ist möglich; Ausführungsfehler werden sichtbar. Fristen, Zeitplan, Aufruf und Vorher-/Nachher-Ergebnis sind dokumentiert.

### 2.5 Betreiber- und Datenschutzhinweise vervollständigen

**Status:** Blockiert. `PRIVACY_CONTACT_EMAIL` mit ungültiger Beispieladresse und Betriebshinweis in `.env.example` ergänzt. Tatsächlicher Betreiber, öffentliche Kontaktadresse sowie Hosting-, Maildienst- und Fristenangaben fehlen; keine öffentliche Freischaltung oder rechtliche Abnahme erfolgt.

**Umfang:** Betreiber-/Dienstangaben und Datenschutzhinweise mit den tatsächlichen Angaben vervollständigen. Manuelle Moderation, deaktivierte KI, gespeicherte Daten, Benachrichtigungsweg und Aufbewahrungsfristen mit dem eingerichteten Betrieb abgleichen. `PRIVACY_CONTACT_EMAIL` in der Beispielkonfiguration ergänzen und für die Zielumgebung festlegen. Fehlende Betreiberangaben von Moritz einholen, keine Angaben erfinden.

**Abnahme:** Erforderliche Betreiberangaben sind vollständig und durch Moritz geprüft. Die veröffentlichungsfertigen Hinweise sind erreichbar, enthalten die tatsächliche Kontaktadresse und beschreiben den eingerichteten Betrieb zutreffend. Platzhalter sind aus den für die Öffentlichkeit vorgesehenen Angaben entfernt; die Beispielkonfiguration erklärt die nötige Variable ohne private Zugangsdaten.

## 3. Bekannte offene Angaben und Freigaben

Paket 2.1 benötigt keinen Nutzereingriff mehr. Moritz wünscht vorerst Platzhalter und lokalen Debugbetrieb. **Festgelegt:** Resend für automatischen Versand; mailbox.org für das spätere Adminpostfach, das Moritz selbst einrichtet. Absender, konkrete Empfängeradresse und Betreiberangaben werden später gemeinsam festgelegt. Vercel ist im angemeldeten Browser zugänglich; das Plugin lässt Moritz weg. Für die Betriebsabnahme fehlen weiterhin die geprüfte Datenbank-/Umgebungstrennung, Maileinrichtung, Betreiber-/Kontaktangaben sowie die Bestätigung der vorhandenen Aufbewahrungsregeln (90 Tage für abgelehnte Beiträge nach letzter Bearbeitung, Alt-Kontaktfelder beim Wartungslauf). Gehostete Änderungen, produktive Wartung und echter Versand benötigen anschließend einen konkreten Auftrag. Keine Zugangsdaten in diese Datei schreiben.

## 4. Grenzen und Sprintabschluss

Arbeitsablauf und dauerhafte Git-Freigabe stehen in [AGENTS.md](AGENTS.md); die Fortsetzung verwendet [tern-continue-project](.agents/skills/tern-continue-project/SKILL.md). Neue Abhängigkeiten und zusätzliche Testdateien vorher abstimmen. Vorhandene lokale Daten erhalten. Keine Freigabe für Produktionsmigration, Deployment, Release nach `main` oder echten Mailversand aus dieser Planung ableiten. Spielzustand und Globus sind ein separater Auftrag.

Der Sprint ist abgeschlossen, wenn alle fünf Pakete ihre Abnahmekriterien erfüllt haben und die Nachweise verlinkt sind. Bei fehlender Betriebsfreigabe bleibt das jeweilige Paket blockiert, auch wenn die lokale Vorbereitung fertig ist. Danach auf `develop` mit sauberem und verifiziertem Git-Stand enden und Moritz den Abschluss sowie verbleibende Betriebsgrenzen berichten. Kein weiteres Sprintziel selbst erfinden.
