import { describe, it, expect } from 'vitest';
import {
  evaluateSiteLog,
  checkRuleFreshness,
  SITE_LOG_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-site-log-check v2 compliance module', () => {
  it('passes complete signed site log', () => {
    const res = evaluateSiteLog(
      {
        logDate: '2026-12-19',
        weatherRecorded: true,
        workSummary: '主楼三层梁板钢筋绑扎完成 80%',
        safetyCheckRecorded: true,
        recorderSigned: true,
        managerSigned: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags missing weather and incomplete signatures', () => {
    const res = evaluateSiteLog(
      {
        logDate: '2026-12-19',
        weatherRecorded: false,
        workSummary: '',
        safetyCheckRecorded: false,
        recorderSigned: true,
        managerSigned: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error')).toHaveLength(2);
  });

  it('flags stale medium-volatility rules beyond 180 days', () => {
    const warnings = checkRuleFreshness(SITE_LOG_RULES, new Date('2027-07-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('180');
  });
});
