# Catalogue GTA VI — pipeline hors ligne (étape 3B)

Le JSON de production est un tableau de fiches au schéma exact `schemas/vehicle.schema.json` et `src/types.ts`. Il commence vide, sans les statistiques fictives du prototype. Le fichier historique de simulation est conservé dans raw/vehicles-v0.2.0-demo.json : **ne pas l'importer**.

## Sources
- GTA Base FR : https://www.gtabase.com/fr/gta-6/vehicules/
- MeowDB : https://meowdb.com/gta6/vehicles
- OP.GG FR : https://op.gg/fr/gta6/vehicles
- Game8 : https://game8.co/games/GTA-6/archives/637023
- Exports communautaires autorisés.

Pas de collecte automatisée ni de téléchargement d'images. N'ajouter aux dossiers raw que des observations dont la réutilisation est autorisée. Le dépôt est public : ne pas y déposer de données privées ou d'exports non autorisés.

## Entrée
Python 3.10+ sans dépendance. Utiliser un tableau JSON ou CSV UTF-8 (virgule, tabulation ou point-virgule). Le modèle CSV est dans raw/template.csv. Les observations sont lues et fusionnées dans des lots de **60 véhicules distincts maximum** (plusieurs observations par véhicule sont possibles ; un dernier lot plus petit est accepté). Déterminer explicitement si une entrée est Standout. Donner un id explicite stable pour les variantes et un base_model_id seulement quand le lien est établi. Pour un modèle de base avec marque et nom, un slug déterministe est généré ; en cas d'alias, renseigner le même id et harmoniser le nom sur la base de preuves. Aucun rapprochement flou ni héritage des stats du parent.

- source_kind = reference (source de référence) ou community (source communautaire).
- source_url (une page réelle par observation) ou sources (tableau JSON).
- register_price et sell_value : entiers, sans symbole de devise ni virgule ambiguë. Ne pas confondre prix d'achat et prix d'enregistrement.
- stats de 0 à 10 ; pas de conversion d'une autre unité sans preuve.
- image_url : URL réelle HTTP(S) provenant de l'observation, jamais devinée.
- specialist_shop_id : identifiant canonique documenté ; si inconnu, laisser vide.
- Les champs inconnus peuvent être omis ou vides. Les champs d'identité obligatoires doivent être établis avant import. Une ligne ambiguë est bloquée plutôt que complétée par supposition.
- Les champs contradictoires deviennent null dans la fusion ; les candidats et sources sont conservés dans le rapport. Pas de priorité automatique entre sites.
- confidence : partial par défaut pour les références, community si exclusivement communautaire. verified est réservé à une vérification humaine documentée. Toute valeur manquante déclenche needs_review (parent null normal pour un modèle de base). Le lien vers un parent futur est signalé.
- Les duplications inter-lots bloquent l'intégration : consolider les observations et faire une correction explicitement revue plutôt que remplacer silencieusement.

## Préparer puis appliquer
Depuis la racine du dépôt :

```bash
python data-pipeline/scripts/catalog.py prepare 001 data-pipeline/raw/gtabase/lot_001.csv
python data-pipeline/scripts/catalog.py validate
```

Le lot ne modifie pas le catalogue avant approbation. Il produit :
- batches/lot_001.json — JSON conforme au catalogue.
- reports/lot_001_report.md — volumes, doublons fusionnés, conflits, valeurs absentes et images absentes.
- reports/lot_001_conflicts.json — valeurs contradictoires et sources.
- reports/lot_001_evidence.json — observations normalisées et liens de provenance.

Relire les rapports ; si le lot est accepté, exécuter :

```bash
python data-pipeline/scripts/catalog.py apply 001 --approved
python data-pipeline/scripts/catalog.py validate
npm test
npm run build
```

