# v0.6.0-alpha — enrichissement des fiches (01/01/2027)

Source : [Leonidakit](https://www.leonidakit.com/en/vehicules.html), [permission avec attribution](https://www.leonidakit.com/presse.html). Les 281 pages ont été analysées sans échec, par lots de 60 maximum.

| Lot | Fiches | Exactes | Provisoires | Sans lien | Lignes estimées | Options nommées |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 60 | 35 | 6 | 19 | 1093 | 447 |
| 2 | 60 | 41 | 3 | 16 | 1396 | 560 |
| 3 | 60 | 35 | 4 | 21 | 650 | 209 |
| 4 | 60 | 43 | 0 | 17 | 969 | 288 |
| 5 | 41 | 17 | 3 | 21 | 945 | 445 |

## Résultats
- 124 véhicules enrichis ; 491 champs de stats d'origine, 54 liens de spécialistes et 10 valeurs de revente ajoutés avant neutralisation des contradictions.
- Catalogue de 570 IDs inchangés (288 base/282 Standout), 137 avec au moins une stat, 123 avec 5 ; 224 prix d'enregistrement, 129 reventes, 80 spécialistes. 570 images absentes. Aucune source image exploitable importée.
- 92 champs contradictoires neutralisés, détail : acceleration: 2, handling: 1, offroad: 1, register_price: 1, sell_value: 85, speed: 2. Les valeurs précédentes et nouvelles sont préservées dans conflicts.json ; aucune hypothèse de bonus appliquée.
- Les doublons exacts de lignes d'une fiche sont dédupliqués ; les ambiguïtés de véhicules ne sont pas fusionnées. 94 fiches non liées et 16 provisoires restent à examiner. Aucun changement de modèle parent des Standout.
- 5 053 lignes estimées, 1 184 emplacements et 1 949 options nommées, pas des pièces uniques ni des offres confirmées. Version du jeu et images : null pour toutes les fiches ; prix absents null, fourchettes et approximations distinctes.
- Aucun gain estimé n'est utilisé pour les statistiques de départ ni cumulé par l'optimiseur. Le guide affiche des pistes comparables selon la couverture de l'objectif, sans prétendre qu'elles sont compatibles.

## Traçabilité
Fichiers lot_001.json à lot_005.json : rapprochements non résolus, volumes et détails par lot. enrichments.json : champs ajoutés et provenance. summary.json : bilan machine. Les données individuelles consultables par la PWA sont dans public/data/profiles. Aucun HTML brut, aucune image ou texte éditorial redistribué. 

## Champs absents par lot (fiches source, avant fusion)

| Lot | Fiches | Statistiques nulles (sur 5 × fiches) | Prix inscription absent | Revente absente | Spécialiste absent | Image absente |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 60 | 90 | 25 | 24 | 33 | 60 |
| 2 | 60 | 62 | 15 | 15 | 25 | 60 |
| 3 | 60 | 90 | 38 | 35 | 42 | 60 |
| 4 | 60 | 90 | 26 | 26 | 33 | 60 |
| 5 | 41 | 35 | 12 | 10 | 17 | 41 |

## Tests exécutés
- npm run lint : réussi.
- npm test : 31/31 (6 fichiers).
- unittest Python : 10/10.
- npm run build : réussi ; Workbox, 48 ressources / 1 737,21 KiB précachées.
- Smoke Chromium : navigation 393 px, profil Sultan, estimations séparées, relevés manuels, garage, import/export, hors-ligne et lecture d’un lot JSON sans réseau, contrôles 320/1280 px ; aucune erreur JS non capturée. Pas de test sur iPhone physique.
