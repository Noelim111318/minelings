# Minelings

Un petit jeu de réflexion pour toute la famille, dès 8 ans. Des mineurs avancent tout seuls dans une grotte noire et n'éclairent que devant eux. Donne-leur des métiers pour en ramener au moins 12 sur 20 à la sortie.

- 12 niveaux, de Facile à Expert, en français et en anglais
- Fonctionne au doigt ou à la souris, installable, jouable hors ligne

## Lancer le jeu en local

```
python3 -m http.server
```

Puis ouvrir <http://localhost:8000>.

## Mettre en ligne avec GitHub Pages

Settings > Pages > Deploy from a branch > `main` / `(root)`.

Tous les chemins sont relatifs : le jeu marche aussi dans un sous-dossier.

## Livrer une nouvelle version

```
./tools/bump-version.sh vX.Y.Z      # version partout, sinon les joueurs gardent l'ancienne
./tools/check-app.sh --compat HEAD  # versions, fichiers hors ligne, identifiants
```

Une mise à jour ne s'applique que depuis le menu, jamais en pleine partie.

## Fichiers

- `index.html` : page et styles ; `app.js` : tout le jeu (les niveaux sont dans `LEVELS`)
- `engine/` : moteur pwa-engine, copié tel quel (ne pas le modifier ici)
- `service-worker.js`, `manifest.json`, `icons/` : installation et mode hors ligne
- `diag.html` : diagnostic (versions, cache, erreurs), ouvert en touchant le numéro de version du menu
- `fonts/` : polices Pixelify Sans et Fredoka, sous licence OFL (voir les fichiers `OFL-*.txt`)
