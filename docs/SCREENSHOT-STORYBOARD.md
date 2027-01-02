# dsh-site-log-check 截图分镜与视觉素材清单

## 现有实机与视觉资产

| 资产路径 | 用途 | 备注 |
|---|---|---|
| `docs/assets/dsh-site-log-check-tool-card-2026-12-13.png` | 工具结果卡片 | 展示 `site_log_check` 规则命中分级与条款出处摘要 |
| `docs/assets/quickstart.png` | 快速样例运行结果 | 基于 `samples/quickstart/input/SL-001-unsafe.yaml`（`error 0, warn 1, info 4`、`skipped: 12`） |
| `docs/assets/dsh-site-log-check-flow-v5-light.svg` | 核对流程图 | 展示 `logs[]` / `keyWorks[]` / `onsite[]` 三泳道比对与三种输出形态 |

## 推荐分镜（如重新采集）

1. **分镜 1 — 自带样例首跑**：输入 `samples/quickstart/input/SL-001-unsafe.yaml`，突出 `error 0, warn 1, info 4`、`skipped: 12` 与 GB/T 50319-2013 / 建市〔2002〕189 号引文定位。
2. **分镜 2 — 旁站记录交叉核对**：展示日志旁站声明与当日旁站记录互对（`SL-013`）及双方签字（`SL-011`）差异明细。
3. **分镜 3 — 多形态归档输出**：展示 `markdown`、`reportJson` 与三工作表（汇总、差异清单、未执行）`workbookBase64` 导出结果。
