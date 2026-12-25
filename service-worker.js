/* Minelings — service worker. La logique est dans engine/sw-core.js.
 * À chaque livraison : ./tools/bump-version.sh vX.Y.Z, puis ajouter ici tout nouveau fichier servi.
 */
self.APP_SLUG = 'minelings';
self.APP_VERSION = 'v1.1.0';

self.APP_SHELL = [
  './',
  './app.js',
  './diag.html',
  './engine/diag.js',
  './engine/engine.css',
  './engine/engine.js',
  './engine/fonts/nunito-latin-ext.woff2',
  './engine/fonts/nunito-latin.woff2',
  './engine/sw-core.js',
  './fonts/OFL-fredoka.txt',
  './fonts/OFL-pixelify.txt',
  './fonts/fredoka-500.woff2',
  './fonts/fredoka-700.woff2',
  './fonts/pixelify-700.woff2',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './index.html',
  './manifest.json'
];

importScripts('./engine/sw-core.js');
