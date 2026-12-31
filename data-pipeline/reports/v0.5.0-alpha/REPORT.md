# Lot 001 – tuning commercial communautaire (31/12/2026)

Source : https://www.leonidakit.com/en/perso-vehicules/ ; permission de réutilisation des chiffres avec lien : https://www.leonidakit.com/presse.html. Les éléments factuels du tableau des six sections sont extraits par `data-pipeline/scripts/import_leonidakit.py`. Pas d'extraction des médias ni de copie de prose. Source décrivant des menus observés en jeu, pas des prix hypothétiques du calculateur.

## Qualité et rapprochements
- 33 véhicules nommés (un lot <60). 220 lignes distinctes sur 220, zéro doublon exact fusionné. Les prix contradictoires ou les remises d'une même pièce sont conservés comme observations distinctes ; jamais moyennés.
- 214 prix observés, 6 prix inconnus ; 92 lignes avec au moins un delta (128 sans) ; 191 liens vers 29 modèles de base, 29 liens véhicule manquants ; 148 liens atelier, 72 non attribués. 100 références sélectionnables.
- Quatre noms en attente : Bravado Gauntlet Hellfire (deux candidats de base dans le catalogue), Bravado ’95 Bison 900 (candidat police seulement), Canis ’82 Crawler (variante seulement), Declasse ’72 Tulip (nom différent). Aucune fusion automatique.
- Normalisation marque/modèle et année unique conservée dans `vehicle_match`. Correspondances avec année absente du nom catalogue provisoires, pas de propagation aux variantes Standout. Sultan recoupé par identité GTABase. One-Eyed Willie’s rapproché par alias exact identifiable.
- 220 versions du jeu, contextes de montage, dates de mesure et images inconnus, donc null. Prix barré enregistré comme prix de base du relevé seulement ; absence de prix barré ne prouve pas l'absence de réduction. Exclusivité non précisée = null.
- Les catégories génériques servent à l'affichage, ne prouvent pas de compatibilité interpièces. Restauration ou catégories non claires non sélectionnables. Les observations partiellement renseignées restent visibles dans les références.
- Catalogue de production vérifié `parts.json`, `offers.json`, `performance_effects.json` inchangé ; nouvelles observations distinctes dans `market_references.json`. Un seul devis communautaire sélectionnable à la fois, sans version ni gains calculés, et jamais utilisé dans l'optimisation guidée. 
- Les 84 plages tarifaires des slots partagés et autres tables de peintures/plaque n'ont pas été importées comme offres de véhicule faute de contexte individuel ; elles restent à consulter sur la source.

## Autres pistes
- LeonidaPedia : 14 401 entrées de modification annoncées, export de catalogues et données ; documentation d'usage du code, mais pas de droit clair de redistribuer les extractions du jeu. Demander permission avant ingestion.
- Kerosene : 39 172 références techniques, pas de preuve de vente ou de compatibilité commerciale ; droits non établis.
- vice-city.app : API officielle du service utilisable pour petites apps non commerciales avec attribution, 100 appels/jour et 10 résultats sans attributs. Les informations détaillées nécessitent l'offre Developer (4,99 €/mois ou 39 €/an), et la republication brute d'exports est interdite. Aucun compte, abonnement ni appel authentifié.
- Images du jeu : droits non établis, aucune copie.

Le lot est disponible dans `src/data/market_references.json` avec source par ligne. `lot_001.json` contient le résumé machine.

## Contrôles finaux
28 Vitest, 10 Python, ESLint, compilation et smoke test Chromium (y compris devis communautaire, Garage, import/export et hors-ligne) réussis. Plus gros chunk 301,61 kB, précache 42 ressources (1046,12 KiB). Pas de test Safari/iPhone physique.
