# TERN – aktueller Sprint

## 1. Ziel und Ausgangsstand

Stand: 2026-12-08. **Sprintziel: Die manuelle Moderation für den öffentlichen Betrieb vorbereiten und die fünf Betriebspakete nachweisbar abnehmen.** Produktionsschritte werden erst nach ausdrücklicher Freigabe ausgeführt. Eine fehlende Freigabe wird als Blocker dokumentiert und gilt nicht als bestandene Abnahme.

Die Moderationsimplementierung ist auf `develop` gemergt und gepusht (`d4a1cdf`). Lokale DB-Integration, HTTP, Browserablauf, Dateiversand, Typen, Lint und Produktionsbuild wurden geprüft; Lint hat 46 bestehende Warnungen. Nachweise und lokale Konfiguration: [Fortschrittsbericht, Abschnitt 6](docs/implementation-progress.md#6-tatsächlich-ausgeführt-am-2026-12-08). Die folgende Planung ersetzt die bisherige aktive Paketliste in dessen Abschnitt 7.

**Aktuelle Aktion:** Mit Paket 2.1 beginnen: alten Schema-/Migrationsstand aus Git bestimmen und die isolierte Prüfdatenbank festlegen. Danach wenige zusammenhängende Teilaufgaben und den Arbeitsbranch hier ergänzen. Noch keine Umsetzung dieser Betriebspakete erfolgt.

**Arbeitsstand:** Workflow und zentrale Sprintplanung sind eingerichtet. Beim nächsten Fortsetzungsauftrag Git-Status und Remote-Stand prüfen und Paket 2.1 auf einem passenden Arbeitsbranch beginnen. Die Einrichtung des Workflows zählt nicht als Betriebsabnahme.

## 2. Arbeitspakete

Bearbeitungsreihenfolge 2.1 bis 2.5. Unabhängige Vorbereitungen dürfen bei einem Blocker vorgezogen werden; die jeweiligen Voraussetzungen für eine Abnahme bleiben bestehen. Status je Paket als `offen`, `in Arbeit`, `blockiert` oder `abgenommen` pflegen und bei Änderungen den Nachweis im Fortschrittsbericht verlinken.

### 2.1 Migration auf einem isolierten Altbestand prüfen

**Status:** Offen. **Voraussetzung:** Der Schema- und Migrationsstand vor der Moderationsmigration ist festgelegt.

**Umfang:** Eine separate, ausdrücklich benannte lokale Prüfdatenbank mit dem alten Schema und synthetischen Beispieldaten vorbereiten. Die vorhandene Datenbank `127.0.0.1:55439/tern_test` samt Testdaten erhalten. Beispiele für alte Einreichungen, bestehende Fragen und deren Verknüpfungen vor der Migration erfassen. Anschließend die additive Moderationsmigration anwenden und die Behandlung des Altbestands sowie den Moderationsablauf prüfen. Keine Produktionsdaten verwenden, keinen Reset des bestehenden Testbestands ausführen.

**Abnahme:** Migration ohne Datenverlust erfolgreich; ursprüngliche Angaben und Verknüpfungen bleiben erhalten. Alte `accepted`-Einreichungen gelten nur mit verknüpfter `approved`-Frage als veröffentlicht. Nicht freigegebene Fragen bleiben öffentlich unsichtbar. Ein Altbeitrag lässt sich prüfen und freigeben; der Vorher-/Nachher-Vergleich und die ausgeführten Kommandos sind dokumentiert.

### 2.2 Vercel-Konfiguration und Adminzugang einrichten

**Status:** Offen. **Voraussetzung:** Paket 2.1 bestanden; Zielumgebung und zugehörige Datenbank sind eindeutig festgelegt.

**Umfang:** Vorhandene Vercel-Projekteinstellungen, Build-/Startkonfiguration, Branchzuordnung und Trennung der Umgebungen prüfen. Benötigte Variablen für Datenbank, Basis-URL, Adminname, Passworthash und Sessionsecret vollständig zuordnen; Geheimnisse nicht im Repository speichern. KI deaktiviert lassen. Proxy-Verhalten und dazu passende Ratenlimitkonfiguration prüfen. Änderungen an einer gehosteten Umgebung und ein etwaiges Deployment erst nach entsprechendem Auftrag ausführen.

**Abnahme:** Nach Freigabe in der vorgesehenen Umgebung Anmeldung, Abmeldung, Sessionablauf, Zugriffsschutz und Origin-Prüfung erfolgreich geprüft. App verwendet die vorgesehene Datenbank und Basis-URL; Testzugangsdaten gelangen nicht in eine öffentliche Produktionsumgebung. Die Ratenlimits passen zur tatsächlichen Proxy-Konfiguration. Konfiguration und Ergebnisse sind ohne Geheimnisse dokumentiert.

### 2.3 Mailbetrieb und regelmäßigen Mail-Worker einrichten

**Status:** Offen. **Voraussetzung:** Paket 2.2 bestanden; Versanddienst, Absender und vorgesehener Adminempfänger sind festgelegt.

**Umfang:** SMTP-Konfiguration und regelmäßigen Aufruf des vorhandenen begrenzten Mail-Workers einrichten. Den Ausführungsweg passend zum tatsächlichen Hosting festlegen. Wiederholungen, Versand-Lease, maximal fünf Versuche und manuelles Neu-Vormerken prüfen. Zunächst den vorhandenen lokalen Dateitransport verwenden; echten SMTP-Versand erst mit ausdrücklicher Freigabe für den vorgesehenen Empfänger prüfen.

**Abnahme:** Nach Versandfreigabe trifft eine Benachrichtigung mit korrektem Admin-Link beim vorgesehenen Empfänger ein. Der regelmäßige Worker verarbeitet neue Aufträge. Ein kontrollierter Versandfehler führt zu nachvollziehbarem Status und erneutem Versuch; endgültig fehlgeschlagene Aufträge lassen sich erkennen und neu vormerken. Gleichzeitige Worker übernehmen denselben Auftrag nicht gleichzeitig. Zeitplan, Aufruf und Prüfergebnisse sind dokumentiert.

### 2.4 Regelmäßige Wartung einrichten

**Status:** Offen. **Voraussetzung:** Ausführungsweg für regelmäßige Aufgaben aus Paket 2.3 steht fest; die vorgesehenen Aufbewahrungsfristen sind bestätigt.

**Umfang:** Das vorhandene Wartungsskript und seine Löschbedingungen gegen die vorgesehenen Fristen prüfen und seinen regelmäßigen Aufruf konfigurieren. Die Bereinigung mit gezielt vorbereiteten synthetischen Daten in einer isolierten Umgebung prüfen; bestehenden lokalen Testbestand erhalten. Produktive Ausführung erst nach entsprechendem Auftrag.

**Abnahme:** Ausschließlich die vorgesehenen abgelaufenen Sessions/Zähler, alten Kontaktfelder und zur Löschung vorgesehenen abgelehnten Beiträge werden bereinigt. Noch aufzubewahrende Daten und veröffentlichte Fragen bleiben erhalten. Wiederholter Lauf ist möglich; Ausführungsfehler werden sichtbar. Fristen, Zeitplan, Aufruf und Vorher-/Nachher-Ergebnis sind dokumentiert.

### 2.5 Betreiber- und Datenschutzhinweise vervollständigen

**Status:** Offen. **Voraussetzung:** Tatsächlicher Betreiber und Kontaktadresse liegen vor; Hosting, Maildienst und Aufbewahrungsfristen aus den vorherigen Paketen stehen fest.

**Umfang:** Betreiber-/Dienstangaben und Datenschutzhinweise mit den tatsächlichen Angaben vervollständigen. Manuelle Moderation, deaktivierte KI, gespeicherte Daten, Benachrichtigungsweg und Aufbewahrungsfristen mit dem eingerichteten Betrieb abgleichen. `PRIVACY_CONTACT_EMAIL` in der Beispielkonfiguration ergänzen und für die Zielumgebung festlegen. Fehlende Betreiberangaben von Moritz einholen, keine Angaben erfinden.

**Abnahme:** Erforderliche Betreiberangaben sind vollständig und durch Moritz geprüft. Die veröffentlichungsfertigen Hinweise sind erreichbar, enthalten die tatsächliche Kontaktadresse und beschreiben den eingerichteten Betrieb zutreffend. Platzhalter sind aus den für die Öffentlichkeit vorgesehenen Angaben entfernt; die Beispielkonfiguration erklärt die nötige Variable ohne private Zugangsdaten.

## 3. Bekannte offene Angaben und Freigaben

Für Paket 2.1 ist aktuell kein Nutzereingriff bekannt; den alten Stand aus dem Repository ermitteln. Für spätere Pakete fehlen noch die verifizierte Zielumgebung/Vercel-Zuordnung, der Versanddienst mit Absender und Adminempfänger sowie tatsächliche Betreiber-/Kontaktangaben. Diese Informationen zuerst in vorhandenen Projektquellen beziehungsweise autorisierten verbundenen Diensten suchen; nur weiterhin fehlende Angaben gebündelt erfragen. Keine Zugangsdaten in diese Datei schreiben.

## 4. Grenzen und Sprintabschluss

Arbeitsablauf und dauerhafte Git-Freigabe stehen in [AGENTS.md](AGENTS.md); die Fortsetzung verwendet [tern-continue-project](.agents/skills/tern-continue-project/SKILL.md). Neue Abhängigkeiten und zusätzliche Testdateien vorher abstimmen. Vorhandene lokale Daten erhalten. Keine Freigabe für Produktionsmigration, Deployment, Release nach `main` oder echten Mailversand aus dieser Planung ableiten. Spielzustand und Globus sind ein separater Auftrag.

Der Sprint ist abgeschlossen, wenn alle fünf Pakete ihre Abnahmekriterien erfüllt haben und die Nachweise verlinkt sind. Bei fehlender Betriebsfreigabe bleibt das jeweilige Paket blockiert, auch wenn die lokale Vorbereitung fertig ist. Danach auf `develop` mit sauberem und verifiziertem Git-Stand enden und Moritz den Abschluss sowie verbleibende Betriebsgrenzen berichten. Kein weiteres Sprintziel selbst erfinden.
