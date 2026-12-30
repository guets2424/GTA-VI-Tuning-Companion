# GTA VI Tuning Companion — v0.2.0

Prototype indépendant, sans backend. Étape 2 terminée. Aucun service externe ni publication.

## Démarrage (Windows PowerShell, macOS ou Linux)

Node.js 22.12+ (branche 22) ou 24+ et npm. Node 24 recommandé, version testée : 24.24.0.

```bash
npm ci
npm run dev
```

Ouvrir http://localhost:5173. Pour tester le service worker de production :

```bash
npm run build
npm run preview
```

Ouvrir http://localhost:4173. Attendre la prise de contrôle du service worker avant de couper le réseau. Pour iPhone physique, utiliser une origine HTTPS autorisée. Un simple serveur LAN HTTP ne suffit pas au service worker sur iOS. Le dossier dist inclus correspond à la build testée ; ne pas ouvrir index.html via file://, servir le dossier via HTTP local ou HTTPS.

## Tests

```bash
npm run lint
npm test
npm run build
```

Smoke test facultatif : installer Python Playwright (`python -m pip install playwright`) et disposer de Chromium (`python -m playwright install chromium`). Dans un terminal, exécuter `npm run preview`; dans un autre, exécuter `python tests/smoke_browser.py`. Le script utilise le navigateur Playwright par défaut. Les variables CHROMIUM_PATH (binaire local) et PWA_TEST_URL (URL de preview) sont facultatives.

## Structure

- src/data : 4 JSON de démonstration, contrat TypeScript et agrégateur.
- src/components/layout : en-tête, navigation fixe et structure globale.
- src/components/ui : boutons, recherche, filtres, barres statistiques, prix, état vide et statut hors ligne.
- src/pages : quatre écrans d'attente (aucune fonctionnalité métier).
- src/context, src/hooks, src/utils : réglages, état initial du garage, lecture/écriture locale protégée.
- public/icons : quatre icônes originales, dont une maskable.
- tests : Vitest et smoke test navigateur.
- docs : suivi, sources et journal des versions.
- dist : version compilée prête à être servie localement.

Les dossiers et composants métier de l'étape 1 seront créés au moment de leur implémentation. Aucune fausse implémentation.

## Limites

Les statistiques et prix sont fictifs. L'état du garage ne valide pour le moment que sa structure vide ; les builds complets et migrations de versions seront ajoutés avec le garage. Les clés draft/version restent réservées, non utilisées. Aucun export/import du garage à cette étape. Pas de test sur un iPhone physique, ni de publication.

## Branche data/vehicles-catalog
Préparation de l'étape 3B : le catalogue des véhicules est initialement vide. Les autres données demeurent des fixtures de démonstration. Voir [data-pipeline/README.md](data-pipeline/README.md). Pour reconstruire dist, exécuter npm run build ; il n'est pas versionné.
