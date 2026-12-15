import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'

const pack = loadRuleset(readFileSync(new URL('../rules/site-log-check.yaml', import.meta.url), 'utf8'))
const options = { plugin: 'dsh-site-log-check', checkedAt: '2026-12-14T00:00:00.000Z', disabledRules: [], onlyRules: [] }
function material(yaml: string, configure?: (ruleset: typeof pack) => typeof pack) {
  const ruleset = configure === undefined ? pack : configure(pack)
  return runCheck(parseMaterial(yaml, 'inline'), ruleset, options)
}

describe('site-log regressions', () => {
  it('reads the configured field for SL-010 instead of the hard-coded issues field', () => {
    const yaml = [
      'project:',
      '  name: X',
      '  serviceStart: "2026-03-01"',
      '  serviceEnd: "2026-03-05"',
      'onsite:',
      '  - id: PZ-1',
      '    keyWork: 混凝土浇筑',
    ].join('\n')
    const defaultReport = material(yaml)
    expect(defaultReport.issues.some((issue) => issue.ruleId === 'SL-010')).toBe(true)
    const configuredReport = material(yaml, (ruleset) => ({
      ...ruleset,
      rules: ruleset.rules.map((rule) =>
        rule.id === 'SL-010' ? { ...rule, params: { ...rule.params, field: 'keyWork' } } : rule,
      ),
    }))
    expect(configuredReport.issues.some((issue) => issue.ruleId === 'SL-010')).toBe(false)
  })

  it('does not invent a synthetic SL-001-period skipped rule id', () => {
    const yaml = [
      'logs:',
      '  - date: "2026-03-01"',
      '    weather: 晴',
      '    progress: x',
      '    supervision: y',
      '    issues: z',
      '    recorder: 张监理',
    ].join('\n')
    const report = material(yaml)
    expect(report.skipped.some((entry) => entry.rule === 'SL-001-period')).toBe(false)
    expect(report.skipped.some((entry) => entry.rule === 'SL-001')).toBe(true)
  })
})
