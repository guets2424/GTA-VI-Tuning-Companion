# Rapport étape 3.2 — 31 décembre 2026

## Données intégrées
- NotHGM, commit 35ce734666acf316bfef1e82190b55a6ce314ad4 : 16 shards, 5 024 identifiants de pièces et 1 395 identifiants d'emplacements. Filtre de provenance exacte `game-files`, format single-token et hash joaat recalculé ; 18 candidats multiorigines écartés du nouvel index (déjà dans la table historique).
- GTA6Gang export 2026-12-22 : 13 correspondances d'atelier, comtés et quartiers disponibles. Two Wheel Fury Motorsports sans correspondance exacte ; aucune inférence.
- gta6.gg export 20261229-220308 : 12 coordonnées natives uniques (deux noms comportent des doublons de coordonnées identiques). Ledford et One-Eyed Willie’s non appariés par nom exact ; laissent la coordonnée native nulle. Ne pas mélanger leurs unités avec les positions de carte historiques.
- Catalogue de 570 véhicules inchangé ; les 11 lots de 60 max et les 86 dossiers en attente sont conservés sans nouvelle fusion non sourcée. 570 images nulles. Les prix de pièces, compatibilités commerciales et effets de production restent à zéro entrée.

## Registre des pistes écartées
| Source | Données visibles / piste | Décision |
|---|---|---|
| LeonidaKit, https://www.leonidakit.com/en/blog/voitures-gta-6-entretien-personnalisation.html | 214 prix annoncés sur 33 voitures | Pas de licence de réutilisation explicite identifiée ; ne pas recopier le tableau |
| GTA Base FR, MeowDB, OP.GG, Game8 | Fiches et descriptions tierces | Pas de licence de redistribution complète identifiée ; liens de référence uniquement |
| Save Garage | Éditeur de sauvegardes GPL-3, valeurs techniques | Pas de preuve de vente/compatibilité en jeu ; pas de reprise de code ni d'assets |
| DevFive / shyncf / DurtyFree / six.mics.dev | Inventaires techniques, sources mixtes | Droits insuffisants pour un import d'ensemble ; pas de contournement de connexion |
| vice-city.app | API/données, accès payant pour certaines fonctions | Pas d'achat ni transfert de données sous licence non établie |
| GTA6Gang | Licence CC BY 4.0 limitée à leur propre sélection et regroupements | Données de regroupement d'ateliers uniquement ; la page exclut prix, statistiques et images tierces |

## Prochain relevé utile
Une observation personnelle : véhicule exact (variante incluse), version du jeu, atelier, pièce, catégorie, prix observé, configuration avant montage, deltas des cinq statistiques sur /10 (null si non mesurable), note de preuve, date. Aucun signalement de gain à partir d'une simple référence interne. Le configurateur prend en charge ces relevés uniquement sur l'appareil. Un export CSV/JSON explicitement autorisé pourra alimenter les tables de production dans une prochaine révision.

## Tests finaux
21 Vitest, 10 Python, ESLint, TypeScript/Vite, Chromium mobile et hors ligne (y compris index technique et brouillons) réussis. Précache 31 fichiers, 909,19 KiB. Avertissement de taille du bundle JS ; Safari physique non testé. Fixtures de test synthétiques uniquement, jamais présentes dans les données de production.
