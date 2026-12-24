# dsh-site-log-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **7,281** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-site-log-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-site-log-check` es un plugin de DeepSeek Harness para ingenieros de supervisión de obra y representantes del supervisor jefe que auditan diarios de supervisión y registros de supervisión lateral (testigo). Lee una exportación JSON o YAML legible por máquina con la ventana de servicio, diarios, trabajos clave declarados y registros in situ, aplica 14 reglas versionadas (`SL-001` a `SL-014`) y devuelve informes de discrepancias en Markdown, JSON estructurado y Excel (`workbookBase64`).

![dsh-site-log-check tool result card](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **Aviso sobre jerarquía de normas y límites**: Este conjunto no contiene **ninguna regla de nivel `error`**; las 14 reglas se limitan a `warn` o `info` y nunca bloquean flujos de trabajo. GB/T 50319-2013 es una norma nacional **recomendada** (Anuncio MOHURD n.º 35). La continuidad diaria (`SL-002`) deriva de la norma provincial DBJT 13-144-2019 (limitada a `info`); las firmas dobles (`SL-011`) derivan del Documento n.º 189 [2002] artículo 7. Los diarios de supervisión y la supervisión lateral siguen siendo deberes legales bajo el artículo 38 del Decreto n.º 279 del Consejo de Estado, mientras que este plugin solo reporta discrepancias literales.

## Inicio rápido

1. Instala el plugin:

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. Habilítalo en tu perfil (usa por defecto `rules/site-log-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. Verifica la instalación y ejecuta la muestra incluida:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Al ejecutar la muestra (`samples/quickstart/input/SL-001-unsafe.yaml`) devuelve `site_log_check: 5 issue(s) — error 0, warn 1, info 4` y `skipped: 12`.

![dsh-site-log-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-site-log-check`.

## Capacidades principales

- **Continuidad y campos de diarios**: Detecta diarios duplicados del mismo día o fuera de ventana (`SL-001`), días naturales faltantes (`SL-002`) y ausencia de clima, avance, labor de supervisión, incidencias/resolución o registrador (`SL-003` a `SL-007`).
- **Controles cruzados de supervisión lateral**: Verifica listas de trabajos clave declarados (`SL-008`), presencia y orden de hora de inicio/fin (`SL-009`), notas de incidencias (`SL-010`), firmas dobles (`SL-011`), cobertura de trabajos clave (`SL-012`), alineación de fechas (`SL-013`) y metadatos de sitio/proceso/contratista (`SL-014`).
- **Tres formatos de salida**: Cada ejecución devuelve `markdown`, `reportJson` y `workbookBase64` (un libro `.xlsx` con hojas Resumen, Hallazgos y Omitidas).
- **Control de citas literales**: Las 14 reglas viven en `rules/site-log-check.yaml` con verificación de citas y topes de severidad.
- **Informe explícito de omisiones**: Las reglas no ejecutables o deshabilitadas aparecen en `skipped` con motivos explícitos.

## Cómo funciona

![dsh-site-log-check flow diagram](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` analiza en memoria la exportación JSON o YAML en `logs[]`, `keyWorks[]` y `onsite[]` alineados al calendario de servicio, ejecuta `src/check.ts` contra `rules/site-log-check.yaml` y genera salidas Markdown, JSON y Excel sin alterar los archivos fuente.

## Comandos, herramientas e interfaz

Este plugin registra 1 herramienta de solo lectura y no añade comandos de barra, subcomandos CLI ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `site_log_check` | `file` / `material` (uno obligatorio), `rulesFile` (opcional), `only` (opcional) | Audita la continuidad del diario de supervisión y cobertura de testigos devolviendo Markdown, JSON y xlsx |

## Configuración

Funciona listo para usar con 5 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: Using 2026 internal supervision guidelines
```

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves, parámetros de regla y las 14 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: Declara `network: false`, `writes: []`, `external: []`; nunca hace llamadas de red, invoca modelos externos ni escribe archivos en disco (`workbookBase64` se devuelve en memoria).
- **Solo comprobaciones literales**: No juzga si los registros retroactivos son válidos, por qué faltan días, si las firmas son auténticas ni la exactitud narrativa.
- **Lista predeterminada de edificación**: `SL-012` usa por defecto trabajos clave de edificación del Documento n.º 189 [2002] artículo 2; reemplaza `keyWorks` mediante `rulesFile` para obra municipal o civil.
- **Aritmética de fechas de reloj local**: Opera directamente sobre cadenas de fecha sin conversión de zona horaria.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gestor de paquetes | `pnpm@11.7.0` |
| Entorno de ejecución | ESM puro multiplataforma, sin enlaces nativos; soporta modos `native` y `ptc` |

## Extensiones y uso avanzado

- **Adaptar a normas locales u otras disciplinas**: Copia `rules/site-log-check.yaml`, personaliza `keyWorks` de `SL-012` o `minCoverageRatio` / `ignoreWeekends` de `SL-002`, y pasa la ruta en `rulesFile`.
- **Auditoría por lotes**: Usa el modo `ptc` al revisar múltiples proyectos para pagar el coste del esquema una sola vez.

## Preguntas frecuentes

**¿Por qué `SL-002` no reportó hallazgos aunque faltan algunos días?**  
Cuando la cobertura diaria alcanza o supera `minCoverageRatio` (por defecto `0.9`), `SL-002` se registra en `skipped` enumerando igualmente las fechas faltantes.

**¿Escribir "Sin incidencias" en la columna de problemas activa `SL-006`?**  
No. `SL-006` solo comprueba que el campo no esté en blanco.

**¿En qué se diferencia de `dsh-archive-check` o `dsh-hazplan-check`?**  
`dsh-site-log-check` audita diarios y supervisión lateral; `dsh-archive-check` audita archivos de proyecto y `dsh-hazplan-check` audita planes de obras peligrosas.

## Ecosistema e interoperabilidad

`dsh-site-log-check` solo inyecta `tools`, registra una única herramienta (`site_log_check`) y no añade claves de servicio, espacios de UI ni oyentes de eventos. Consulta [docs/family.md](docs/family.md) para el catálogo completo de PerryLink.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Bajo licencia [Apache License 2.0](LICENSE).

<!-- automd:footer -->
