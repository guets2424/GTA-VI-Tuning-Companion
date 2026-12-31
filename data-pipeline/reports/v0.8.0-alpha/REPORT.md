# Rapport v0.8.0-alpha — 2027-01-01

Data by Leonida Racing · https://leonidaracing.com/terms/ · CC BY 4.0. Données de fiches et essais, aucune image.

## Synthèse

- total: 594
- base: 312
- standout: 282
- parents: 202
- base_mapped: 146
- base_total: 151
- variant_status: {'unmatched': 5, 'confirmed': 59, 'linked': 98, 'parent_unmatched': 10, 'conflict': 3}
- fields: {'confirmed': 810, 'unknown_or_blocked': 314, 'filled': 41, 'conflict': 3}
- conflicts: 6
- stats_any: 199
- stats_all: 190
- specialists: 142
- register: 243
- sell: 114
- measure_stock: 146
- measure_tuned: 11
- study_rows: 84
- kit_comparisons: 4
- with_technical: 0
- with_market: 4

## Lots (60 maximum)

| Lot | Total source | Rapprochés | Prix enreg. absents | Revente absente | Spécialiste absent | Stats incomplètes | Images absentes |
|---|---:|---:|---:|---:|---:|---:|---:|
| base_lot_001 | 60 | 60 | 1 | 45 | 2 | 1 | 60 |
| base_lot_002 | 60 | 56 | 0 | 44 | 6 | 1 | 56 |
| base_lot_003 | 31 | 30 | 3 | 21 | 9 | 1 | 30 |
| standout_lot_001 | 60 | 58 | 35 | 39 | 58 | 58 | 58 |
| standout_lot_002 | 60 | 60 | 42 | 44 | 60 | 60 | 60 |
| standout_lot_003 | 55 | 52 | 35 | 36 | 52 | 52 | 52 |

Les colonnes manquantes comptent uniquement les fiches rapprochées du catalogue final, non les lignes source non rapprochées. Aucune fusion destructive d’identifiants. 1 modèle ajouté (Woodland 1985, noms identiques dans deux sources), Deviant confirmé. Les 3 relations de parenté contradictoires sont nulles ; 3 statistiques contradictoires sur Gauntlet sont également nulles. Les anciens conflits restent bloqués.

## Observations tuning
84 lignes distinctes par contexte (prix seuls, mesures seules, disponibilité), 8 modèles, 4 comparaisons de kit. Certains libellés de catégorie sont des choix de classement du Companion ; les labels anglais émanent de la source. Aucun rapprochement exact de nom avec les liens techniques existants, 4 avec les références marché, sans inférence de compatibilité. Prix et effets ne sont pas cumulés. Aucun coût de pièce ou atelier inconnu n’est imputé. Pas de preuve de version individuelle. Seuls les tests Drift Setup donnent un atelier nommé (Vice Auto Customs), deux absences observées ne sont pas des exclusions universelles.

## Exclusions
Pas de photos ou logos, ni données personnelles / chronos de joueur. Aucune extrapolation parent → variante. Les cinq modèles source non rapprochés sont listés dans les lots de base. Les mesures de source ne résolvent pas automatiquement les contradictions du catalogue. Le classement META ne correspond pas à un classement officiel ni à des chronos.

## Vérifications
- TypeScript + Vite : compilation réussie ; 49 entrées précachées (environ 2,1 MiB).
- ESLint : réussi ; Vitest 38/38 ; pipeline Python 14/14.
- Chromium mobile simulé 393 px : comparateur, choix de source, données d'essai, catalogue, garage, recherche et persistance ; rechargement hors réseau après installation du service worker ; contrôle 320 et 1280 px sans débordement horizontal ni erreur JS.
- Safari/iPhone physique non testé. Aucun déploiement.
