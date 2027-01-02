# dsh-site-log-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión de solo lectura
<!-- /automd:compat -->

## Descripción general

`dsh-site-log-check` es un complemento de DeepSeek Harness para ingenieros de supervisión de obra y representantes del supervisor jefe que auditan bitácoras diarias de supervisión y registros de inspección presencial (witnessing). Lee una exportación JSON o YAML legible por máquina con la ventana de servicio, registros diarios, trabajos clave declarados y registros presenciales, aplica 14 reglas versionadas con cita de cláusula (`SL-001` a `SL-014`) y devuelve informes de discrepancias en Markdown, JSON estructurado y Excel (`workbookBase64`).

![Tarjeta de resultados dsh-site-log-check](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **Aviso de jerarquía normativa y límites**: Este conjunto **no contiene reglas de nivel `error`**; las 14 reglas tienen tope `warn` / `info` y nunca bloquean flujos de trabajo. GB/T 50319-2013 es una norma nacional **recomendada**; la continuidad diaria (`SL-002`) proviene de la norma provincial DBJT 13-144-2019 (tope `info`); las firmas duales (`SL-011`) provienen del Documento N.º 189 [2002] Artículo 7; y las firmas diarias pertenecen a normas provinciales (como Shandong DB37/T 5009), por lo que `SL-007` solo verifica el nombre del registrador. Este complemento solo informa discrepancias literales y no emite veredictos de cumplimiento.

## Inicio rápido

1. Instala el complemento:

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. Actívalo en tu perfil (usa por defecto `rules/site-log-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. Verifica la instalación y ejecuta el ejemplo incluido:

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Ejecutar `samples/quickstart/input/SL-001-unsafe.yaml` genera `site_log_check: 5 issue(s) — error 0, warn 1, info 4` y `skipped: 12`.

![Resultado de inicio rápido dsh-site-log-check](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-site-log-check`.

## Capacidades principales

- **Continuidad diaria y verificación de campos**: Detecta registros duplicados el mismo día o fuera de ventana (`SL-001`), días faltantes (`SL-002`) y campos vacíos de clima, avance, supervisión, incidencias/resolución o registrador (`SL-003` a `SL-007`).
- **Cruce de registros presenciales**: Comprueba listas declaradas (`SL-008`), horas de inicio/fin y orden (`SL-009`), notas de incidencias (`SL-010`), firmas duales (`SL-011`), cobertura de trabajos clave (`SL-012`), alineación de fechas bitácora-inspección (`SL-013`) y metadatos de obra/proceso/contratista (`SL-014`).
- **Tres formatos de salida**: Cada ejecución devuelve `markdown`, `reportJson` y `workbookBase64` (`.xlsx` con pestañas de Resumen, Hallazgos y Omitidos).
- **Citas textuales verificadas al cargar**: Las 14 reglas residen en `rules/site-log-check.yaml` con verificación de citas y techo de severidad (`rules/evidence/`).
- **Reporte explícito de omisiones**: Las reglas deshabilitadas o no ejecutables se listan en `skipped` con motivo explícito.

## Cómo funciona

![Diagrama de flujo dsh-site-log-check](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` analiza el JSON o YAML en memoria en tres carriles (`logs[]`, `keyWorks[]`, `onsite[]`), ejecuta el motor puro `src/check.ts` contra `rules/site-log-check.yaml` y devuelve Markdown, JSON y Excel sin modificar los archivos de origen.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura y no añade comandos slash ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `site_log_check` | `file` / `material` (uno requerido), `rulesFile` (opcional), `only` (opcional) | Audita la continuidad de bitácoras y cobertura presencial, devolviendo Markdown, JSON y xlsx |

## Configuración

Funciona sin configuración adicional y admite 5 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: Guías internas de supervisión 2026
```

Consulta [docs/configuration.md](docs/configuration.md) para ver todas las claves y parámetros de las 14 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`; nunca realiza llamadas de red ni escribe en disco.
- **Solo verificación literal**: No evalúa validez de retroactividades, motivos de días sin obra ni autenticidad de firmas.
- **Lista predeterminada de edificación**: `SL-012` usa por defecto los trabajos clave de edificación del Documento N.º 189 [2002] Art. 2; usa un `rulesFile` personalizado para obra civil o municipal.
- **Aritmética de reloj local**: Compara cadenas de fecha directamente sin conversión de zona horaria.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestor de paquetes | `pnpm@11.28.5` |
| Entorno | ESM puro multiplataforma sin binarios nativos; soporta modos `native` y `ptc` |

## Extensiones y uso avanzado

- **Adaptación a normas locales**: Copia `rules/site-log-check.yaml`, ajusta `keyWorks` de `SL-012` o `minCoverageRatio` / `ignoreWeekends` de `SL-002`, y pásalo mediante `rulesFile`.
- **Auditoría por lotes**: Usa el modo `ptc` al auditar múltiples proyectos para pagar el coste de esquema una sola vez.

## FAQ

**¿Por qué `SL-002` a veces no reporta hallazgos aunque falten días?**
Cuando la cobertura diaria alcanza o supera `minCoverageRatio` (predeterminado `0.9`), `SL-002` pasa a `skipped` listando igualmente las fechas faltantes.

**¿Escribir «Sin incidencias» en la columna de problemas dispara `SL-006`?**
No. `SL-006` solo marca campos vacíos.

**¿En qué se diferencia de `dsh-archive-check` y `dsh-hazplan-check`?**
Este complemento audita bitácoras diarias y supervisión presencial; `dsh-archive-check` verifica integridad de archivo de obra y `dsh-hazplan-check` planes de trabajos de alto riesgo.

## Ecosistema e interoperabilidad

`dsh-site-log-check` inyecta únicamente `tools` y registra una sola herramienta (`site_log_check`). Consulta el catálogo completo de PerryLink en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado bajo [Apache License 2.0](LICENSE).
