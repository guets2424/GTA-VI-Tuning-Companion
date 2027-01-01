# Audit v0.9.0-alpha — guide ohmegamega

Point de départ : commit b0a4a7e37cd4a6f3e0bad876fe747bd463d4c95e. Consultation : 1er janvier 2027. Source : [GTA VI Mod Shop Guide](https://docs.google.com/document/d/e/2PACX-1vSIP7JiGa7PwxJDDvchYQ4zatIcM-Q2z6uP0IXVDn9Vb73L6fmEUOkcz0VCqlL_KvSpenp5w9-fkVzt/pub), ohmegamega, daté du 10/12/2026, 193 lignes de texte accessibles. Ce guide collaboratif est encore en cours de rédaction.

## Droits et stratégie
Aucune licence permettant explicitement la redistribution du Google Doc intégral ou de sa compilation de tableaux n'a été retrouvée dans le document public. Un lien de suggestion ne constitue pas une licence. Pas de copie des tableaux, du texte, des visuels, du glossaire ni de la sélection complète. Le guide est conservé comme piste consultable et comparé aux sources indépendantes. Les données factuelles limitées incorporées dans `tuning_context.json` sont issues des mesures de Leonida Racing ou de recoupements ponctuels de faits, pas de l'extraction intégrale du Google Doc. Les [conditions Leonida Racing](https://leonidaracing.com/terms/) §11 autorisent ses données véhicule/statistiques sous CC BY 4.0 ; pas ses images ou textes généraux. Les libellés de produits sont les noms en jeu, pas les descriptions de l'auteur. Aucune nouvelle image.

Sources :
- [Leonida Racing : étude 002](https://leonidaracing.com/labs/tuning-study/), PS5 Pro histoire 8–10/12/2026, versions 01.003.000 et 01.003.001, version individuelle inconnue.
- [Leonida Racing : ateliers](https://leonidaracing.com/guide/mod-shops/), 30/12/2026, tests PS5 ; utiliser les faits ciblés, pas répliquer le guide.
- [Leonida Racing : essai 004](https://leonidaracing.com/labs/deep-pockets-coquette/), PS5 Pro histoire, 19/12/2026, Euroform ; variante cachée non Standout.
- [Rockstar : extensions](https://www.rockstargames.com/VI/add-ons), [boutique FR](https://store.rockstargames.com/fr/game/buy-gta-vi), [assistance éditions](https://support.rockstargames.com/articles/4QfG4FmZCf5W1gS8jy4UVT/grand-theft-auto-vi-platform-editions-and-versions). Faits d'accès seulement.
- Sources antérieures : Leonidakit, références de marché et profils, Open GTA 6 Map, GTA6Gang et GTAVIMap. Voir DATA_LICENSES et données originales.

## Audit de toutes les sections (pas de réédition du guide)
| Section | Confrontation / décision |
|---|---|
| Principes, services, nombre de niveaux | Trois ateliers exclusivement moto corroborés par Leonida Racing. Les niveaux véhicule/atelier ne sont pas universels ; compte exact et réductions Coastal, exceptions Vivanite/Emperor et niveaux d'admission non confirmés par observations contextualisées : ne pas appliquer. |
| Spécialités et options de carrosserie | Les 14 noms sont déjà présents. Les 17 pistes sélectionnées couvrent 14 ateliers, sans prouver une compatibilité exacte. Source indépendante donne Whisler Track Racing Setup, libellé divergent du guide ; on garde le libellé de la source indépendante, sans équivalence automatique. Le guide Capri et Stockyard diffère sur les variantes de hauteur drag ; aucun niveau ni exclusivité inféré. |
| Accès éditions | Rockstar confirme Rideout et One-Eyed Willie. Vice Vinyl est qualifié Ultimate par ohmegamega mais non signalé ainsi par Leonida Racing ni dans l'offre officielle. Absence de mention ne prouve pas Standard ; état contradictoire, visible avec alerte et non sélectionnable en Standard. Les 11 autres restrictions sont inconnues, pas garanties. |
| Répertoire esthétique et finitions/matériaux | Pas de reprise du tableau exhaustif sans autorisation. La matrice exploite les 220 références marché déjà autorisées. Les finitions, matériaux, peintures, sièges et habillages non précisément relevés restent à confirmer. Les catégories esthétiques sont distinctes, pas de gain fictif. |
| Types spécialistes | Pas de reprise des définitions ; les identifiants et spécialistes existants sont conservés sans convertir une spécialité en offre. |
| Roues / pneus / jantes | Le montage de pneus automatique par certains kits est corroboré sur deux modèles ; 12 mesures absolues de l'aptitude hors route sont ajoutées, sans les convertir en deltas. Le guide avance l'effet dépendant du kit ; faute de mesure pairée pour chaque pneu/kit, pas de signe ou delta inventé. Jantes : affirmation qualitative du guide non promue en zéro mesuré. Les labels de pneus et kits divergent dans certains menus ; aucun alias automatique. |
| Exemples selon usage | Le mode guidé classe uniquement les gains partiels sur mêmes stats et configuration, et n'assemble pas les observations communautaires. Il n'y a pas de combinaison universelle. |
| Particularités naturelles / modifications introuvables | Risque de perte de pièces rares corroboré par l'essai Deep Pockets ; mesure attachée à la variante cachée sans modifier le modèle standard. Pas de table complète, pas d'identité inventée, blindage particulier non confirmé. Aucune garantie qu'un élément rare se réinstalle. |
| Glossaire, version, tâches restantes | Pas de copie. Guide en cours de rédaction ; vérifier les menus et changements de version par captures. |

## Nouvelle logique
- Matrice : 304 lignes existantes (220 Leonidakit + 84 Leonida Racing), 86 marques d'exclusivité communautaires provenant de Leonidakit, 70 avec atelier identifié ; 148 références marché avec atelier, trois observations Drift Setup avec atelier. Ne pas dédupliquer des relevés de contexte différent. Les absences sont des constats d'essais, pas des exclusions globales.
- 17 pistes d'atelier (produits ou types), véhicule/prix/version inconnus ; 12 mesures absolues sur 4 modèles ; 2 montages automatiques observés ; une variante cachée avec 4 indices routiers comparatifs. 3 entrées Drift Setup reclassées en suspension (kit de roues) sans changement des prix ou statistiques.
- Filtre édition persistant séparé des sauvegardes. Les ateliers Ultimate confirmés sont masqués en Standard ; accès controversé bloqué pour la sélection Standard, mais source encore consultable. Les trois ateliers moto excluent les classes voitures identifiées, rien n'est présumé pour autres classes.
- L'ordre des contextes est strict, pas seulement la présence des pièces. Les kits complets de Standout et les boosts sont exclus de la recherche automatique par prudence. Les anciens builds restent enregistrables/importables : un ordre non prouvé rend les gains inconnus, sans effacer le build.
- Aucun rapprochement forcé de prix et effet en provenance de deux lignes. Rendement calculé seulement lorsque prix et gain sont sur le même relevé ; ici les gains de l'étude et prix sont séparés. Aucune nouvelle offre vérifiée complète. Pas de nouveau véhicule, pas de fusion ni modification de prix du catalogue.
- Tous les nouveaux nombres sont distincts du catalogue principal (594 modèles/variantes) ; aucun lot de plus de 60 véhicules. Tous les identifiants et les anciennes clés de stockage conservés.

## Limites / demandes de captures
Pour chaque atelier : véhicule exact, édition, version, menu, sélection du kit, état de pneus/jante avant et après, prix et cinq stats. Les captures d'un vélo ou moto ne valident pas une voiture. Priorité : Vice Vinyl sur Standard, Coastal sur un même modèle que dans un autre atelier, garde des pièces Standout en prévisualisation (ne pas acheter si irréversible). Demander à l'auteur une autorisation explicite si une réutilisation exhaustive de ses données organisées est souhaitée.

## Tests et livraison
Compilation React/TS/Vite et linter réussis, Vitest 44/44 et Python 14/14. Smoke Chromium 158 : édition Standard persistante, Vice Vinyl conservé comme litigieux, filtrage de matrice, relevé Sultan, comparateur, garage, import/export et hors ligne. Contrôles 320/393/1280 px. Aucun changement de main ni déploiement. Les options de préservation de pièces rares sont prudentes : valeur initiale active pour Standout et Coquette D10, désactivable pour le D10 de base, maintenue pour les Standout en mode guidé.