Le pipeline refuse de remplacer un lot existant ou une fiche déjà présente. Committer un lot validé à la fois sur data/vehicles-catalog (sources autorisées uniquement). Le contrôle humain des URL, de la licence et de la sémantique des valeurs reste nécessaire ; la validation syntaxique ne prétend pas vérifier le contenu des sites.

## Tests
```bash
python -m unittest discover -s data-pipeline/scripts -p "test_*.py"
```

## Version 0.3.0-preview
Les lots révisés sont dans batches/v0.3.0 et reports/v0.3.0, les lots historiques restent intacts. Reconstituer le catalogue strict à partir de ces lots :
`python data-pipeline/scripts/release_catalog.py`.
Chaque rapport conserve les lignes exclues, les divergences et les rapprochements. Les identifiants de pièces techniques ne prouvent pas leur disponibilité en boutique : les fichiers offers et performance_effects restent vides tant que des observations fiables et réutilisables ne sont pas obtenues.

## Profils individuels v0.6.0-alpha
Avec Python et lxml, préparer un dossier de réponses HTML autorisées (index list.html, liste urls.json des liens individuels, pages nommées selon leur URL) et une copie du catalogue **antérieur** à l'enrichissement. L'importeur ne télécharge rien, ne stocke aucun visuel et peut être rejoué hors ligne :
```bash
python data-pipeline/scripts/import_vehicle_profiles.py /chemin/cache-source /chemin/vehicles-baseline.json
```
Le script produit les cinq lots sous public/data/profiles, le manifeste, les rapports et le catalogue enrichi ; ne pas relancer sur un catalogue déjà enrichi. Toujours vérifier diff et conflits avant commit. Les prix non documentés sont null, les estimations sont isolées ; les fichiers HTML ne sont pas versionnés.

## Rapprochements et préréglages techniques v0.7.0-alpha
Préparer une copie **non modifiée de v0.6.0-alpha** : vehicles.json, market_references.json et profiles/ (index et cinq lots), ainsi que GTA6Gang vehicles.json (CC BY 4.0) et la page atelier-3d.html Leonidakit. En deuxième passe, disposer du cache HTML de profils autorisés et des trois fichiers MIT du dépôt Kerosene au commit indiqué dans crosscheck_technical_presets.py (noms locaux pinned-vehicles.txt, pinned-vehicle_parts.txt, pinned-vehicle_model_parts.txt).
```bash
python data-pipeline/scripts/reconcile_profiles.py /chemin/baseline-v06 /chemin/gang.json /chemin/workshop.html
python data-pipeline/scripts/crosscheck_technical_presets.py /chemin/cache-profils /chemin/kerosene
```
Le premier script demande une revue éditoriale explicite de chaque rapprochement ; les décisions sont listées dans le code, puis contrôlées contre l'identité complète de l'export source. Les valeurs conflictuelles de v0.6 restent bloquées. Le deuxième script ne copie aucun fichier source : uniquement correspondances de noms déjà collectés avec présence technique et chiffres dérivés. Les rapports par lots de 60 max sont sous reports/v0.7.0-alpha. Vérifier les changements avant commit.

## Import CC BY 4.0 Leonida Racing (v0.8)
Sur une copie intacte de v0.7.0-alpha, télécharger dans un répertoire local non versionné `cars.html` (https://leonidaracing.com/cars/), `tuning.html` (https://leonidaracing.com/labs/tuning-study/), `base_urls.json` (tableau des 151 fiches, entrées `{"id":"slug","url":"https://leonidaracing.com/cars/vehicles/slug/"}`) et `profiles/<slug>.html` pour chaque fiche. Consulter les conditions et traiter les fiches par maximum 60. Exécuter `python data-pipeline/scripts/import_leonida_racing.py /chemin/vers/releves` (lxml requis). Le script s'arrête si les sorties v0.8 existent, afin de ne pas écraser les conflits après une fusion. Ne pas redistribuer les pages complètes ou les images. Les résultats et les rapports par lot sont versionnés.
