# Minelings

Un petit jeu de réflexion pour toute la famille, dès 8 ans. Des mineurs avancent tout seuls dans une grotte noire et n'éclairent que devant eux. Donne-leur des métiers pour en ramener au moins 12 sur 20 à la sortie.

- 6 niveaux, en français et en anglais
- Fonctionne au doigt ou à la souris, installable, jouable hors ligne

## Lancer le jeu en local

```
python3 -m http.server
```

Puis ouvrir <http://localhost:8000>.

## Mettre en ligne avec GitHub Pages

Settings > Pages > Deploy from a branch > `main` / `(root)`.

Tous les chemins sont relatifs : le jeu marche aussi dans un sous-dossier. Penser à changer `VERSION` dans `sw.js` à chaque mise à jour.

## Fichiers

- `index.html` : tout le jeu (les niveaux sont dans `LEVELS`)
- `sw.js`, `manifest.webmanifest`, `icons/` : installation et mode hors ligne
- `fonts/` : polices Pixelify Sans et Fredoka, sous licence OFL (voir les fichiers `OFL-*.txt`)
