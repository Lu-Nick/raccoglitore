// Prima la rete (così si vede sempre l'ultima versione), poi la copia salvata se manca Internet
const COPIA = 'raccoglitore-beta';
const FILE = ['./', 'app.json', 'manifest.webmanifest', 'icona-192.png', 'icona-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(COPIA).then(c => c.addAll(FILE))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const chiave = u.origin + u.pathname;
  e.respondWith((async () => {
    const copia = await caches.open(COPIA);
    const rete = fetch(chiave + '?t=' + Date.now(), { cache: 'no-store' }).then(r => { if (r.ok) e.waitUntil(copia.put(chiave, r.clone())); return r; });
    const salvata = await copia.match(chiave);
    if (!salvata) return rete;
    rete.catch(() => {});
    const attesa = new Promise(ok => setTimeout(() => ok(salvata), 6000));
    return Promise.race([rete.then(r => r.ok ? r : salvata).catch(() => salvata), attesa]);
  })());
});
