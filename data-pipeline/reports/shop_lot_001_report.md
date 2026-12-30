# Ateliers et pièces — audit 30 décembre 2026

## État du projet
Production actuelle : 14 ateliers et 17 pièces de démonstration (dataVersion 0.1.0-demo). Ne pas les traiter comme des données du jeu. Le catalogue des véhicules reste à valider. Aucun déploiement.

## Source des ateliers
Open GTA 6 Map (fbritoferreira et contributeurs), [LICENSE](https://github.com/fbritoferreira/gta6/blob/main/LICENSE), CC BY 4.0 pour ses propres données ; images, carte artistique du jeu et marques tierces exclues. [locations.json](https://github.com/fbritoferreira/gta6/blob/main/public/data/locations.json), blob 42e014f0a19b087cfc9b473ad209a4f3fdff338b. 14 ateliers extraits dans shop_lot_001.json (données de travail). 14 positions dans le repère du jeu, 14 spécialités, 2 localités non renseignées et 2 restrictions Ultimate indiquées ; 12 éditions non renseignées. Les 14 fiches sont communautaires, à vérifier. Aucun screenshot copié. Pas de coordonnées GPS réelles. Aucun catalogue de produits ou de tarifs dans ces entrées.

## Sources complémentaires — vérification avant import
- [Dev Five](https://dev-five.com/gta-6/car-parts/) annonce 12 479 entrées par véhicule (pièces, peintures, roues, livrées) et prix. Licence de redistribution des données non établie.
- [LeonidaKit](https://www.leonidakit.com/perso-vehicules/) : prix relevés par véhicule et atelier, parfois effets et exclusivités. Licence de redistribution non établie.
- [ModLeonida](https://modleonida.com/fr/shops/) : spécialités, catalogues génériques et exclusifs, menus et tarifs. Licence de redistribution non établie.
- [LeonidaPedia](https://www.leonidapedia.wiki/downloads/use-the-data) : export des données véhicules et table shop_items ; prix de base et modificateurs. Autorisation de redistribution à clarifier, pas d'import de fichiers du jeu.
- [shyncf-source/gta6-runtime-hashes](https://github.com/shyncf-source/gta6-runtime-hashes) : 14 401 entrées vehicle_mods, 9 953 liens véhicule/pièce ; partage annoncé pour recherche modding seulement, prix non comparés aux écrans en jeu. Pas d'import massif sans clarification.
- [Kerosene](https://kerosene.gg/research/database/vehicle-parts/) : exports des pièces et compatibilités de presets ; licence de la table à clarifier, ne pas assimiler preset à disponibilité commerciale.
- [NotHGM](https://github.com/NotHGM/gta6-hash-database) : noms et hashes techniques, licence MIT pour travaux propres, licences tierces séparées, pas de tarif de vente confirmé.
- [Timesaver](https://timesaver.gg/tools/gta-6/cars) : export des véhicules avec statistiques et sources par champ déclaré CC BY 4.0, à examiner pour prochains lots ([JSON](https://timesaver.gg/tools/gta-6/cars/data.json)).

## Modèle de données proposé (avant migration TypeScript)
Séparer quatre concepts :
1. shops : identité, localisation, spécialité, édition, sources, confidence, needs_review.
2. parts : identifiant technique stable, nom, catégorie, niveau, références de compatibilité et pièces incompatibles ; données inconnues null.
3. offers : part_id, shop_id, vehicle_id (ou règle de classe explicite), base_price, observed_price, discount_percent, currency (dollars du jeu), game_version, date_observed, unlock_condition, exclusive, sources, confidence, needs_review. Ne jamais convertir le prix universel d'un véhicule de test en prix pour toute la classe.
4. performance_effects : part_id, vehicle_id, contexte (configuration stock ou autres pièces installées), cinq deltas nullables, sources, version et date. Absence de mesure n'est pas zéro.

La disponibilité d'une pièce dans des fichiers techniques ne garantit pas sa disponibilité en magasin. Les kits exigent des règles de dépendance et d'exclusion. Les produits et les effets non documentés restent null. Ne pas imposer des pièces de blindage non confirmées dans le mode guidé.

## Prochaine action
Compléter les 14 fiches, puis établir les offres documentées sur un premier lot de véhicules (60 maximum), en préservant les observations par véhicule/atelier/version. Aucun fichier src/data de production n'est modifié par ce rapport.
