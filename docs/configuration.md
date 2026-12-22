# dsh-site-log-check 配置与规则参考

本文档收录 `dsh-site-log-check` 的全部配置键、规则级参数、输入材料结构以及 14 条随包规则（`SL-001` 至 `SL-014`）的详细说明。

## 插件配置（`cordis.yml`）

以下 5 个配置键在 `src/config.ts` 中通过 Schemastery 声明，可在 profile patch 中按需覆盖：

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/site-log-check.yaml` | 规则库文件路径（相对插件包根目录或绝对路径） |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用的规则会写入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注（如本机构实施细则） |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

### 规则级参数（位于 `rules/site-log-check.yaml`）

| 规则 | 参数 | 默认值 | 说明 |
|---|---|---|---|
| `SL-001` | `maxPerDay` | `1` | 同一日历日允许的监理日志最大条数 |
| `SL-002` | `minCoverageRatio`、`ignoreWeekends` | `0.9`、`false` | 服务期日志覆盖率达标时本条进入 `skipped` 并列出缺日，不逐日列差异 |
| `SL-009` | `requireEndTime` | `true` | 设为 `false` 时不再要求旁站记录填写结束时间 |
| `SL-011` | `requireContractorSignature` | `true` | 合同不适用施工企业质检人员签字时可设为 `false` |
| `SL-012` | `keyWorks` | 建市〔2002〕189 号第二条 | 默认清单仅覆盖房屋建筑工程；其他专业工程请按该办法第十二条替换清单 |

## 输入材料结构（JSON / YAML）

- `project`: 包含 `name`、`serviceStart`、`serviceEnd`（决定监理服务期）。
- `logs[]`: 每日监理日志，包含 `date`、`weather`、`progress`、`supervision`、`issues`、`recorder`。
- `keyWorks[]`: 声明需旁站的关键部位与关键工序清单（`name`、`contractor`）。
- `onsite[]`: 旁站记录台账，包含 `id`、`keyWork`、`contractor`、`startedAt`、`endedAt`、`issues`、`supervisorSignature`、`contractorSignature`。

## 随包规则清单（`rules/site-log-check.yaml`）

全部 14 条规则最高为 `warn` / `info`（无 `error` 级）：

| 规则 | 核对内容 | 严重级 | 依据文件与条款 |
|---|---|---|---|
| `SL-001` | 同一日历日一条日志，且日期落在监理服务期内 | `warn` | GB/T 50319-2013 第 2.0.21 条 |
| `SL-002` | 服务期内不缺日 | `info` | GB/T 50319-2013 第 2.0.21 条 · DBJT 13-144-2019 7.1.1 |
| `SL-003` | 日志记录天气和施工环境 | `warn` | GB/T 50319-2013 第 7.2.2 条第 1 款 |
| `SL-004` | 日志记录当日施工进展 | `warn` | GB/T 50319-2013 第 7.2.2 条第 2 款 |
| `SL-005` | 日志记录当日监理工作 | `warn` | GB/T 50319-2013 第 7.2.2 条第 3 款 |
| `SL-006` | 日志记录当日存在的问题及处理情况 | `warn` | GB/T 50319-2013 第 7.2.2 条第 4 款 |
| `SL-007` | 日志写明记录人 | `warn` | GB/T 50319-2013 第 3.2.3 条第 10 项 |
| `SL-008` | 工程声明需旁站的关键部位与关键工序清单 | `warn` | GB/T 50319-2013 第 5.2.11 条 · 国务院令第 279 号第三十八条 |
| `SL-009` | 旁站记录有起止时间且先后顺序正确 | `warn` | GB/T 50319-2013 表 A.0.6 |
| `SL-010` | 旁站记录写明发现的问题及处理情况 | `warn` | GB/T 50319-2013 表 A.0.6 |
| `SL-011` | 旁站记录有签字，且不只有一方签字 | `warn` | GB/T 50319-2013 表 A.0.6 · 建市〔2002〕189 号第七条 |
| `SL-012` | 每项声明的关键部位与工序至少有一条旁站记录 | `warn` | 建市〔2002〕189 号第二条、第九条 |
| `SL-013` | 日志里声明的旁站与旁站记录台账对得上 | `warn` | GB/T 50319-2013 第 7.2.2 条第 3 款 |
| `SL-014` | 旁站记录写明关键部位、关键工序与施工单位 | `warn` | GB/T 50319-2013 表 A.0.6 |
