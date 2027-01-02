# GTA VI Tuning Companion — suivi v0.2.0
**Date :** 30 décembre 2026  
**État :** étape 2/5 terminée, étape 3 non commencée. Application non publiée.

## Livré
- React + Vite + TypeScript strict, Tailwind CSS v4, Lucide React, vite-plugin-pwa ; versions verrouillées dans package-lock.json.
- Interface sombre/OLED, bascule de thème persistante, navigation mobile-first fixe à quatre onglets, gestion des zones de sécurité iOS, composants UI de base.
- Manifest PWA, service worker Workbox avec précache de 13 ressources, quatre icônes originales, statut hors ligne.
- React Context, hooks de stockage et de connectivité, protection des sauvegardes illisibles/incompatibles, erreurs de stockage signalées.
- 4 JSON de démonstration : 5 véhicules, 14 ateliers, 17 pièces, 5 presets. Les données restent non vérifiées et clairement marquées.
- Sources, tests, documentation et dossier dist compilé.

## Vérifications réellement effectuées
| Contrôle | Résultat |
|---|---|
| TypeScript strict + Vite build | Réussi |
| ESLint | Réussi |
| Vitest : cohérence JSON et stockage | 12/12 réussis |
| Chromium : quatre onglets, 393 px, absence de débordement | Réussi |
| Chromium : changement de thème, rechargement, persistance | Réussi |
| Chromium : service worker actif, rechargement et navigation sans réseau | Réussi |
| Chromium : largeurs 320 et 1280 px, aucune exception JS non interceptée | Réussi |
| iPhone physique / Safari iOS | Non testé |

Compilation : JS principal ~244 kB (~76 kB gzip), CSS ~11,3 kB (~3,5 kB gzip), précache ~258 KiB. Node 24.24.0 ; navigateur Chromium headless indépendant utilisé après constat que le binaire système était absent. npm a signalé un avertissement de configuration proxy et une dépendance transitive glob dépréciée ; aucun audit de sécurité complet n'a été réalisé.

## Limites et décisions
- Navigation fonctionnelle mais quatre écrans d'attente. Aucun catalogue, moteur de statistiques, configurateur ni garage métier.
- Sauvegarde des préférences validée ; la structure du garage vide est protégée. La validation/migration des builds non vides et les fonctions d'import/export restent à réaliser lors de l'étape 5.
- Le mode hors ligne requiert un premier chargement et l'activation du service worker. Test réel dans Chromium, pas une garantie de fonctionnement sur toutes les versions de Safari.
- Thème ambré, icônes originales et bascule sombre/OLED retenus. Les données et pondérations de démonstration ne sont pas des données officielles.

## Prochaine étape (sur validation)
Étape 3 : catalogue des véhicules, recherche et filtres, configurateur libre, compatibilité, statistiques, prix et tests métier. Ne démarrer aucune de ces fonctionnalités avant validation.

## 30 décembre 2026 — Préparation 3A/3B
- Socle v0.2.0 importé sur GitHub, branche main ; pipeline isolé dans data/vehicles-catalog.
- Nouveau contrat Vehicle au schéma demandé ; JSON production vide ; ancienne fixture de démonstration archivée.
- Pipeline hors ligne CSV/JSON, fusion prudente, rapports et intégration après approbation ; maximum 60 véhicules distincts par lot.
- En attente du lot 001 (observation ou export autorisé). Aucun catalogue interactif, aucune publication.
- Contrôles de cette branche : 10 tests Python réussis, 11 tests Vitest réussis, compilation TypeScript/Vite et ESLint réussis. Catalogue de production validé à 0 entrée. Les tests de fusion utilisent uniquement des exemples synthétiques temporaires.

## 30 décembre 2026 — v0.3.0-preview (étape 3)
- 656 entrées Leonida Bay examinées en 11 lots (10 × 60 + 56), 570 fiches au schéma strict, 86 mises en attente.
- 288 modèles de base, 282 variantes présumées, 107 liens parent résolus ; 42 champs contradictoires neutralisés ou signalés. Aucun slug dupliqué. 225 prix d'enregistrement et 204 valeurs de revente ; 45 véhicules avec au moins une stat, 9 avec les cinq ; 26 spécialistes liés et 570 images absentes. Aucune fiche déclarée vérifiée.
- Catalogue et filtres interactifs, sélection d'un véhicule pour l'atelier persistante localement, 14 ateliers et filtres, références techniques de 18 pièces. Pièces démo retirées. Les offres et effets de tuning sont vides faute de preuves réutilisables ; l'interface refuse un calcul ou un build non documenté. Le mode guidé et la gestion métier du Garage restent à développer.
- 11 JSON de lots et rapports dans data-pipeline/{batches,reports}/v0.3.0. Les rapports préservent les candidats et les données manquantes ; les données réutilisées sont attribuées dans DATA_LICENSES.md. Les données Atlas dérivées sont sous CC BY-SA 4.0.
- Tests : 10 Python et 10 Vitest, ESLint et compilation Vite/TypeScript réussis ; service worker généré (564,45 KiB). Un avertissement de taille du bundle Vite est présent. Aucun déploiement, aucune fusion sur main.

