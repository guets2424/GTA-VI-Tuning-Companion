# Lots — suivi

| Lot | État | Modèles | Standout | Conflits | Images absentes |
|---|---|---:|---:|---:|---:|
| 001 | 60 examinés, 44 conformes, 16 en attente ; à valider | 25 | 19 | 0 | 44 |

Aucune entrée de production n'a été importée. Lot 001 préparé à partir de Leonida Bay.

## Audit des sources — 30 décembre 2026

- Socle : GTA Base FR (https://www.gtabase.com/fr/gta-6/vehicules/). Page consultée dans le navigateur, filtres de classe, constructeur, Standout et spécialiste visibles. 599 entrées annoncées, dont 281 Standout réparties en 25 ensembles. Le site affiche une interdiction de copie/extraction/republication de sa base : demander un export ou une autorisation de réutilisation explicite. Aucune entrée extraite.
- Croisement : MeowDB (https://meowdb.com/gta6/vehicles) accessible ; réutilisation massive soumise à autorisation (https://meowdb.com/reuse#ask). OP.GG FR (https://op.gg/fr/gta6/vehicles) accessible ; son aide (https://help.op.gg/hc/en-us/articles/31091405109401-Can-I-use-OP-GG-data) et ses conditions (https://op.gg/lol/policies/agreement) présentent des indications divergentes sur la collecte/republication ; clarifier avant import public.
- Compléments : Game8 (https://game8.co/games/GTA-6/archives/637023) non accessible par la recherche ; Reddit et exports communautaires à contrôler au cas par cas.
- Les trois phases sont des passes d'enrichissement. Les lots techniques restent limités à 60 identifiants distincts ; les observations de croisement compléteront les mêmes fiches avant validation, sans créer de doublons.
- Lot 001 en attente d'un export autorisé ou de relevés originaux. JSON de production inchangé. Aucun déploiement.

## Leonida Bay — 30 décembre 2026

- Source ouverte : Leonida Bay, https://leonidabay.com/datos/vehiculos.csv et https://leonidabay.com/datos/vehiculos.json ; licence CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Export du 8 décembre 2026 ; 656 fiches annoncées. Attribution et transformations : extraction d'un sous-ensemble de 60 lignes, normalisation des champs et rapprochement avec les fiches du même site. Pas de reproduction des images.
- 44 fiches prêtes au contrôle humain (25 modèles, 19 variantes) ; 16 en attente du booléen is_standout. « One-off version » est utilisé comme indice de Standout, à recouper avec la nomenclature en jeu ; les 19 parents sont à confirmer lors des lots suivants. Aucun champ manquant estimé. Les 44 fusions sont des observations de la même source, pas 44 véhicules doublons. Les sources ne constituent pas une vérification indépendante.
- Catalogue de production inchangé ; aucun déploiement.


## NotHGM — croisement technique du lot 001 (30 décembre 2026)

- Source : https://github.com/NotHGM/gta6-hash-database ; licence MIT pour les travaux propres à NotHGM, licences distinctes ou absentes pour certains apports tiers. Ne pas importer l'index communautaire en bloc. Le rapport contient l'attribution et la notice MIT.
- Tables consultées : data/game/vehicles.tsv (324 modèles), data/save/vehicle_compendium.tsv (231 entrées). 324/324 hashes JOAAT recalculés identiques.
- 60 fiches Leonida Bay comparées : 27 noms correspondants uniques, 1 ambigu (Ambulance), 32 sans correspondance exacte ; 22 des correspondances sont dans le compendium (19 de grade confirmé).
- Six des 16 fiches en attente obtiennent une correspondance unique : Stanier, Dominator Buggy, Cheetah, Airport Bus, AML 205 et AML C2. Cheetah est un candidat solide au modèle de base ; la Stanier est listée mais le compendium la marque « held back » (pack). Rien ne prouve automatiquement le statut Standout des quatre autres.
- Divergences de constructeur à contrôler : 300-H, APC, Avarus. Aucun remplacement automatique ; aucune nouvelle stat de performance, aucun prix ou atelier provenant des tables examinées.
- Rapport : [lot_001_nothgm_crosscheck.json](lot_001_nothgm_crosscheck.json). Les 44 fiches précédemment préparées et les 16 en attente restent inchangées en attendant la revue. Aucun déploiement.

## Open GTA 6 Map — ateliers (30 décembre 2026)

- 14 ateliers extraits de fbritoferreira/gta6 (CC BY 4.0, données originales), tous avec spécialité et position dans le jeu. Deux localités manquantes ; deux restrictions Ultimate annoncées. Fiches communautaires à valider.
- [Rapport ateliers et offres](shop_lot_001_report.md) et [lot ateliers](../batches/shop_lot_001.json). Les 14 ateliers et 17 pièces de démonstration de la PWA restent inchangés avant migration et validation. Pas de tarifs ni d'effets inventés. Aucun déploiement.

## v0.3.0 — revue des 11 lots

{
  "source": 656,
  "ready": 570,
  "pending": 86,
  "base": 288,
  "standout": 282,
  "parents": 107,
  "conflicts": 42,
  "stats": 45,
  "allStats": 9,
  "shop": 26,
  "registration": 225,
  "resale": 204
}

Les lots historiques restent conservés. Les rapports v0.3.0 détaillent les valeurs absentes, conflits et preuves. Le statut Standout de 86 lignes reste non établi ou contradictoire. Les 14 ateliers sont communautaires, les 18 références de pièces sont techniques uniquement, sans offre ni effet commercial confirmé. Les pièces démo ne sont plus utilisées. Aucune publication.
