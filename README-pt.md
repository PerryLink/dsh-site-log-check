# dsh-site-log-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-site-log-check` é um plugin do DeepSeek Harness para engenheiros de fiscalização de obras e representantes do fiscal-chefe auditarem diários de fiscalização e registros de acompanhamento presencial (witnessing). Ele lê uma exportação JSON ou YAML legível por máquina, aplica 14 regras versionadas com citação de cláusula (`SL-001` a `SL-014`) e retorna relatórios de discrepâncias em Markdown, JSON estruturado e Excel (`workbookBase64`).

![Cartão de resultados dsh-site-log-check](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **Aviso de hierarquia normativa e limites**: Este conjunto **não contém regras de nível `error`** — todas as 14 regras têm teto `warn` / `info` e nunca bloqueiam fluxos. A GB/T 50319-2013 é uma norma nacional **recomendada**; a continuidade diária (`SL-002`) deriva da norma provincial DBJT 13-144-2019 (teto `info`); assinaturas duplas (`SL-011`) derivam do Documento nº 189 [2002] Artigo 7; e assinaturas diárias seguem normas provinciais (como Shandong DB37/T 5009), de modo que `SL-007` verifica apenas o nome do registrador. O plugin relata somente discrepâncias literais, sem emitir parecer de conformidade.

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

3. Verifique a instalação e execute o exemplo incluído:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Executar `samples/quickstart/input/SL-001-unsafe.yaml` produz `site_log_check: 5 issue(s) — error 0, warn 1, info 4` e `skipped: 12`.

![Saída de início rápido dsh-site-log-check](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-site-log-check`.

## Capacidades principais

- **Continuidade diária e verificação de campos**: Detecta registros duplicados no mesmo dia ou fora do período (`SL-001`), lacunas de datas (`SL-002`) e campos vazios de clima, avanço, fiscalização, ocorrências/tratamento ou registrador (`SL-003` a `SL-007`).
- **Cruzamento de acompanhamento presencial**: Verifica listas declaradas (`SL-008`), horários de início/fim e ordem (`SL-009`), notas de ocorrências (`SL-010`), assinaturas duplas (`SL-011`), cobertura de serviços críticos (`SL-012`), alinhamento de datas diário-acompanhamento (`SL-013`) e metadados de local/processo/contratada (`SL-014`).
- **Três formatos de saída**: Cada execução retorna `markdown`, `reportJson` e `workbookBase64` (`.xlsx` com abas Resumo, Achados e Ignorados).
- **Verificação de citações literais no carregamento**: As 14 regras ficam em `rules/site-log-check.yaml` com validação de citação e teto de severidade (`rules/evidence/`).
- **Relato explícito de regras ignoradas**: Regras desativadas ou não aplicáveis aparecem em `skipped` com justificativa explícita.

## Como funciona

![Diagrama de fluxo dsh-site-log-check](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` analisa o JSON ou YAML em memória em três trilhas (`logs[]`, `keyWorks[]`, `onsite[]`), executa o motor puro `src/check.ts` contra `rules/site-log-check.yaml` e devolve Markdown, JSON e Excel sem alterar os arquivos originais.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura e não adiciona comandos slash nem rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `site_log_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita continuidade do diário de fiscalização e cobertura presencial, retornando Markdown, JSON e xlsx |

## Configuração

Funciona pronto para uso e aceita 5 chaves opcionais em `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: Diretrizes internas de fiscalização 2026
```

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves e parâmetros das 14 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`; não faz chamadas de rede nem grava em disco.
- **Apenas checagem literal**: Não julga validade de registros retroativos, motivo de dias sem obra ou autenticidade de assinaturas.
- **Lista padrão para edificações**: `SL-012` usa por padrão os serviços críticos do Documento nº 189 [2002] Art. 2; use `rulesFile` personalizado para obras civis ou municipais.
- **Aritmética de relógio local**: Compara datas diretamente como strings sem conversão de fuso horário.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gerenciador de pacotes | `pnpm@11.28.5` |
| Ambiente | ESM puro multiplataforma sem binários nativos; suporta modos `native` e `ptc` |

## Extensões e uso avançado

- **Adaptação a normas locais**: Copie `rules/site-log-check.yaml`, ajuste `keyWorks` de `SL-012` ou `minCoverageRatio` / `ignoreWeekends` de `SL-002` e informe o caminho via `rulesFile`.
- **Auditoria em lote**: Utilize o modo `ptc` ao auditar vários projetos para pagar o custo de schema apenas uma vez.

## FAQ

**Por que `SL-002` às vezes não gera apontamento mesmo com dias ausentes?**
Quando a cobertura diária atinge ou supera `minCoverageRatio` (padrão `0.9`), `SL-002` vai para `skipped` listando ainda assim as datas faltantes.

**Escrever "Sem ocorrências" na coluna de problemas aciona `SL-006`?**
Não. `SL-006` sinaliza apenas campos em branco.

**Qual a diferença em relação a `dsh-archive-check` e `dsh-hazplan-check`?**
Este plugin foca em diários de fiscalização e acompanhamento presencial; `dsh-archive-check` verifica arquivos de entrega de obra e `dsh-hazplan-check` planos de atividades críticas.

## Ecossistema e interoperabilidade

`dsh-site-log-check` injeta apenas `tools` e registra uma única ferramenta (`site_log_check`). Veja o catálogo completo PerryLink em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).
