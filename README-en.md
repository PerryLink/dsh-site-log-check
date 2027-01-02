# dsh-site-log-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline read-only local plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **7,281** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-site-log-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-site-log-check` is a DeepSeek Harness plugin for construction supervision engineers and chief supervisor representatives to audit daily supervision logs and side-station (witnessing) records. It reads a machine-readable JSON or YAML export containing the supervision service window, daily logs, declared key works, and onsite witnessing records, applies 14 versioned rules (`SL-001` through `SL-014`), and returns Markdown, structured JSON, and Excel (`workbookBase64`) discrepancy reports with exact dates, fields, and clause references.

![dsh-site-log-check tool result card](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **Standard-Hierarchy & Boundary Notice**: This ruleset contains **no `error`-level rules**—all 14 rules cap at `warn` or `info` and never block workflows. GB/T 50319-2013 is a **recommended** national standard (MOHURD Announcement No. 35; no mandatory chapters declared). Daily date continuity (`SL-002`) derives from provincial standard DBJT 13-144-2019 (capped at `info`); dual signatures (`SL-011`) derive from Document No. 189 [2002] Article 7 rather than GB/T 50319 Table A.0.6; and daily signatures / chief supervisor countersigns are provincial requirements (e.g., Shandong DB37/T 5009), so `SL-007` checks only for a recorder name. Supervision logs and witnessing remain statutory duties under State Council Decree No. 279 Article 38, while this plugin reports literal discrepancies only and leaves compliance judgment to reviewers.

## Quick Start

1. Install the plugin:

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. Enable it in your profile (defaults to `rules/site-log-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. Verify installation and run the bundled sample:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Running the sample (`samples/quickstart/input/SL-001-unsafe.yaml`) outputs `site_log_check: 5 issue(s) — error 0, warn 1, info 4` and `skipped: 12`.

   **First-run chat prompt:** *"Run `site_log_check` on `samples/quickstart/input/SL-001-unsafe.yaml` to flag missing recorder names, witnessing signatures, or date gaps."*

![dsh-site-log-check quickstart output](docs/assets/quickstart.png)

To uninstall: `dsh plugin --profile <name> remove dsh-site-log-check`.

## Core Capabilities

- **Daily log continuity & field checks**: Detects duplicate same-day logs or out-of-window dates (`SL-001`), missing calendar days (`SL-002`), and missing weather, progress, supervision work, issues/resolution, or recorder entries (`SL-003` through `SL-007`).
- **Side-station witnessing cross-checks**: Verifies declared key-work lists (`SL-008`), start/end time presence and ordering (`SL-009`), issue/resolution notes (`SL-010`), dual signatures (`SL-011`), key-work coverage (`SL-012`), log-to-witnessing date alignment (`SL-013`), and site/process/contractor metadata (`SL-014`).
- **Three output formats**: Every run returns `markdown`, `reportJson`, and `workbookBase64` (a three-sheet `.xlsx` workbook with Summary, Findings, and Skipped tabs).
- **Verbatim citation enforcement**: All 14 rules live in `rules/site-log-check.yaml` with load-time citation and severity-ceiling checks; full verification logs live in `rules/evidence/`.
- **Explicit skip reporting**: Unexecutable or disabled rules are listed in `skipped` with explicit reasons instead of passing silently.

## How It Works

![dsh-site-log-check flow diagram](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` parses the JSON or YAML export in memory into `logs[]`, `keyWorks[]`, and `onsite[]` lanes aligned on the supervision service calendar, runs the pure check engine (`src/check.ts`) against `rules/site-log-check.yaml`, and renders Markdown, JSON, and Excel outputs without altering source files.

## Commands, Tools & UI

This plugin registers 1 read-only tool and adds no slash commands, CLI subcommands, or web routes:

| Tool | Parameters | Description |
|---|---|---|
| `site_log_check` | `file` / `material` (one required), `rulesFile` (optional), `only` (optional) | Audits supervision log continuity and witnessing coverage, returning Markdown, JSON, and xlsx |

## Configuration

Works out of the box with 5 optional keys in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: Using 2026 internal supervision guidelines
```

See [docs/configuration.md](docs/configuration.md) for all configuration keys, rule-level parameters (`maxPerDay`, `minCoverageRatio`, `keyWorks`, etc.), and all 14 rules.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: Declares `network: false`, `writes: []`, `external: []`; never makes network calls, invokes external models, or writes files to disk (`workbookBase64` is returned in memory).
- **Literal checks only**: Does not judge whether backfilled entries are valid, why days are missing (shutdowns, holidays, unarchived logs), whether signatures are genuine, or whether narrative content is accurate.
- **Building-construction default list**: `SL-012` defaults to building-construction key works from Document No. 189 [2002] Article 2; replace `keyWorks` via a custom `rulesFile` for municipal or civil works.
- **Wall-clock date arithmetic**: Operates directly on input date strings without timezone conversions.

## Compatibility

| Item | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Package manager | `pnpm@11.28.5` |
| Runtime | Cross-platform pure ESM, zero native bindings; supports `native` and `ptc` modes |

## Extensions & Advanced Usage

- **Adapt to local standards or non-building disciplines**: Copy `rules/site-log-check.yaml`, customize `SL-012` `keyWorks` or `SL-002` `minCoverageRatio` / `ignoreWeekends`, and pass the file path via `rulesFile`.
- **Batch auditing**: Use `ptc` tool mode when checking multiple project exports so tool schema overhead is paid once.

## FAQ

**Why did `SL-002` report no findings even though some days are missing?**
When daily coverage meets or exceeds `minCoverageRatio` (default `0.9`), `SL-002` reports itself under `skipped` while still listing the missing dates. Adjust the threshold if you want every missing day emitted as an issue.

**Does writing "No issues found" in the log's issues column trigger `SL-006`?**
No. `SL-006` checks only that the field is populated; blank fields are flagged while explicit "no issues" notes pass.

**How does this differ from `dsh-archive-check` or `dsh-hazplan-check`?**
`dsh-site-log-check` audits daily supervision logs and witnessing coverage; `dsh-archive-check` audits project archive completeness, and `dsh-hazplan-check` audits hazardous-work specialty plans. All three interoperate cleanly.

## Ecosystem & Interoperability

`dsh-site-log-check` injects only `tools`, registers a single tool (`site_log_check`), and adds no service keys, UI slots, or event listeners. See [docs/family.md](docs/family.md) for the full PerryLink plugin family catalog.

## Development & License

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licensed under [Apache License 2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
