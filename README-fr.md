# dsh-site-log-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-site-log-check` est un plugin DeepSeek Harness destiné aux ingénieurs de supervision de chantier pour auditer les journaux quotidiens de supervision et les relevés de contrôle en présence (witnessing). Il lit un export JSON ou YAML lisible par machine, applique 14 règles versionnées avec référence de clause (`SL-001` à `SL-014`) et produit des rapports d'écarts en Markdown, JSON structuré et Excel (`workbookBase64`).

![Carte de résultats dsh-site-log-check](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **Avis sur la hiérarchie normative et les limites** : Cet ensemble ne comporte **aucune règle de niveau `error`** — les 14 règles sont plafonnées à `warn` / `info` et ne bloquent jamais le flux. GB/T 50319-2013 est une norme nationale **recommandée** ; la continuité quotidienne (`SL-002`) provient de la norme provinciale DBJT 13-144-2019 (plafond `info`) ; les doubles signatures (`SL-011`) proviennent du Document n° 189 [2002] Article 7 ; les signatures quotidiennes relèvent de normes provinciales (ex. Shandong DB37/T 5009), donc `SL-007` vérifie uniquement le nom du rédacteur. Le plugin signale uniquement des écarts littéraux sans verdict de conformité.

## Démarrage rapide

1. Installer le plugin :

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. L'activer dans votre profil (utilise par défaut `rules/site-log-check.yaml`) :

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. Vérifier l'installation et exécuter l'échantillon fourni :

   ```sh
   # macOS / Linux
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   # Windows PowerShell
   dsh --profile <name> --dump-config | Select-String 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   L'échantillon (`samples/quickstart/input/SL-001-unsafe.yaml`) produit `site_log_check: 5 issue(s) — error 0, warn 1, info 4` et `skipped: 12`.

![Sortie de démarrage rapide dsh-site-log-check](docs/assets/quickstart.png)

Pour désinstaller : `dsh plugin --profile <name> remove dsh-site-log-check`.

## Capacités principales

- **Continuité quotidienne et vérification des champs** : Détecte les doublons journaliers ou dates hors période (`SL-001`), les jours manquants (`SL-002`) et les champs vides météo, avancement, supervision, incidents/traitement ou rédacteur (`SL-003` à `SL-007`).
- **Contrôle croisé du suivi en présence** : Vérifie les listes déclarées (`SL-008`), heures début/fin et ordre (`SL-009`), notes d'incidents (`SL-010`), doubles signatures (`SL-011`), couverture des travaux clés (`SL-012`), alignement des dates journal-contrôle (`SL-013`) et métadonnées site/procédé/entreprise (`SL-014`).
- **Trois formats de sortie** : Chaque exécution renvoie `markdown`, `reportJson` et `workbookBase64` (`.xlsx` à 3 onglets : Synthèse, Écarts, Ignorés).
- **Vérification des citations au chargement** : Les 14 règles vivent dans `rules/site-log-check.yaml` avec contrôle de citations et de sévérité (`rules/evidence/`).
- **Signalement explicite des règles ignorées** : Les règles désactivées ou non exécutables figurent dans `skipped` avec leur motif.

## Fonctionnement

![Diagramme de flux dsh-site-log-check](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` analyse le JSON/YAML en mémoire selon trois voies (`logs[]`, `keyWorks[]`, `onsite[]`), exécute le moteur pur `src/check.ts` sur `rules/site-log-check.yaml` et génère Markdown, JSON et Excel sans toucher aux fichiers source.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule sans commande slash ni route web :

| Outil | Paramètres | Description |
|---|---|---|
| `site_log_check` | `file` / `material` (un requis), `rulesFile` (optionnel), `only` (optionnel) | Audite la continuité du journal et la couverture du suivi en présence, renvoie Markdown, JSON et xlsx |

## Configuration

Prêt à l'emploi avec 5 clés optionnelles dans `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) :

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: Directives internes de supervision 2026
```

Voir [docs/configuration.md](docs/configuration.md) pour l'ensemble des clés et des paramètres des 14 règles.

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []` ; aucun appel réseau ni écriture sur disque.
- **Vérification littérale uniquement** : N'évalue ni la validité d'un rattrapage, ni la cause d'un jour sans journal, ni l'authenticité des signatures.
- **Liste par défaut orientée bâtiment** : `SL-012` reprend par défaut le Document n° 189 [2002] Art. 2 ; utilisez un `rulesFile` personnalisé pour le génie civil ou municipal.
- **Calcul en heure locale brute** : Compare les chaînes de date sans conversion de fuseau horaire.

## Compatibilité

| Élément | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestionnaire de paquets | `pnpm@11.28.5` |
| Exécution | ESM pur multiplateforme sans dépendance native ; modes `native` et `ptc` pris en charge |

## Extensions et usage avancé

- **Adaptation aux normes locales** : Copiez `rules/site-log-check.yaml`, adaptez `keyWorks` (`SL-012`) ou `minCoverageRatio` / `ignoreWeekends` (`SL-002`), puis passez le fichier via `rulesFile`.
- **Audit par lots** : Utilisez le mode `ptc` sur plusieurs projets pour ne payer le coût du schéma qu'une fois.

## FAQ

**Pourquoi `SL-002` ne signale-t-il parfois rien malgré des jours manquants ?**
Lorsque la couverture quotidienne atteint ou dépasse `minCoverageRatio` (`0.9` par défaut), `SL-002` passe dans `skipped` tout en listant les jours manquants.

**Écrire « Aucun problème constaté » déclenche-t-il `SL-006` ?**
Non. `SL-006` signale uniquement les champs vides.

**Quelle différence avec `dsh-archive-check` et `dsh-hazplan-check` ?**
Ce plugin audite les journaux quotidiens et le suivi en présence ; `dsh-archive-check` vérifie les archives de chantier et `dsh-hazplan-check` les plans de travaux à risque.

## Écosystème et interopérabilité

`dsh-site-log-check` injecte uniquement `tools` et enregistre un seul outil (`site_log_check`). Voir le catalogue complet PerryLink dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Distribué sous licence [Apache License 2.0](LICENSE).
