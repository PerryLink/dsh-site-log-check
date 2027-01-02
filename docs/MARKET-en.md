# dsh-site-log-check (Marketplace Details)

## Summary

Offline read-only DeepSeek Harness plugin for construction supervision engineers and chief supervisor representatives. Applies 14 versioned, clause-cited rules (`SL-001`–`SL-014`) to audit daily supervision log continuity, required fields, and side-station witnessing coverage, returning Markdown, structured JSON, and a three-sheet Excel workbook (`workbookBase64`).

## Try This First

> Run `site_log_check` on `samples/quickstart/input/SL-001-unsafe.yaml` to flag missing recorder names, witnessing signatures, or date gaps.

## Core Tool & Capabilities

| Tool | Risk Level | Description |
|---|---|---|
| `site_log_check` | R0 (Offline read-only) | Reads a JSON/YAML supervision export (`file` or `material`), evaluates 14 rules, and outputs `markdown`, `reportJson`, and `workbookBase64` |

- **Daily log continuity & required columns (`SL-001`–`SL-007`)**: Checks duplicate same-day entries, out-of-window dates, missing-day coverage, and weather, progress, supervision work, issues/resolution, and recorder fields.
- **Side-station witnessing cross-checks (`SL-008`–`SL-014`)**: Verifies key-work declarations, start/end timestamps, issue notes, dual signatures, building-construction key-work coverage, log-to-witnessing date alignment, and site/process/contractor metadata.
- **Explicit skip reporting**: Rules skipped due to missing columns, config filters, or met coverage thresholds appear in `skipped` with explicit reasons.

## Standard-Hierarchy & Security Boundaries

- **No `error`-level blocking rules**: All 14 rules cap at `warn` or `info`. GB/T 50319-2013 is a recommended national standard; date continuity (`SL-002`) cites provincial standard DBJT 13-144-2019 (capped at `info`); dual signatures (`SL-011`) cite Document No. 189 [2002] Article 7. Reports literal discrepancies only without legal/compliance verdicts.
- **Offline & read-only**: `network: false`, `writes: []`, `external: []`; never modifies source files.

## Compatibility

- DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- Node.js `^24.22.3 || >=26.13.1`
- License: Apache-2.0
