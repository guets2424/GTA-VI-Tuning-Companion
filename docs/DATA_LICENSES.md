# Attribution des données v0.3.0

- Leonida Bay, https://leonidabay.com/datos/vehiculos.json — CC BY 4.0, export daté 2026-12-08.
- GTA6Gang, https://gta6gang.com/pages/gta6-open-data.html — CC BY 4.0, sélection et regroupements, sources tierces conservées dans les exports originaux.
- Timesaver.gg GTA 6 Cars List, https://timesaver.gg/tools/gta-6/cars/data.json — CC BY 4.0, valeurs et sources par champ.
- GTA Atlas (https://atlasgta.com), CC BY-SA 4.0 — https://atlasgta.com/data/vehicles.json ; sélection de tarifs et notes sur dix uniquement.
- Map data from Open GTA 6 Map (fbritoferreira), CC BY 4.0, https://github.com/fbritoferreira/gta6 ; ateliers et positions dans le jeu.
- NotHGM, https://github.com/NotHGM/gta6-hash-database — MIT pour le travail propre, pas de réutilisation de la base communautaire mixte.

Les compilations dérivées des véhicules v0.3.0 (batches et src/data/vehicles.json) sont distribuées sous CC BY-SA 4.0 : https://creativecommons.org/licenses/by-sa/4.0/. Les données originales sous CC BY 4.0 gardent leur attribution et licence : https://creativecommons.org/licenses/by/4.0/. Les adaptations sont sélection, rapprochement, traduction de champs, normalisation et mise à null des conflits. La licence des données ne s'étend pas au code. Aucune image, carte artistique, fichier du jeu ou capture n'est redistribué. Les références techniques NotHGM conservent la notice suivante :

MIT License

Copyright (c) 2026 NotHGM

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## v0.4.0-alpha — compléments
- NotHGM, https://github.com/NotHGM/gta6-hash-database/tree/35ce734666acf316bfef1e82190b55a6ce314ad4/data/community : MIT pour la recherche propre. Import limité aux lignes dont la provenance est exactement `game-files`, noms d'identifiants techniques seuls et hash joaat recalculé. Aucun fichier du jeu, texte, image ni autre asset. 18 entrées multiorigines exclues du nouvel index ; les 18 entrées historiques distinctes sont conservées. Notice MIT complète dans `public/data/technical/LICENSE.txt`. Les droits éventuels de Rockstar ne sont pas transférés par la licence de l'index.
- GTA6Gang (https://gta6gang.com/pages/gta6-open-data.html), CC BY 4.0 pour leur sélection/groupement : quartiers/comtés via https://gta6gang.com/data/stores.json, rapprochement exact de noms normalisés, références aux sources initiales conservées.
- gta6.gg map (https://gta6.gg/map), upstream GTAVIMap par Jean Ropke (https://jeanropke.github.io/GTAVIMap/), CC BY 4.0 sous réserve des droits des propriétaires du jeu : https://gta6.gg/wp-json/gta6gg-map/v1/open/markers, version 20261229-220308. Coordonnées natives de magasins uniquement, séparées des coordonnées historiques ; aucune carte ni image redistribuée.

## v0.5.0-alpha — prix et gains observés
- Source des 220 relevés : Leonidakit, https://www.leonidakit.com/en/perso-vehicules/ (consulté le 31/12/2026). La page https://www.leonidakit.com/presse.html, section « Libre, avec un lien », autorise explicitement la reprise de ses chiffres et informations avec lien vers leur page. L'application crédite et lie la page de données. Le projet reste indépendant, non officiel, non publié. Aucun visuel, prose éditoriale ou fichier de jeu reproduit ; uniquement faits de menus (identifiants de modèles, noms de pièces, prix et deltas).
- L'identité Emperor Sultan est recoupée avec https://www.gtabase.com/gta-6/vehicles/sultan (lien de vérification, aucune stat ou image GTABase importée).
- Licence de la compilation source Leonidakit non assimilée à Creative Commons : la permission de reprise d'informations est distincte d'une licence de données universelle. Les observations sont communautaires, version et contexte inconnus ; aucune validation officielle ni droit sur les contenus de Rockstar revendiqué.
- LeonidaPedia propose des exports et une documentation d'usage dans son propre code, mais le droit de redistribution de ses extractions et médias n'est pas établi : aucune copie. vice-city.app autorise l'usage personnel/free avec attribution mais réserve champs complets et exports au plan Developer, sans republication brute : aucun compte ni achat ni copie.

## v0.6.0-alpha — profils individuels
- [Index Leonidakit](https://www.leonidakit.com/en/vehicules.html) et 281 pages individuelles (01/01/2027) : permission factuelle avec lien [Presse](https://www.leonidakit.com/presse.html). Chaque profil garde son URL. Données de menus, emplacements, noms d'options et valeurs numériques uniquement ; aucune image ou prose éditoriale.
- [Exemple de fiche](https://www.leonidakit.com/en/vehicules/classique-stallion-1968.html) : les scores d'origine sont distingués des scores améliorés estimés. Les gains du tableau de pièces sont estimés par la source et leurs prix peuvent être approximatifs, sur d'autres véhicules ou en fourchette. Ne pas traiter comme des effets mesurés ou des tarifs confirmés.
- Les spécialistes sont rapprochés de la [liste spécialisée](https://www.leonidakit.com/en/personnalisations.html) ; cela ne confirme pas la disponibilité commerciale de pièces individuelles.
- LeonidaPedia et GTADB : documentation/recherche consultables, droits de redistribution des extractions non établis ; aucun import brut, aucun média. Les identifiants historiques sont conservés.
