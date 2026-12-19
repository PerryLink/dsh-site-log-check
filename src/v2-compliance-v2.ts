export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface SiteLogPayload {
  logDate?: string;
  weatherRecorded?: boolean;
  workSummary?: string;
  safetyCheckRecorded?: boolean;
  recorderSigned?: boolean;
  managerSigned?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-site-log-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const SITE_LOG_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'SLG-001',
    title: '施工日志日期、气象与当日施工内容完整性校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
  {
    ruleId: 'SLG-002',
    title: '安全巡检记录与双人签字闭环校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateSiteLog(
  payload: SiteLogPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (!payload.logDate || !payload.weatherRecorded || !payload.workSummary || payload.workSummary.trim().length === 0) {
    findings.push({
      ruleId: 'SLG-001',
      title: '施工日志日期、气象与当日施工内容完整性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'logDate',
      message: '施工日志缺少日期、气象温度记录或当日施工部位摘要。',
    });
  }

  if (!payload.safetyCheckRecorded || !payload.recorderSigned || !payload.managerSigned) {
    findings.push({
      ruleId: 'SLG-002',
      title: '安全巡检记录与双人签字闭环校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'signatures',
      message: '缺少当日安全检查记录，或记录人与项目技术/生产负责人签字不全。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-site-log-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(SITE_LOG_RULES, now),
    findings,
    disclaimer: '本结果仅为施工日志归档形式预检参考，不替代监理工程师正式核验结论。',
  };
}