- Chromium headless : navigation mobile, recherche Cheetah, sélection atelier, refus de simulation guidée sans offres, recherche Euroform, persistance du thème, service worker et rechargement hors ligne, tailles 320/393/1280 px : réussis. Safari/iPhone physique non testé.

## 31 décembre 2026 — v0.4.0-alpha (3.2 + 4)
- Index technique propre à NotHGM : +5 024 identifiants de pièces, +1 395 emplacements ; 18 références distinctes de la version précédente conservées. Aucune offre commerciale déduite. Importateur reproductible et licences.
- 13 comtés, 12 coordonnées natives d'ateliers ajoutés avec provenance et unités séparées. 570 véhicules inchangés ; rapports de lots précédents conservés. Prix, effets et images de tuning : aucun nouveau jeu de données redistribuable vérifié.
- Configurateur libre et guidé avec versions, mesures contextualisées, sélection unique par catégorie, budget, calcul des coûts, inconnu propagé, recherche bornée et regroupement par atelier. Brouillons/relevés personnels par véhicule stockés localement. Gestion de builds nommés non réalisée (étape 5).
- Pas de publication ni fusion sur main. Voir rapport étape 3.2 et changelog.
- Vérifications de l'alpha : 21/21 Vitest, 10/10 Python, ESLint, TypeScript/Vite réussis. Chromium headless : navigation mobile, recherche véhicule/atelier, refus guidé en l'absence de données, saisie et persistance d'un relevé, index technique, thème, service worker, rechargement et index hors ligne, brouillon hors ligne, tailles 320/393/1280 px, aucune exception non interceptée : réussis. Précache 31 ressources (909,19 KiB), JS 578,63 kB (104,20 kB gzip). Avertissement de taille du bundle Vite ; aucun test sur iPhone/Safari physique.

## 31 décembre 2026 — v0.5.0-alpha (étape 5 + sources)
- Permission de reprise des chiffres Leonidakit identifiée. Lot tuning de 220 relevés (33 véhicules nommés, 29 rapprochés, 214 prix et 92 lignes de gains partiels) avec source et statut communautaire. 100 références utilisables comme devis unique ; aucune présomption de combinaison ou de version. Les offres et effets vérifiés restent vides.
- Garage local : sauvegarde de builds nommés, duplication, renommage, comparaison, réouverture, suppression confirmée et feuille de route cochable. Import/export JSON et CSV de relevés personnels, validation stricte et refus d'écrasement. Anciennes clés de brouillons et réglages préservées, nouvelle clé de builds alpha.
- Routes et grands jeux de données séparés ; le plus gros chunk reste inférieur à 500 kB. Aucun déploiement ni fusion sur main.
- Tests finaux : 28/28 Vitest, 10/10 Python, ESLint, TypeScript/Vite, Chromium mobile 320/393 px et desktop 1280 px réussis. Devis communautaire sans simulation, sauvegarde/duplication/comparaison, feuille de route, export et réimport JSON, restauration du build, persistance du thème, PWA hors ligne et index technique réussis. Aucun incident JS. Plus gros chunk 301,61 kB (20,21 kB gzip), entrée JS 233,94 kB (75,07 kB gzip), précache 42 ressources (1046,12 KiB). Safari/iPhone physique non testé.

