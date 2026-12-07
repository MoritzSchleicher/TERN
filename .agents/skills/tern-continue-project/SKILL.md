---
name: tern-continue-project
description: Setze TERN anhand der zentralen TODO.md selbstständig fort, wenn Moritz etwa „Arbeite weiter am Projekt“ oder „Mach mit dem Sprint weiter“ sagt. Ermittle den tatsächlichen Stand, bearbeite zusammenhängende Schritte, prüfe sie und integriere freigegebene Arbeit nach develop. Nicht für reine Statusfragen oder fremde Projekte.
---

# TERN selbstständig fortsetzen

## 1. Auftrag und aktuellen Stand ermitteln

Arbeite im TERN-Repository. Lies zuerst die geltenden `AGENTS.md`, `git status --short --branch`, `TODO.md` im Projektstamm und `docs/implementation-progress.md`. Verwende `TODO.md` als einzigen aktiven Sprintauftrag und den Fortschrittsbericht als Nachweis bisheriger Arbeiten. Lies anschließend die für den nächsten Schritt relevanten Dateien und Projektversionen. Prüfe Behauptungen gegen Code, Git und tatsächlich ausgeführte Prüfungen; vorhandene Testdaten oder Buildartefakte belegen keinen erfolgreichen Lauf.

Bei einer neuen Session nicht vom Zustand der vorherigen Session ausgehen. Erkenne vorhandene Arbeitsbranches, uncommittete Änderungen, laufende lokale Dienste und offene Konflikte, bevor du sie veränderst. Setze zum Auftrag gehörige Arbeit fort; fremde Änderungen weder zurücksetzen, automatisch staschen noch mitcommitten. Bei nicht auflösbarer Zuordnung gezielt nachfragen.

## 2. Einen sinnvollen Arbeitsschritt wählen

Beginne mit dem nächsten offenen, ausführbaren Paket aus `TODO.md`. Zerlege erst das aktuelle Paket in wenige zusammenhängende Teilaufgaben und notiere den unmittelbar nächsten Schritt dort. Wähle die kleinste Lösung und begründe wesentliche Abweichungen. Entscheide vor der Umsetzung, welche vorhandenen Prüfungen erforderlich sind und ob eine Abnahmelücke besteht. Neue Abhängigkeiten oder zusätzliche Testdateien benötigen gemäß Projektanweisung vorherige Zustimmung.

Wähle Branchgrenzen nach fachlichem Zusammenhang und Risiko: Datenmodell, Authentifizierung, Betriebskonfiguration oder größere Verhaltensänderungen rechtfertigen einen eigenen Branch. Zugehörige kleine Korrekturen und Dokumentation bleiben zusammen. Keine Branches pro Miniänderung; keine vorsorgliche Zerlegung des gesamten Sprints. Ein bereits passender Arbeitsbranch wird weiterverwendet.

## 3. Git selbstständig führen

Beachte die dauerhafte Git-Freigabe in `AGENTS.md`: Für den beauftragten Sprint darfst du Arbeitsbranches anlegen und wechseln, gezielt committen, geprüfte Arbeit nach `develop` mergen und zu `origin` pushen. Der Skill selbst erteilt keine zusätzlichen Rechte. Einschränkungen aus einem neueren Nutzerauftrag gehen vor.

Prüfe vor einem neuen Branch den Remote-Stand und aktualisiere ein sauberes `develop` nur per Fast-forward. Geht das nicht, prüfe die Abweichung und erhalte beide Arbeitsstände. Nutze aussagekräftige Namen wie `codex/legacy-migration-check`. Prüfe vor jedem Commit den vollständigen Diff und stage nur die zugehörigen Dateien. Ein Commit pro inhaltlicher Änderung; kleine ungeteilte Nachbesserungen können in den eigenen, noch nicht gepushten Commit gefaltet werden. Keine gemeinsam genutzte Historie umschreiben.

Vor jeder Integration, auch von einem weiterverwendeten Arbeitsbranch, den aktuellen Remote-Stand einholen und `develop` ohne Verlust lokaler Commits synchronisieren. Nach bestandenen Prüfungen und eigenem Diff-Review integriere den Schritt nach `develop`; prüfe Konfliktauflösungen und betroffene Prüfungen erneut. Pushe `develop` ohne Force und verifiziere anschließend Git-Status und tatsächlichen Remote-Ref. Pushe Arbeitsbranches bei Bedarf zur Sicherung oder Übergabe. Vor automatischen Deploymentfolgen den bekannten Projektablauf beachten: Ein Produktionsrelease benötigt weiterhin einen eigenen Auftrag. Keine Branches automatisch löschen. Kein Merge unvollständiger oder fehlgeschlagener Arbeit; auf dem Arbeitsbranch mit dokumentiertem Stand weiterarbeiten.

## 4. Umsetzen und nachweisen

Arbeite innerhalb des Sprintziels selbstständig weiter, ohne nach jedem Teilstück eine Bestätigung einzuholen. Folge bestehenden Projektmustern und nutze vorhandene Skripte und Prüfungen. Datenbank, KI und Mailtransport ausdrücklich auf den jeweils erlaubten lokalen Prüfmodus setzen. Vorhandene lokale Daten erhalten; Dienste anderer Sessions nicht beenden. Produktionsmigration, Deployment und echter Mailversand bleiben gesondert freizugeben.

Behebe nachgewiesene Fehler gezielt und wiederhole die betroffenen Prüfungen. Unterscheide Umgebungs-/Berechtigungsfehler von Produktfehlern. Sicherheits- und Sandboxgrenzen nicht umgehen; technische Genehmigungen bei Bedarf über den vorgesehenen Dialog einholen.

## 5. Fortsetzbaren Stand hinterlassen

Aktualisiere nach jedem zusammenhängenden Schritt `TODO.md`: Paketstatus, nächste konkrete Aktion, Arbeitsbranch und gegebenenfalls Blocker oder benötigte Entscheidung. Halte im Fortschrittsbericht tatsächliche Änderungen, Kommandos, Ergebnisse und Grenzen fest; verlinke diese Nachweise aus der TODO. Pflege keine zweite aktive Aufgabenliste im Bericht.

Ein Paket ist erst erledigt, wenn seine Abnahmekriterien nachgewiesen sind. „Lokal vorbereitet“, „Freigabe fehlt“ und „abgenommen“ sind unterschiedliche Zustände. Fehlt für ein Paket Zugang, eine Angabe oder Freigabe, dokumentiere den konkreten Blocker, frage gebündelt und arbeite an unabhängigen erlaubten Schritten weiter. Überspringe keine fachliche Voraussetzung für deren Abnahme. Stoppe erst bei erreichtem Sprintziel, ausdrücklichem Stopp oder wenn ohne Nutzerantwort kein sinnvoller erlaubter Schritt bleibt. Erfinde kein neues Sprintziel.

Bei Übergabe oder Sessionende hinterlasse Branch, Commit-/Pushstand, offene Änderungen, tatsächlich bestandene Prüfungen und den nächsten Befehl beziehungsweise Arbeitsschritt eindeutig. Berichte auf Deutsch mit hierarchisch eindeutiger Nummerierung. Eine neue Session soll mit „Arbeite weiter am Projekt“ ohne Chatverlauf anknüpfen können.
