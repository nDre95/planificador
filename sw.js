/* Primero la red; si no hay conexión, la última copia guardada */
const N = 'planner-4', FILES = ['index.html', 'icon.svg', 'manifest.webmanifest', ...['proyecto', 'jardin', 'invierno'].flatMap(d => ['index.html', 'app.js', 'style.css'].map(f => `${d}/${f}`)), 'jardin/escena.js', 'invierno/escena.js', 'invierno/relieve.svg', 'invierno/relieve-claro.svg', ...['icons', 'i18n', 'i18n-more', 'core', 'dialogs', 'recipes', 'sections', 'life', 'heroes', 'body', 'alive', 'psyche', 'red', 'momento', 'esfera', 'caratulas'].map(f => `shared/${f}.js`), ...['base', 'sections', 'heroes', 'alive'].map(f => `shared/${f}.css`)];
self.addEventListener('install', e => e.waitUntil(caches.open(N).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('planner-') && x !== N).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), own = u.origin === location.origin;
  if (e.request.method !== 'GET' || u.pathname.includes('/privado/') || !(own || /fonts\.g|wikimedia/.test(u.host))) return;
  e.respondWith(fetch(e.request, own && e.request.mode !== 'navigate' ? { cache: 'no-cache' } : {}).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(N).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
