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
