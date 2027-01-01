# Sources et fiabilité — v0.2.0

Aucune donnée officielle du jeu n'a été importée. Les 5 véhicules, 14 ateliers et 17 pièces proviennent exclusivement du jeu de données de démonstration présenté à l'étape 1. Les noms de véhicules et de régions ne prouvent pas leur présence ou leurs attributs dans GTA VI. Les lieux, spécialités, coûts, statistiques, compatibilités et effets sont des exemples non vérifiés. Toutes les entrées concernées ont `provenance.status: "demo"`, une version de jeu inconnue, et aucune source.

Les cinq presets sont des choix de conception internes, non des réglages officiels. Avant de distribuer une version utilisable pour le jeu, renseigner des sources pour chaque enregistrement, vérifier les ateliers, les prix et les compatibilités, puis mettre à jour le statut et la version des données. Les réglages initiaux désactivent l'utilisation d'estimations et de données de démonstration pour le futur moteur. 

## Catalogue de production — étape 3B
Sources annoncées à recouper : GTA Base FR, MeowDB, OP.GG FR, Game8 et exports communautaires. Aucun véhicule de production n'a encore été importé. Toute réutilisation doit être autorisée ; les anciens exemples ne sont pas des preuves. Voir data-pipeline/README.md pour les règles d'attribution.

## v0.8.0-alpha
- Leonida Racing, catalogue et fiches individuelles : https://leonidaracing.com/cars/ ; mesures stock et entièrement préparé explicitement en jeu, date/version par fiche inconnues. Relations Standout issues de la correspondance explicite du catalogue. Licence : https://leonidaracing.com/terms/ (CC BY 4.0).
- Leonida Racing, étude : https://leonidaracing.com/labs/tuning-study/ ; PS5 Pro, mode histoire, 8–10 décembre 2026 ; versions 01.003.000 / 01.003.001, version par ligne inconnue. Prix et effets séparés, contextes distincts, atelier inconnu sauf Drift Setup. Ne pas extrapoler aux autres modèles.

## v0.9.0-alpha
- [Audit du Google Doc ohmegamega](../data-pipeline/reports/v0.9.0-alpha/AUDIT_GUIDE.md) : source de consultation, droits de redistribution non démontrés.
- Leonida Racing : étude 002, guide des ateliers, essai 004 ; sources par type dans src/data/tuning_context.json ; CC BY 4.0 pour les données couvertes, pas de texte ni image du guide.
- Rockstar Add-ons : confirmation des deux ateliers Ultimate ; Vice Vinyl non résolu.
