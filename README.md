# GTA VI Tuning Companion — v0.9.0-alpha

PWA indépendante mobile-first, React/Vite/TypeScript/Tailwind, sans backend. Catalogue 594 fiches véhicules, 14 ateliers, configurateur libre/guidé et index technique consultable hors ligne. Version alpha non déployée.

## Démarrage (Windows PowerShell, macOS ou Linux)

Node.js 22.12+ (branche 22) ou 24+ et npm.

```bash
npm ci
npm run dev
```

Ouvrir http://localhost:5173. Pour tester la PWA de production :

```bash
npm run build
npm run preview
```

Ouvrir http://localhost:4173. Attendre la prise de contrôle du service worker avant de couper le réseau. Pour iPhone physique, utiliser une origine HTTPS autorisée ; HTTP LAN ne suffit pas au service worker iOS. Le dossier dist n'est pas versionné.

## Fonctionnement
- Catalogue de véhicules : filtres, modèle/variante, prix d'enregistrement et stats documentées. Les inconnues sont nulles.
- Atelier : choix libre ou guidé, budget, coûts et gains si connus. Le moteur refuse les effets incompatibles avec la version ou le contexte de mesure.
- Relevé personnel : renseigner la version du jeu, sélectionner un véhicule et saisir une pièce réellement observée, atelier, prix, delta(s) et note. Laisser vide ce qui manque. Enregistrement dans LocalStorage, pas de transmission ni promotion en données vérifiées.
- Prix de référence : 220 relevés communautaires Leonidakit (214 prix), dont 115 utilisables en devis unique. Aucun gain cumulé sans contexte et version. Lien d’attribution visible dans le configurateur et les ateliers.
- Index technique : identifiants recherchables, pas des offres commerciales. La PWA précache les données techniques et les cinq lots de fiches détaillées.
- Fiches détaillées : 281 profils Leonidakit, dont 254 rapprochements non provisoires, 2 provisoires et 25 non associés ; options, fourchettes de prix et gains estimés séparés. En mode guidé, classement par objectif, couverture des statistiques et budget indicatif, sans cumul de gains ni compatibilité inventée.
- Recoupement technique : 245 modèles rapprochés avec Kerosene (build 1.0.2.1), 1 939 liens de noms dans les préréglages sur 133 modèles. Pas de preuve de vente ou de compatibilité universelle.
- Tarifs indicatifs : 54 options (53 minima de prix), hors devis et calcul de build. Comparaison guidée de 50 %, 75 % et 100 % du budget, limitée aux mesures compatibles.
- Garage : builds nommés, duplication, comparaison, réouverture et achats cochables par atelier. Sauvegarde JSON et CSV de relevés personnels ; import fusion sans écraser un identifiant en conflit. Brouillon par véhicule conservé dans l'atelier.

## Tests

```bash
npm run lint
npm test
npm run build
python -m unittest discover -s data-pipeline/scripts -p "test_*.py"
```

Smoke test facultatif : installer Python Playwright (`python -m pip install playwright`) et Chromium (`python -m playwright install chromium`). Exécuter `npm run preview`, puis `python tests/smoke_browser.py` dans un autre terminal. Variables facultatives CHROMIUM_PATH et PWA_TEST_URL.

## Données et limites

Les sources, règles et licences sont documentées dans [DATA_LICENSES](docs/DATA_LICENSES.md), [rapport v0.7.0](data-pipeline/reports/v0.7.0-alpha/REPORT.md), [rapport v0.6.0](data-pipeline/reports/v0.6.0-alpha/REPORT.md), [rapport étape 5](data-pipeline/reports/v0.5.0-alpha/REPORT.md), [rapport étape 3.2](data-pipeline/reports/v0.4.0-alpha/REPORT.md), [suivi](docs/SUIVI_PROJET.md) et [pipeline](data-pipeline/README.md).
Les offres commerciales et effets vérifiés restent vides : aucune donnée de démonstration de tuning en production. L'optimisation est limitée aux chaînes documentées, et les pondérations sont des choix de conception. Aucune image du jeu n'est distribuée. Pas de compte, synchronisation cloud ou publication.

### v0.8 : comparatif et essais documentés
Dans Véhicules → Comparatif / META, jusqu'à trois modèles et trois jeux de mesures indépendants (catalogue croisé, Leonida Racing origine, Leonida Racing entièrement préparé). Les scores sont pondérés par objectif, sans imputation des statistiques inconnues. Dans Atelier → Essais en jeu, consulter les mesures, prix, gains partiels, contextes et comparaisons kit/pièces. Aucun prix ou gain de cette étude n'est automatiquement injecté dans un build.

### v0.9 : compatibilités et édition
L'édition est réglable dans Ateliers et Configurateur, et mémorisée sur l'appareil. La matrice permet de filtrer les observations par véhicule, atelier, type et exclusivité signalée. Les 17 pistes d'atelier ne sont pas des offres garanties. Les mesures de kit de roues (valeurs absolues), les avertissements concernant l'ordre de montage et la préservation des pièces rares restent distincts des calculs. Voir [audit du guide](data-pipeline/reports/v0.9.0-alpha/AUDIT_GUIDE.md).
