# dsh-site-log-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **7,281** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-site-log-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-site-log-check` é um plugin do DeepSeek Harness para engenheiros de fiscalização e supervisores-chefes que auditam diários de supervisão e registros de acompanhamento presencial. Ele lê uma exportação JSON ou YAML legível por máquina contendo janela de serviço, diários, obras-chave declaradas e registros em campo, aplica 14 regras versionadas (`SL-001` a `SL-014`) e retorna relatórios em Markdown, JSON estruturado e Excel (`workbookBase64`).

![dsh-site-log-check tool result card](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **Aviso de hierarquia de normas e limites**: Este conjunto não contém **nenhuma regra de nível `error`**; todas as 14 regras são limitadas a `warn` ou `info` e nunca bloqueiam fluxos. A GB/T 50319-2013 é uma norma nacional **recomendada** (Anúncio MOHURD n.º 35). A continuidade diária (`SL-002`) deriva da norma provincial DBJT 13-144-2019 (limitada a `info`); assinaturas duplas (`SL-011`) derivam do Documento n.º 189 [2002] artigo 7. Os diários e acompanhamentos continuam sendo deveres legais sob o artigo 38 do Decreto n.º 279 do Conselho de Estado, enquanto este plugin reporta apenas discrepâncias literais.

## Início rápido

1. Instale o plugin:

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. Ative-o no seu perfil (usa por padrão `rules/site-log-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. Verifique a instalação e execute a amostra incluída:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   A execução da amostra (`samples/quickstart/input/SL-001-unsafe.yaml`) produz `site_log_check: 5 issue(s) — error 0, warn 1, info 4` e `skipped: 12`.

![dsh-site-log-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-site-log-check`.

## Recursos principais

- **Continuidade e campos de diários**: Detecta diários duplicados no mesmo dia ou fora da janela (`SL-001`), dias corridos ausentes (`SL-002`) e falta de clima, progresso, trabalho de supervisão, problemas/resoluções ou registrador (`SL-003` a `SL-007`).
- **Verificações cruzadas de acompanhamento**: Confere listas de obras-chave declaradas (`SL-008`), presença e ordem de hora início/fim (`SL-009`), notas de problemas (`SL-010`), assinaturas duplas (`SL-011`), cobertura de obras-chave (`SL-012`), alinhamento de datas (`SL-013`) e metadados de local/processo/contratada (`SL-014`).
- **Três formatos de saída**: Cada execução retorna `markdown`, `reportJson` e `workbookBase64` (pasta `.xlsx` com abas Resumo, Achados e Ignoradas).
- **Aplicação de citações literais**: Todas as 14 regras ficam em `rules/site-log-check.yaml` com checagem de citações e tetos de severidade.
- **Relatório explícito de omissões**: Regras não executáveis ou desativadas aparecem em `skipped` com motivos explícitos.

## Como funciona

![dsh-site-log-check flow diagram](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` analisa a exportação JSON ou YAML em memória em `logs[]`, `keyWorks[]` e `onsite[]` alinhados ao calendário de serviço, executa `src/check.ts` contra `rules/site-log-check.yaml` e gera Markdown, JSON e Excel sem alterar os arquivos fonte.

## Comandos, ferramentas e interface

Este plugin registra 1 ferramenta somente leitura e não adiciona comandos de barra, subcomandos CLI ou rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `site_log_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita continuidade do diário de supervisão e cobertura presencial retornando Markdown, JSON e xlsx |

## Configuração

Funciona pronto para uso com 5 chaves opcionais em `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: Using 2026 internal supervision guidelines
```

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves, parâmetros de regra e as 14 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []`, `external: []`; nunca faz chamadas de rede, invoca modelos externos ou grava arquivos em disco (`workbookBase64` é retornado em memória).
- **Apenas verificações literais**: Não julga validade de preenchimentos retroativos, motivo de dias ausentes, autenticidade de assinaturas ou precisão narrativa.
- **Lista padrão de edificações**: `SL-012` usa obras-chave de edificação do Documento n.º 189 [2002] artigo 2; substitua `keyWorks` via `rulesFile` para obras municipais ou civis.
- **Aritmética de datas local**: Opera diretamente em strings de data sem conversão de fuso horário.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gerenciador de pacotes | `pnpm@11.7.0` |
| Tempo de execução | ESM puro multiplataforma, sem vinculações nativas; suporta modos `native` e `ptc` |

## Extensões e uso avançado

- **Adaptar a normas locais ou outras disciplinas**: Copie `rules/site-log-check.yaml`, ajuste `keyWorks` de `SL-012` ou `minCoverageRatio` / `ignoreWeekends` de `SL-002`, e aponte em `rulesFile`.
- **Auditoria em lote**: Use o modo `ptc` ao verificar vários projetos para pagar o custo do esquema uma única vez.

## Perguntas frequentes

**Por que `SL-002` não reportou achados mesmo com alguns dias faltantes?**  
Quando a cobertura diária atinge ou supera `minCoverageRatio` (padrão `0.9`), `SL-002` aparece em `skipped` ainda listando as datas ausentes.

**Escrever "Sem problemas" na coluna de ocorrências aciona `SL-006`?**  
Não. `SL-006` verifica apenas se o campo está preenchido.

**Qual a diferença para `dsh-archive-check` ou `dsh-hazplan-check`?**  
`dsh-site-log-check` audita diários e acompanhamento presencial; `dsh-archive-check` audita arquivos de projeto e `dsh-hazplan-check` audita planos de obras perigosas.

## Ecossistema e interoperabilidade

`dsh-site-log-check` injeta apenas `tools`, registra uma única ferramenta (`site_log_check`) e não adiciona chaves de serviço, slots de UI ou ouvintes de eventos. Consulte [docs/family.md](docs/family.md) para o catálogo completo da família PerryLink.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).

<!-- automd:footer -->
