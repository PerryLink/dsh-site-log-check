# dsh-site-log-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-site-log-check` 是面向工程監理工程師與總監代表的 DeepSeek Harness 監理日誌與旁站記錄核對外掛。它讀取一份機器可讀的監理資料匯出（監理服務期、逐日監理日誌、需旁站的關鍵部位與工序清單及旁站記錄），套用 14 條帶條款出處的版本化規則（`SL-001` 至 `SL-014`），將缺日、重複日誌、缺欄及旁站記錄漏項定位到具體日期、欄位與所引條款，同時產出 Markdown、JSON 與 Excel 活頁簿（`workbookBase64`）三種交付形態。

![dsh-site-log-check 工具結果卡片](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **標準效力與核對邊界聲明**：本規則庫**沒有 `error` 級規則**，全部 14 條封頂 `warn` / `info`，不阻斷業務流程。承載此處所核具體條款的《建設工程監理規範》（GB/T 50319-2013）為**推薦性國家標準**（住建部公告第 35 號批准，前言未聲明任何強制性章）；「日期應連續」出自地方標準福建省 DBJT 13-144-2019（故 `SL-002` 封頂 `info`）；旁站雙方簽字出自建市〔2002〕189 號第七條而非 GB/T 50319 表 A.0.6；每日簽字與總監簽閱屬地方標準（如山東 DB37/T 5009）故僅核對記錄人（`SL-007`）。監理日誌與旁站監理本身是《建設工程品質管理條例》第三十八條規定的法定義務，但本外掛只報字面差異，不下合規結論、不認定責任。

## 快速上手

1. 安裝外掛：

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. 在 profile 中啟用（預設指向隨包的 `rules/site-log-check.yaml`）：

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. 驗證安裝並執行內建範例：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   內建範例（`samples/quickstart/input/SL-001-unsafe.yaml`）會輸出 `site_log_check: 5 issue(s) — error 0, warn 1, info 4` 與 `skipped: 12`。

![dsh-site-log-check 快速範例執行結果](docs/assets/quickstart.png)

移除指令：`dsh plugin --profile <name> remove dsh-site-log-check`。

## 核心能力

- **跨日連續性與欄位完整性核對**：檢查同一日曆日誌是否重複、日期是否落在監理服務期內（`SL-001`）、服務期缺日涵蓋率（`SL-002`），以及天氣、施工進展、監理工作、存在問題及處理情況與記錄人五項欄位（`SL-003` 至 `SL-007`）。
- **旁站清單與記錄交叉核對**：核對旁站清單聲明（`SL-008`）、旁站記錄起訖時間與先後順序（`SL-009`）、問題處理（`SL-010`）、雙方簽字（`SL-011`）、清單全涵蓋（`SL-012`）、日誌旁站聲明與當日旁站記錄互對（`SL-013`）以及關鍵部位/工序/施工單位要素（`SL-014`）。
- **三種交付形態**：一次呼叫同步輸出 `markdown`、`reportJson` 與 `workbookBase64`（含彙總、差異清單、未執行三張工作表的 `.xlsx`）。
- **逐字引文與載入期驗證**：14 條規則與程式碼分離，載入期強制驗證摘錄長度與依據等級封頂，完整核驗記錄收錄於 `rules/evidence/`。
- **未執行項顯式自報**：缺欄、停用或涵蓋率達標未報差異的規則均列入 `skipped` 並寫明原因，不靜默通過。

## 工作原理

![dsh-site-log-check 核對流程圖](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` 在本機記憶體中將監理資料解析為服務期、日誌（`logs[]`）、旁站清單（`keyWorks[]`）與旁站記錄（`onsite[]`）三條泳道，交由純函式檢查核心 `src/check.ts` 套用 `rules/site-log-check.yaml` 執行 14 項比對，輸出 Markdown、JSON 與 Base64 編碼的 Excel 報告，全程唯讀不修改原始檔案。

## 命令、工具與介面

本外掛僅向 DeepSeek Harness 註冊 1 個唯讀工具，不新增斜線命令、CLI 子命令或 Web 路由：

| 工具名 | 參數 | 說明 |
|---|---|---|
| `site_log_check` | `file` / `material`（二選一）、`rulesFile`（可選）、`only`（可選） | 核對監理日誌連續性與旁站涵蓋並輸出 Markdown、JSON 與 xlsx 報告 |

## 設定

預設即可使用，可在 `cordis.yml` 中按需覆寫 5 個設定鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）：

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: 本機構實施細則 2026 版
```

完整的設定鍵、規則級參數與 14 條規則明細見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純離線唯讀**：`network: false`、`writes: []`、`external: []`，不聯網、不呼叫外部模型、不改動原件；xlsx 報告以 `workbookBase64` 傳回。
- **僅做字面核對**：不判斷補記是否成立、缺日原因、簽字是否真實或欄位內容是否正確。
- **預設旁站清單適用範圍**：`SL-012` 預設 `keyWorks` 逐字取自建市〔2002〕189 號第二條，僅涵蓋房屋建築工程；其他專業請透過自訂 `rulesFile` 替換清單。
- **牆上時鐘運算**：所有日期時間比較基於輸入字串做牆上時鐘運算，不做時區換算。

## 相容性

| 項目 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 套件管理器 | `pnpm@11.28.5` |
| 執行環境 | 全平台純 ESM，無原生相依；支援 `native` 與 `ptc` 工具模式 |

## 擴充與進階

- **適配地方標準或非房建專業**：複製 `rules/site-log-check.yaml`，按專業工程替換 `SL-012` 的 `keyWorks` 或調整 `SL-002` 的 `minCoverageRatio` / `ignoreWeekends`，透過 `rulesFile` 指定路徑。
- **批次核對多專案資料**：批次核對整個目錄的監理資料時建議使用 `ptc` 模式，工具 schema 成本僅支付一次。

## FAQ

**為什麼 `SL-002`（缺日檢查）有時不報差異？**
當服務期日誌涵蓋率達到或高於 `minCoverageRatio`（預設 `0.9`）時，`SL-002` 會進入 `skipped` 並在說明中列出缺日，不逐日報錯。

**日誌的「存在的問題」一欄寫「未發現問題」會被 `SL-006` 報錯嗎？**
不會。`SL-006` 僅核對欄位是否填寫，留空才報。

**`dsh-site-log-check` 與 `dsh-archive-check`、`dsh-hazplan-check` 有何區別？**
本外掛專注日常監理日誌連續性與旁站涵蓋；`dsh-archive-check` 核對工程歸檔齊備性，`dsh-hazplan-check` 核對危大工程專項方案章節，三者可並行安裝。

## 生態與互通

`dsh-site-log-check` 僅注入 `tools` 服務並註冊單一工具 `site_log_check`，不佔用服務鍵、用戶端 slot 或事件監聽。完整的 PerryLink 外掛家族清單見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

本專案採用 [Apache License 2.0](LICENSE) 開源。
