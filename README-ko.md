# dsh-site-log-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-site-log-check`는 건설 감리 기술자 및 책임감리원 대리인을 위한 DeepSeek Harness 감리일지·입회기록 검증 플러그인입니다. 기계 판독 가능한 JSON/YAML 감리 데이터(감리 기간, 일별 감리일지, 입회 대상 공종 목록, 입회 기록)를 읽어 조항 출처가 명시된 14개 버전 관리 규칙(`SL-001`–`SL-014`)을 적용하고, 누락일·중복 일지·필수 항목 누락·입회 누락을 날짜·컬럼·인용 조항과 함께 Markdown, JSON, Excel(`workbookBase64`) 3종으로 출력합니다.

![dsh-site-log-check 도구 결과 카드](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **표준 효력 및 검증 경계 안내**: 본 규칙 세트에는 **`error` 등급 규칙이 없으며** 14개 모두 `warn` / `info` 상한으로 업무 흐름을 차단하지 않습니다. GB/T 50319-2013은 **권장 국가표준**이며, 날짜 연속성(`SL-002`)은 지방표준 DBJT 13-144-2019(상한 `info`), 양측 서명(`SL-011`)은 建市〔2002〕189호 제7조, 일일 서명 및 책임감리원 확인은 지방표준(예: 산둥 DB37/T 5009)에 근거하므로 `SL-007`은 기록자 기재 여부만 확인합니다. 본 플러그인은 문면상 차이만 보고하며 법적 준수 여부나 책임을 판정하지 않습니다.

## 빠른 시작

1. 플러그인 설치:

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. 프로필에 활성화(기본값: 내장 `rules/site-log-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. 설치 확인 및 내장 샘플 실행:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   내장 샘플(`samples/quickstart/input/SL-001-unsafe.yaml`) 실행 시 `site_log_check: 5 issue(s) — error 0, warn 1, info 4` 및 `skipped: 12`가 출력됩니다.

![dsh-site-log-check 빠른 시작 결과](docs/assets/quickstart.png)

제거 명령: `dsh plugin --profile <name> remove dsh-site-log-check`.

## 핵심 기능

- **일지 연속성 및 필수 항목 점검**: 동일 날짜 중복·기간 외 날짜(`SL-001`), 누락일 커버리지(`SL-002`), 날씨·시공 진척·감리 업무·문제 및 조치·기록자 5개 컬럼(`SL-003`–`SL-007`)을 검사합니다.
- **입회 목록 및 기록 교차 검증**: 입회 목록 선언(`SL-008`), 시작/종료 시각 및 순서(`SL-009`), 문제 처리(`SL-010`), 양측 서명(`SL-011`), 핵심 공종 전체 커버리지(`SL-012`), 일지-입회 기록 날짜 대조(`SL-013`), 핵심 부위/공종/시공사 정보(`SL-014`)를 점검합니다.
- **3종 산출물 동시 출력**: 1회 호출로 `markdown`, `reportJson`, 그리고 3개 시트(요약·차이 목록·미실행)가 담긴 `.xlsx`(`workbookBase64`)를 반환합니다.
- **원문 인용 및 로드 시점 검증**: 14개 규칙을 YAML로 분리 관리하며 로드 시 인용 길이와 심각도 상한을 검증합니다(근거는 `rules/evidence/`).
- **미실행 규칙 명시 보고**: 컬럼 부재, 비활성화 또는 커버리지 기준 충족 규칙은 사유와 함께 `skipped`에 기록됩니다.

## 동작 방식

![dsh-site-log-check 흐름도](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check`는 메모리에서 입력 JSON/YAML을 `logs[]`, `keyWorks[]`, `onsite[]` 3개 레인으로 파싱한 뒤 순수 함수 엔진 `src/check.ts`로 `rules/site-log-check.yaml`의 14개 규칙을 평가해 원본을 수정하지 않고 Markdown, JSON, Excel을 출력합니다.

## 명령어, 도구 및 UI

읽기 전용 도구 1개만 등록하며 슬래시 명령어나 웹 라우트는 추가하지 않습니다:

| 도구 | 파라미터 | 설명 |
|---|---|---|
| `site_log_check` | `file` / `material`(택1 필수), `rulesFile`(선택), `only`(선택) | 감리일지 연속성 및 입회 커버리지를 검증하고 Markdown, JSON, xlsx 반환 |

## 구성

기본 설정으로 즉시 사용 가능하며 `cordis.yml`에서 5개 구성 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)를 재정의할 수 있습니다:

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: 2026년 자체 감리 지침 적용
```

전체 구성 키와 규칙별 파라미터 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []`. 네트워크 통신이나 파일 쓰기를 수행하지 않습니다.
- **문면 대조 전용**: 사후 보완의 적정성, 누락 사유(휴공·공휴일 등), 서명 진위 또는 내용 정확성은 판단하지 않습니다.
- **기본 입회 목록 범위**: `SL-012`의 기본 `keyWorks`는 建市〔2002〕189호 제2조의 건축공사 기준입니다. 토목·인프라 현장은 사용자 지정 `rulesFile`로 교체하세요.
- **월클록 날짜 연산**: 입력 문자열 기준으로 직접 비교하며 시간대 변환을 수행하지 않습니다.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 지원) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 패키지 관리자 | `pnpm@11.28.5` |
| 런타임 | 크로스 플랫폼 순수 ESM, 네이티브 의존성 없음; `native` 및 `ptc` 모드 지원 |

## 확장 및 고급 사용법

- **지방 기준 및 타 공종 대응**: `rules/site-log-check.yaml`을 복사해 `SL-012`의 `keyWorks`나 `SL-002`의 `minCoverageRatio` / `ignoreWeekends`를 조정하고 `rulesFile`로 지정하세요.
- **다수 현장 일괄 점검**: 여러 프로젝트 데이터를 배치 점검할 때는 도구 스키마 비용을 한 번만 지불하는 `ptc` 모드를 권장합니다.

## FAQ

**누락일이 있는데 `SL-002`가 이슈를 보고하지 않는 이유는 무엇인가요?**
감리 기간 일지 커버리지가 `minCoverageRatio`(기본값 `0.9`) 이상이면 `SL-002`는 `skipped`로 분류되며 설명란에 누락일을 함께 나열합니다.

**문제점 항목에 "특이사항 없음"을 적으면 `SL-006` 오류가 나나요?**
아니요. `SL-006`은 공란 여부만 확인하므로 내용이 기재되어 있으면 통과합니다.

**`dsh-archive-check`, `dsh-hazplan-check`와는 어떻게 다른가요?**
본 플러그인은 일일 감리일지와 입회 기록에 특화되어 있으며, `dsh-archive-check`는 준공 아카이브 완비성, `dsh-hazplan-check`는 위험 공정 전문 계획을 검증합니다. 세 플러그인은 함께 설치할 수 있습니다.

## 생태계 및 상호운용성

`dsh-site-log-check`는 `tools` 서비스만 주입하고 단일 도구 `site_log_check`만 등록합니다. 전체 PerryLink 플러그인 목록은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE)으로 배포됩니다.