## Avancement v0.6.0-alpha — 01/01/2027
Branche de travail : data/vehicles-catalog. Pas de publication ni fusion dans main.
- Catalogue : 570 véhicules, 288 modèles de base et 282 Standout, 137 avec au moins une stat (123 avec cinq), 80 spécialistes, 224 prix d'enregistrement et 129 valeurs de revente non nulles.
- 281 fiches Leonidakit : 171 correspondances exactes, 16 provisoires (année à confirmer), 94 non rapprochées. Aucun véhicule supprimé, aucune variante associée par approximation.
- Les valeurs contradictoires deviennent null et les deux chiffres restent dans conflicts.json. Les 92 conflits comprennent des valeurs de revente incompatibles ; pas de présomption de remise ou bonus.
- Mode guidé : recommandations indicatives par groupe de statistiques réellement renseignées, niveau de preuve et coût ; les estimations ne sont pas cumulées et les rapprochements provisoires sont exclus de ce classement. L'optimiseur strict reste réservé aux chaînes de mesures contextualisées.
- Reste : corroborer les 94 fiches, notamment les identités Gauntlet, Bison 900, Crawler et Tulip non résolues dans l'import précédent ; obtenir prix/compatibilités/effets exacts par version et des images avec permission. Les offres et effets vérifiés restent vides.
- Rapport et fichiers de contrôle : [v0.6.0-alpha](../data-pipeline/reports/v0.6.0-alpha/REPORT.md).

## Avancement v0.7.0-alpha — 01/01/2027
Branche data/vehicles-catalog ; pas de publication, ni fusion dans main.
- Catalogue : 593 fiches (311 base, 282 Standout), dont 8 ID historiques signalés comme doublons potentiels. 195 avec au moins une stat, 185 avec 5 ; 126 spécialistes ; 243 prix d'enregistrement et 114 reventes non nuls. Les 36 contradictions nouvelles restent documentées, notamment les prix de revente.
- Sur 281 fiches, 254 liens non provisoires, 2 provisoires, 25 non rapprochées. Les 23 nouveaux modèles sont recoupés par noms exacts Leonidakit/GTA6Gang, confiance partial, images null. Aucun ancien ID ni lien parent Standout modifié.
- 26 des 29 références de pièces sans véhicule rapprochées, 3 sans modèle renseigné ; 115 relevés utilisables comme devis unitaires, jamais comme gains vérifiés. 54 références de menu, minima indicatifs seulement.
- Kerosene : 245 modèles techniques rapprochés, 1 939 noms déjà connus liés à un hash dans un préréglage d'un modèle (133 véhicules). Présence technique != disponibilité à l'achat ; version 1.0.2.1 de la source, données commerciales nulles.
- Comparaison de budgets 50/75/100 % pour chaînes mesurées documentées. Les estimations restent séparées, une option de filtrage budgétaire les rend plus lisibles.
- Reste : 25 fiches non rapprochées, 2 provisoires, 8 doublons à arbitrer ; obtenir des mesures par version, des prix/ateliers/conditions exacts, de véritables preuves de compatibilité et des images autorisées. Les offres et effets vérifiés restent vides.
- [Rapport détaillé](../data-pipeline/reports/v0.7.0-alpha/REPORT.md).

## v0.8.0-alpha — 1er janvier 2027
- Données : 594 fiches, 202 Standout reliées ; 146 fiches sources rapprochées, 84 observations de tuning et 4 comparaisons de coûts kit/pièces. 6 conflits nouveaux conservés dans le rapport.
- Interface : onglet Véhicules, comparatif META indicatif par objectif et source ; atelier, essais Leonida Racing non sélectionnables. Les pondérations sont des choix de conception, pas des performances mesurées.
- 14 ateliers conservés, 142 véhicules avec spécialiste. Aucune offre vérifiée complète supplémentaire, aucune image autorisée supplémentaire.
- Pas de fusion main, pas de publication. Les clés locales de sauvegarde restent stables. Voir data-pipeline/reports/v0.8.0-alpha/REPORT.md pour les lots et limites.

## v0.9.0-alpha — 1er janvier 2027
- Audit intégral des sections du GTA VI Mod Shop Guide de ohmegamega, sources indépendantes et droits : [rapport](../data-pipeline/reports/v0.9.0-alpha/AUDIT_GUIDE.md). Guide public sans licence explicite de redistribution ; aucune reproduction de ses tableaux.
- Catalogue principal inchangé : 594 fiches, 14 ateliers, 202 Standout reliés. Matrice 304 relevés existants, 17 pistes d'atelier, 12 mesures absolues de kits, deux montages de pneus confirmés en essai, cas Deep Pockets séparé.
- Édition : filtre persistant indépendant du garage ; deux ateliers Ultimate confirmés, Vice Vinyl contradictoire, trois ateliers moto. Une restriction inconnue ne vaut pas accès vérifié.
- Moteur : contexte dans l'ordre exact, exclusions prudentes des boosts et kits Standout de l'automatisation, recommandations partielles non cumulables, feuille de route avec ordre enregistré et avertissements.
- Aucune nouvelle offre complète vérifiée ou image. Prix/compatibilités manquants restent inconnus. Ni fusion main ni déploiement.
- Tests : TypeScript/Vite, ESLint, 44/44 Vitest, 14/14 Python ; smoke Chromium 158 (393 px, contrôles 320/1280 px, édition persistante, matrice, garage/import/export, service worker et rechargement hors connexion, sans erreur JavaScript). 49 ressources précachées (~2,1 MiB). Safari/iPhone réel non testé. Chromium système incomplet, remplacement local par binaire headless (hors dépendances du projet).

