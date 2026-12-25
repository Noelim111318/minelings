// Change VERSION à chaque mise en ligne pour renouveler le cache hors ligne.
const VERSION='minelings-1';
const FILES=['./','index.html','manifest.webmanifest','fonts/fredoka-500.woff2','fonts/fredoka-700.woff2','fonts/pixelify-700.woff2','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('minelings-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 // le jeu : réseau d'abord pour avoir la dernière version, cache si pas de connexion
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(VERSION).then(k=>k.put('index.html',c)))}return r}).catch(()=>caches.match('index.html')));return}
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
