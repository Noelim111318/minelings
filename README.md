# Minelings

Un petit jeu de réflexion pour toute la famille, dès 8 ans. Des mineurs avancent tout seuls dans une grotte noire et n'éclairent que devant eux. Donne-leur des métiers pour en ramener au moins 12 sur 20 à la sortie.

- 16 niveaux, de Facile à Expert, en français et en anglais
- Retour en arrière de 10 secondes, indices à la demande, reprise de la partie en cours
- Casques et lampes à gagner dans les coffres
- Une grotte du jour, la même pour tous, avec un score à partager
- Un éditeur pour dessiner ses grottes et les envoyer par un lien (tout est dans le lien, rien n'est envoyé à un serveur)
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

## Vérifier que tout est faisable

```
python3 tests/jouer.py niveaux
python3 tests/jouer.py jours
```

Un robot joue en suivant le bouton Indice. À relancer après tout changement de la physique ou de `Grottes.jour` : il n'existe que 1001 grottes du jour, toutes jouées avant publication.

## Fichiers

- `index.html` : page et styles ; `app.js` : tout le jeu (niveaux dans `LEVELS`, étapes du bouton Indice dans `GUIDE`, ordre d'affichage dans `ORDRE` ; l'`id` d'un niveau ne change jamais, il sert à enregistrer étoiles et coffres)
- `grottes.js` : grottes du jour, grottes des joueurs et leurs codes (calculs seulement, sans accès à la page)
- `engine/` : moteur pwa-engine, copié tel quel (ne pas le modifier ici)
- `service-worker.js`, `manifest.json`, `icons/` : installation et mode hors ligne
- `diag.html` : diagnostic (versions, cache, erreurs), ouvert en touchant le numéro de version du menu
- `fonts/` : polices Pixelify Sans et Fredoka, sous licence OFL (voir les fichiers `OFL-*.txt`)
