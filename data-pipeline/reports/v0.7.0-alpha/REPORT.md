# v0.7.0-alpha — rapprochements, références techniques et budgets (01/01/2027)

## Sources exploitables 
- [GTA6Gang export](https://gta6gang.com/data/vehicles.json) — 258 lignes ; compilation [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) avec [périmètre de droits](https://gta6gang.com/pages/gta6-open-data.html), modifiée par les rapprochements du Companion.
- [Leonidakit atelier](https://www.leonidakit.com/en/atelier-3d.html) — [permission de réutilisation des faits](https://www.leonidakit.com/presse.html) ; 54 références automobiles, dont 53 prix minimaux indicatifs, jamais des prix garantis.
- [Kerosene](https://github.com/ACDevkit/Kerosene/tree/fef54a72d5512cf4863bdad02caeb993939c16a6) — [licence MIT du dépôt](https://github.com/ACDevkit/Kerosene/blob/fef54a72d5512cf4863bdad02caeb993939c16a6/LICENSE), recherche build 1.0.2.1. Recoupement minimal de noms déjà cités et identifiants techniques, pas de copie des données de jeu. Aucun contenu visuel, ni logiciel de modification de sauvegarde, ni assets intégrés.

## Lots de 60 maximum
| Lot | Fiches initiales | Anciens ID rapprochés | Nouveaux modèles | Provisoires restant | Non résolus | Modèles techniques | Noms recoupés |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 60 | 14 | 6 | 0 | 5 | 52 | 452 |
| 2 | 60 | 7 | 9 | 1 | 2 | 57 | 571 |
| 3 | 60 | 17 | 3 | 1 | 4 | 53 | 231 |
| 4 | 60 | 8 | 2 | 0 | 7 | 49 | 272 |
| 5 | 41 | 14 | 3 | 0 | 7 | 34 | 413 |

| Lot | Champs de stats absents | Inscription absente | Revente absente | Images absentes |
|---|---:|---:|---:|---:|
| 1 | 90 | 25 | 24 | 60 |
| 2 | 62 | 15 | 15 | 60 |
| 3 | 90 | 38 | 35 | 60 |
| 4 | 90 | 26 | 26 | 60 |
| 5 | 35 | 12 | 10 | 41 |

## Bilan
- 110 fiches non confirmées examinées, 60 rapprochements existants, 23 nouveaux modèles de base, 25 non résolus et 2 provisoires. 256 liens (dont 2 provisoires) sur les 281 profils. 593 IDs au catalogue, 311 base/282 Standout. **8 doublons potentiels** conservés et signalés, masquage facultatif. Pas de fusion des prix ni suppression des ID ; aucun changement de parent Standout.
- 195 véhicules ont au moins une stat, 185 ont les cinq ; 126 spécialistes, 243 enregistrements et 114 reventes renseignés. Les 36 nouvelles contradictions sont neutralisées : sell_value: 36. Les précédents conflits restent bloqués. Aucune image (593 null).
- 26 relevés précédemment sans modèle sont liés aux quatre modèles recoupés (Gauntlet Hellfire, Bison 900, Crawler, Tulip), 3 restent sans nom. Catalogue 220 relevés dont 214 prix, 92 avec delta ; 115 utilisables comme devis unique (contexte/version inconnus).
- 245 modèles techniques rapprochés par nom et année, 133 avec 1 939 liens de noms exacts et hash unique dans leurs préréglages. Ce ne sont ni des produits achetables ni des pièces uniques. Les prix, ateliers, effets et disponibilités de ce recoupement sont null. Les labels sont déjà présents dans Leonidakit ; seuls les liens factuels sont nouveaux. Hashes source et version dans technical_crosscheck.json. 
- Les 54 tarifs de menu généraux ne sont ni sélectionnables ni cumulés dans les builds. Le comparateur de trois budgets utilise exclusivement l'optimiseur de chaînes de mesures contextualisées. Aucune offre ou effet vérifié créé.
- Aucune association de variante ajoutée depuis la liste oneoffs GTA6Gang : pas de champ explicite modèle parent. Les anciens enregistrements locaux et leurs ID restent valides ; les prix de base du catalogue peuvent évoluer en raison des contradictions.

## Limites
Les deux sources communautaires ne sont pas nécessairement indépendantes ; conserver confidence partial/needs_review. La licence MIT du dépôt Kerosene ne transfère aucun droit sur le jeu, et le manifeste de ses tables ne précise pas de licence dédiée : uniquement faits de rapprochement, pas de republication brute. LeonidaPedia, Save Garage, DurtyFree et Kerosene n'offrent pas de preuve générale de prix par véhicule/atelier ni de droits sur les images de Rockstar. Le test iPhone réel reste à effectuer.

## Tests exécutés
- npm test : 35/35 sur six fichiers ; tests des identités, des valeurs nulles, des nouveaux liens techniques, de l'optimisation et des sauvegardes.
- Python unittest : 14/14 ; test d'ambiguïté d'identité, de conflits, de correspondances non uniques et de restriction aux menus automobiles.
- ESLint et compilation TypeScript/Vite : réussis ; 49 ressources / 1 967,72 KiB précachées par Workbox.
- Chromium mobile 393 px : recherche catalogue, devis séparés, profil Sultan, recoupement Kerosene, recherche de tarif, trois scénarios de budget, refus d'optimiser sans version, relevé personnel, Garage, import/export, réglages et hors-ligne. Lot JSON technique chargé sans réseau ; pas d'erreur JS non capturée. Contrôles de débordement à 320 et 1280 px réussis.
- Le premier smoke test a détecté un sélecteur trop strict et le second une clé React dupliquée entre les panneaux ; clés distinctes corrigées, test complet repassé avec succès. Pas de test sur appareil physique.