## Préparation v0.10.0-alpha — 2 janvier 2027
- [Audit YouTube FR/EN](../data-pipeline/reports/v0.10.0-alpha/AUDIT_YOUTUBE.md) : 24 références distinctes, dont deux transcriptions consultées (SNIR et Killmoon), des chapitres vérifiés dans les descriptions et deux pistes de directs/replays. Aucun menu visuel contrôlé (lecteurs bloqués au chargement), aucun prix de pièce importé.
- Parcours Comet S2 Capri Classic → One-Eyed Willie's → Euroform recoupé au niveau chapitres/narration ; assertions Sultan mises en attente. Quatre tarifs d'enregistrement DCA concordants et divergence Emerus 59900/29900 signalée ; aucune substitution.
- Droits : aucune licence individuelle confirmée, pas de téléchargement/reproduction de vidéos, captures ou transcriptions. Pipeline futur : observation datée et contextualisée, distinction prix/effets/preview, contrôle droits et revue humaine, lots de 60 véhicules max.
- Documentation uniquement ; le code, la version applicative v0.9.0-alpha et les données de production restent inchangés. Aucun déploiement, aucune fusion main. Inventaire contrôlé : 24 identifiants distincts et format de liens valides.

### Passe 2 — cinq liens YouTube fournis, 2 janvier 2027
- [Audit actualisé](../data-pipeline/reports/v0.10.0-alpha/AUDIT_YOUTUBE.md) : les cinq pages YouTube originales, descriptions et transcriptions publiques consultées ; 87 min 04 s de durée cumulée, 43 liens horodatés dans le complément. Quatre nouveaux ID, Killmoon dédoublonné : inventaire total 28 sources distinctes et six transcriptions depuis le début de l'audit.
- Recoupements : 14 ateliers, séparation auto/moto, Rideout et Willie Ultimate (déjà admis), drift conditionnel, compromis de pneus, pièces de carrosserie dépendantes du véhicule, finitions Lowballers/Rideout partagées, snorkels Willie/Wasteland, protection avant/arrière. Vice Vinyl (édition) et déblocages des livrées restent non résolus ; l'équivalence kit complet / pièces séparées n'est pas généralisable (contre-exemple Deep Pockets à examiner).
- Tarifs/statistiques : aucune observation visuelle lisible. Le lecteur est noir au passage sélectionné de BlackPanthaa (chargement) ; 500 $ à 23:12 sans intitulé de pièce identifié. Les chiffres Sultan et KhrazeGaming sont narrés, états/versions incomplets ; ne pas convertir en effet cumulable. Prix Sultan Drift existant Leonidakit non certifié par les vidéos. Divergence Emerus inchangée.
- Droits : aucune licence individuelle ouverte confirmée. Conditions officielles YouTube/guide Rockstar recontrôlées ; citations bibliographiques et synthèse factuelle seulement, pas de média, de transcription brute ni de capture dans le dépôt. 
- Les 594 fiches, 14 ateliers, 304 relevés, 17 pistes d'atelier, 12 mesures et les listes d'offres/effets vides sont inchangés. Aucun lot véhicule produit faute de nouvelle donnée admissible. Version applicative v0.9.0-alpha maintenue, v0.10.0-alpha en préparation.
- Contrôles de livraison : 28 ID uniques, 43 liens de minutage dans le complément (tous dans les durées des cinq vidéos), aucune modification du code ou des JSON. Tests applicatifs non relancés pour un changement Markdown uniquement ; résultats v0.9 conservés. Branche data/vehicles-catalog exclusivement, aucun changement de main et aucune publication.
- Prochaine collecte : captures Xbox Series X sur le jeu d'Alex (version et édition, véhicule/variante, prix et cinq stats avant/après, aperçu ou achat) pour Sultan Drift, barres Willie/Wasteland, kits Capri/Whisler/Euroform, et accès Vice Vinyl en Standard. Références des passages dans l'audit.
