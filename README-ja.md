# dsh-site-log-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-site-log-check` は、建設監理技術者・総監代表向けの DeepSeek Harness プラグインです。機械可読な JSON/YAML 形式の監理データ（監理期間、日々の監理日誌、立会対象工程一覧、立会記録）を読み込み、条文出典付きの 14 のバージョン管理ルール（`SL-001`～`SL-014`）を適用して、欠損日・重複記録・必須欄漏れ・立会記録の抜けを日付・項目・根拠条文付きで検出し、Markdown・JSON・Excel（`workbookBase64`）の 3 形式で出力します。

![dsh-site-log-check ツール結果カード](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **基準効力と検査境界に関する注意**：本ルールセットには **`error` レベルのルールは含まれず**、全 14 ルールが `warn` / `info` を上限とし業務フローを遮断しません。GB/T 50319-2013 は**推奨国家標準**であり、日付連続性（`SL-002`）は福建省地方標準 DBJT 13-144-2019 に由来（上限 `info`）、双方署名（`SL-011`）は建市〔2002〕189 号第 7 条に由来、日次署名・総監確認は地方標準（山東 DB37/T 5009 等）のため `SL-007` は記録者名の有無のみを確認します。本プラグインは記載上の差異のみを報告し、法令適合性や責任判断は行いません。

## クイックスタート

1. プラグインをインストール：

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. プロファイルで有効化（デフォルトは同梱の `rules/site-log-check.yaml`）：

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. 導入確認と同梱サンプルの実行：

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   同梱サンプル（`samples/quickstart/input/SL-001-unsafe.yaml`）は `site_log_check: 5 issue(s) — error 0, warn 1, info 4` および `skipped: 12` を出力します。

![dsh-site-log-check クイックスタート結果](docs/assets/quickstart.png)

アンインストール：`dsh plugin --profile <name> remove dsh-site-log-check`。

## 主な機能

- **日誌連続性と必須項目チェック**：同日重複や期間外日付（`SL-001`）、欠損日カバレッジ（`SL-002`）、天候・進捗・監理業務・課題対応・記録者の 5 項目（`SL-003`～`SL-007`）を検証します。
- **立会対象一覧と記録の突合**：立会対象宣言（`SL-008`）、開始/終了時刻と順序（`SL-009`）、課題記録（`SL-010`）、双方署名（`SL-011`）、対象工程の網羅（`SL-012`）、日誌と立会記録の日付突合（`SL-013`）、部位・工程・施工者情報（`SL-014`）を確認します。
- **3 種類の出力形式**：1 回の実行で `markdown`、`reportJson`、および 3 シート構成（要約・差異一覧・未実行）の `.xlsx`（`workbookBase64`）を同時出力します。
- **逐語引用とロード時検証**：14 ルールを YAML で分離管理し、ロード時に引用長と重要度上限を検証します（証跡は `rules/evidence/`）。
- **未実行項目の明示報告**：列不足や設定によるスキップ、閾値達成ルールは理由付きで `skipped` に記録されます。

## 動作の仕組み

![dsh-site-log-check フロー図](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` は入力 JSON/YAML をメモリ上で `logs[]`・`keyWorks[]`・`onsite[]` の 3 レーンへ展開し、純粋関数エンジン `src/check.ts` が `rules/site-log-check.yaml` に基づいて 14 項目を評価、元ファイルを変更せずに Markdown・JSON・Excel を返却します。

## コマンド・ツール・UI

読み取り専用ツール 1 件のみを登録し、スラッシュコマンドや Web ルートは追加しません：

| ツール | パラメータ | 説明 |
|---|---|---|
| `site_log_check` | `file` / `material`（いずれか必須）、`rulesFile`（任意）、`only`（任意） | 監理日誌の連続性と立会網羅率を検証し Markdown・JSON・xlsx を出力 |

## 設定

デフォルトのまま利用でき、`cordis.yml` で 5 つのオプションキー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）を上書きできます：

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: 2026年社内監理細則を適用
```

全設定キーとルール別パラメータの詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []`。外部通信やディスク書き込みは一切行いません。
- **記載ベースの機械照合のみ**：追記の妥当性、欠損理由（休工・祝日等）、署名の真偽や記述内容の正確性は判定しません。
- **デフォルト立会一覧の適用範囲**：`SL-012` の既定 `keyWorks` は建市〔2002〕189 号第 2 条に基づく建築工事向けです。土木・インフラ案件ではカスタム `rulesFile` を指定してください。
- **壁時計ベースの日時計算**：入力文字列のまま比較し、タイムゾーン変換は行いません。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| パッケージマネージャ | `pnpm@11.28.5` |
| 実行環境 | クロスプラットフォーム純 ESM・ネイティブ依存なし；`native` / `ptc` 両対応 |

## 拡張と高度な使い方

- **地方基準・非建築分野への適合**：`rules/site-log-check.yaml` を複製して `SL-012` の `keyWorks` や `SL-002` の `minCoverageRatio` / `ignoreWeekends` を調整し、`rulesFile` で指定します。
- **複数案件の一括検証**：ディレクトリ全体をバッチ監査する場合は、ツール schema コストが 1 回で済む `ptc` モードが適しています。

## FAQ

**欠損日があるのに `SL-002` が指摘を出さない場合があるのはなぜですか？**
日誌カバレッジが `minCoverageRatio`（既定 `0.9`）以上の場合、`SL-002` は `skipped` に入りつつ欠損日一覧を注記します。全欠損日を指摘したい場合は閾値を引き上げてください。

**「課題」欄に「異常なし」と記入すると `SL-006` に該当しますか？**
いいえ。`SL-006` は空欄のみを検出し、明示的な記載があれば通過します。

**`dsh-archive-check` や `dsh-hazplan-check` との違いは？**
本プラグインは日々の監理日誌と立会記録に特化し、`dsh-archive-check` は竣工アーカイブ網羅性、`dsh-hazplan-check` は危険作業専門計画書を検証します。3 つは併用可能です。

## エコシステムと相互運用

`dsh-site-log-check` は `tools` のみを注入し単一ツール `site_log_check` を登録します。全 PerryLink プラグイン一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) のもとで公開されています。
