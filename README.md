# dsh-site-log-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**7,281**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-site-log-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-site-log-check` 是面向工程监理工程师与总监代表的 DeepSeek Harness 监理日志与旁站记录核对插件。它读取一份机器可读的监理资料导出（监理服务期、逐日监理日志、需旁站的关键部位与工序清单及旁站记录），套用 14 条带条款出处的版本化规则（`SL-001` 至 `SL-014`），将缺日、重复日志、缺栏及旁站记录漏项定位到具体日期、栏目与所引条款，同时产出 Markdown、JSON 与 Excel 工作簿（`workbookBase64`）三种交付形态。

![dsh-site-log-check 工具结果卡片](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **标准效力与核对边界声明**：本规则库**没有 `error` 级规则**，全部 14 条封顶 `warn` / `info`，不阻断业务流程。承载此处所核具体条款的《建设工程监理规范》（GB/T 50319-2013）为**推荐性国家标准**（住建部公告第 35 号批准，前言未声明任何强制性章），条文中的「应」属起草惯例而非法律强制；「日期应连续」出自地方标准福建省 DBJT 13-144-2019（故 `SL-002` 封顶 `info`）；旁站双方签字出自建市〔2002〕189 号第七条而非 GB/T 50319 表 A.0.6；每日签字与总监签阅属地方标准（如山东 DB37/T 5009）故仅核对记录人（`SL-007`）。监理日志与旁站监理本身是《建设工程质量管理条例》第三十八条规定的法定义务，但本插件只报字面差异，不下合规结论、不认定责任。

## 快速上手

1. 安装插件：

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. 在 profile 中启用（默认指向随包的 `rules/site-log-check.yaml`）：

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. 验证安装并运行自带样例：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   自带样例（`samples/quickstart/input/SL-001-unsafe.yaml`）会输出 `site_log_check: 5 issue(s) — error 0, warn 1, info 4` 与 `skipped: 12`。

   **首跑对话示例**：*「用 `site_log_check` 核验 `samples/quickstart/input/SL-001-unsafe.yaml`，列出监理日志记录人、旁站签字或日期连续性异常。」*

![dsh-site-log-check 快速样例运行结果](docs/assets/quickstart.png)

卸载命令：`dsh plugin --profile <name> remove dsh-site-log-check`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **跨日连续性与栏目完整性核对**：检查同一日历日日志是否重复、日期是否落在监理服务期内（`SL-001`）、服务期缺日覆盖率（`SL-002`），以及天气、施工进展、监理工作、存在问题及处理情况与记录人五项栏目（`SL-003` 至 `SL-007`）。
- **旁站清单与记录交叉核对**：核对旁站清单声明（`SL-008`）、旁站记录起止时间与先后顺序（`SL-009`）、问题处理（`SL-010`）、双方签字（`SL-011`）、清单全覆盖（`SL-012`）、日志旁站声明与当日旁站记录互对（`SL-013`）以及关键部位/工序/施工单位要素（`SL-014`）。
- **三种交付形态**：一次调用同步输出 `markdown`、`reportJson` 与 `workbookBase64`（含汇总、差异清单、未执行三张工作表的 `.xlsx`），便于归档复核。
- **逐字引文与加载期校验**：14 条规则与代码分离，加载期强制校验摘录长度与依据等级封顶，完整核验记录收录于 `rules/evidence/`。
- **未执行项显式自报**：缺列、停用或覆盖率达标未报差异的规则均列入 `skipped` 并写明原因，不静默通过。

## 工作原理

![dsh-site-log-check 核对流程图](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` 在本地内存中将监理资料解析为服务期、日志（`logs[]`）、旁站清单（`keyWorks[]`）与旁站记录（`onsite[]`）三条泳道，交由纯函数检查核心 `src/check.ts` 套用 `rules/site-log-check.yaml` 执行 14 项比对，输出 Markdown、JSON 与 Base64 编码的 Excel 报告，全程只读不修改原始文件。

## 命令、工具与界面

本插件仅向 DeepSeek Harness 注册 1 个只读工具，不新增斜杠命令、CLI 子命令或 Web 路由：

| 工具名 | 参数 | 说明 |
|---|---|---|
| `site_log_check` | `file` / `material`（二选一）、`rulesFile`（可选）、`only`（可选） | 核对监理日志连续性与旁站覆盖并输出 Markdown、JSON 与 xlsx 报告 |

## 配置

默认即可使用，可在 `cordis.yml` 中按需覆盖 5 个配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: 本机构实施细则 2026 版
```

完整的配置键、规则级参数（`maxPerDay`、`minCoverageRatio`、`keyWorks` 等）与 14 条规则明细见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯离线只读**：`network: false`、`writes: []`、`external: []`，不联网、不调用外部模型、不改动原件；xlsx 报告以 `workbookBase64` 返回，是否落盘由调用方决定。
- **仅做字面核对**：不判断补记是否成立、缺日原因（停工/节假日/未归档）、签字是否真实或栏位内容是否正确。
- **默认旁站清单适用范围**：`SL-012` 默认 `keyWorks` 逐字取自建市〔2002〕189 号第二条，仅覆盖房屋建筑工程；市政、交通等其他专业工程请通过自定义 `rulesFile` 替换清单。
- **墙上时钟运算**：所有日期时间比较基于输入字符串做墙上时钟运算，不做时区换算。

## 兼容性

| 项目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 包管理器 | `pnpm@11.28.5` |
| 运行环境 | 全平台纯 ESM，无原生依赖；支持 `native` 与 `ptc` 工具模式 |

## 扩展与进阶

- **适配地方标准或非房建专业**：复制 `rules/site-log-check.yaml`，按专业工程替换 `SL-012` 的 `keyWorks` 或调整 `SL-002` 的 `minCoverageRatio` / `ignoreWeekends`，通过 `rulesFile` 指定路径。
- **批量核对多项目资料**：在批量核对整个目录的监理资料时建议使用 `ptc` 模式，工具 schema 成本只付一次。

## FAQ

**为什么 `SL-002`（缺日检查）有时不报差异？**
当服务期日志覆盖率达到或高于 `minCoverageRatio`（默认 `0.9`）时，`SL-002` 会进入 `skipped` 并在说明中列出缺日，不逐日报错；如需严格逐日列出，调高该阈值即可。

**日志的「存在的问题」一栏写「未发现问题」会被 `SL-006` 报错吗？**
不会。`SL-006` 仅核对栏位是否填写，留空才报，填写「未发现问题」视为已填写。

**`dsh-site-log-check` 和 `dsh-archive-check`、`dsh-hazplan-check` 有什么区别？**
本插件专注日常监理日志连续性与旁站覆盖；`dsh-archive-check` 核对工程归档齐备性，`dsh-hazplan-check` 核对危大工程专项方案章节，三者互不冲突可并行安装。

## 生态与互操作

`dsh-site-log-check` 仅注入 `tools` 服务并注册单一工具 `site_log_check`，不占用服务键、客户端 slot 或事件监听。完整的 PerryLink 插件家族清单见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

本项目基于 [Apache License 2.0](LICENSE) 开源。

<!-- automd:footer -->
<!-- /automd:footer -->
