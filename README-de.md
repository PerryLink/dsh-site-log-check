# dsh-site-log-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (Nur Lesen)
<!-- /automd:compat -->

## Überblick

`dsh-site-log-check` ist ein DeepSeek Harness-Plugin für Bauüberwachungsingenieure zur Prüfung täglicher Bauüberwachungstagebücher und Präsenzprotokolle (Witnessing). Es liest einen maschinenlesbaren JSON- oder YAML-Export, wendet 14 versionierte Regeln mit Paragrafenzitat (`SL-001` bis `SL-014`) an und liefert Abweichungsberichte in Markdown, strukturiertem JSON und Excel (`workbookBase64`).

![dsh-site-log-check Ergebniskarte](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **Hinweis zu Normenhierarchie & Prüfgrenzen**: Dieses Regelwerk enthält **keine `error`-Regeln** — alle 14 Regeln sind auf `warn` / `info` gedeckelt und blockieren keine Abläufe. GB/T 50319-2013 ist eine **empfohlene** nationale Norm; Tageskontinuität (`SL-002`) stammt aus der Provinznorm DBJT 13-144-2019 (Deckel `info`); Doppelunterschriften (`SL-011`) stammen aus Dokument Nr. 189 [2002] Artikel 7; tägliche Unterschriften sind provinziell geregelt (z. B. Shandong DB37/T 5009), weshalb `SL-007` nur den Namen des Protokollanten prüft. Das Plugin meldet ausschließlich formale Abweichungen ohne Rechts- oder Compliance-Urteil.

## Schnellstart

1. Plugin installieren:

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. Im Profil aktivieren (Standard: `rules/site-log-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. Installation prüfen und mitgeliefertes Beispiel ausführen:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Das Beispiel (`samples/quickstart/input/SL-001-unsafe.yaml`) liefert `site_log_check: 5 issue(s) — error 0, warn 1, info 4` und `skipped: 12`.

![dsh-site-log-check Schnellstart-Ausgabe](docs/assets/quickstart.png)

Deinstallation: `dsh plugin --profile <name> remove dsh-site-log-check`.

## Kernfunktionen

- **Tageskontinuität & Feldprüfung**: Erkennt doppelte Tageseinträge oder Daten außerhalb des Zeitraums (`SL-001`), fehlende Tage (`SL-002`) sowie fehlende Angaben zu Wetter, Fortschritt, Überwachung, Mängeln/Maßnahmen und Protokollant (`SL-003` bis `SL-007`).
- **Gegenprüfung der Präsenzprotokolle**: Prüft deklarierte Kernarbeiten (`SL-008`), Start-/Endzeiten und Reihenfolge (`SL-009`), Mängelhinweise (`SL-010`), Doppelunterschriften (`SL-011`), Abdeckung der Kernarbeiten (`SL-012`), Datumsabgleich Tagebuch–Präsenz (`SL-013`) und Bauteil-/Prozess-/Auftragnehmerdaten (`SL-014`).
- **Drei Ausgabeformate**: Jeder Lauf liefert `markdown`, `reportJson` und `workbookBase64` (`.xlsx` mit drei Blättern: Zusammenfassung, Befunde, Übersprungen).
- **Wörtliche Zitatprüfung beim Laden**: Alle 14 Regeln liegen in `rules/site-log-check.yaml` mit Ladezeitprüfung für Zitate und Schweregrad-Deckel (`rules/evidence/`).
- **Expliziter Skip-Bericht**: Deaktivierte oder nicht anwendbare Regeln erscheinen mit Begründung in `skipped`.

## Funktionsweise

![dsh-site-log-check Ablaufdiagramm](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` parst JSON/YAML im Arbeitsspeicher in drei Spuren (`logs[]`, `keyWorks[]`, `onsite[]`), führt die reine Prüf-Engine `src/check.ts` gegen `rules/site-log-check.yaml` aus und liefert Markdown, JSON und Excel, ohne Quelldateien zu ändern.

## Befehle, Werkzeuge & Oberfläche

Registriert 1 Nur-Lese-Werkzeug ohne Slash-Befehle oder Web-Routen:

| Werkzeug | Parameter | Beschreibung |
|---|---|---|
| `site_log_check` | `file` / `material` (eines erforderlich), `rulesFile` (optional), `only` (optional) | Prüft Tagebuch-Kontinuität und Präsenzabdeckung, liefert Markdown, JSON und xlsx |

## Konfiguration

Sofort einsatzbereit mit 5 optionalen Schlüsseln in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: Interne Überwachungsrichtlinie 2026
```

Alle Schlüssel und Regelparameter finden Sie in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & Nur Lesen**: `network: false`, `writes: []`, `external: []`; keine Netzwerkanfragen und kein Schreiben auf Datenträger.
- **Rein formale Prüfung**: Bewertet weder Nachträge noch Gründe für fehlende Tage oder Echtheit von Unterschriften.
- **Standardliste für Hochbau**: `SL-012` nutzt standardmäßig Dokument Nr. 189 [2002] Art. 2; für Tief- oder Kommunalbau über `rulesFile` anpassen.
- **Wanduhr-Datumsrechnung**: Vergleicht Datumszeichenketten direkt ohne Zeitzonenkonvertierung.

## Kompatibilität

| Punkt | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Paketmanager | `pnpm@11.28.5` |
| Laufzeit | Plattformübergreifendes reines ESM ohne native Bindungen; unterstützt `native` und `ptc` |

## Erweiterungen & fortgeschrittene Nutzung

- **Anpassung an lokale Normen**: `rules/site-log-check.yaml` kopieren, `keyWorks` (`SL-012`) oder `minCoverageRatio` / `ignoreWeekends` (`SL-002`) anpassen und über `rulesFile` einbinden.
- **Stapelprüfung**: Für mehrere Projekte den `ptc`-Modus verwenden, damit Schema-Kosten nur einmal anfallen.

## FAQ

**Warum meldet `SL-002` manchmal nichts, obwohl Tage fehlen?**
Wenn die Tagesabdeckung mindestens `minCoverageRatio` (Standard `0.9`) erreicht, wird `SL-002` unter `skipped` mit Auflistung der fehlenden Tage aufgeführt.

**Löst „Keine Mängel festgestellt“ in der Problemspalte `SL-006` aus?**
Nein. `SL-006` markiert nur leere Felder.

**Wie unterscheidet sich dies von `dsh-archive-check` und `dsh-hazplan-check`?**
Dieses Plugin prüft tägliche Überwachungstagebücher und Präsenzprotokolle; `dsh-archive-check` prüft Bauarchive und `dsh-hazplan-check` Gefährdungs-Sonderpläne.

## Ökosystem & Interoperabilität

`dsh-site-log-check` injiziert nur `tools` und registriert ein einziges Werkzeug (`site_log_check`). Alle PerryLink-Plugins stehen in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Lizenziert unter [Apache License 2.0](LICENSE).
