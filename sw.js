/* Keeps a copy of the screens, so the app opens without internet and can be
 * installed. It never touches what comes from the private server: those calls
 * go to another site and are left alone. Newer screens are tried first, but
 * a weak connection gets only a few seconds before the saved copy opens. */
const CACHE = 'moneymochi-screens', WAIT = 4000;
const FILES = ['./', 'app.css', 'config.js', 'book.js', 'vault.js', 'app.js', 'manifest.webmanifest', 'fonts/plus-jakarta-sans.woff2', 'icons/icon.svg', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // The version check must hear from the site itself, or not at all.
  if (e.request.cache === 'no-store') return;
  // Saved without the ?v= part, so only the newest copy of a file is kept.
  const name = url.origin + url.pathname.replace(/index\.html$/, '');
  const saved = () => caches.open(CACHE).then(c => c.match(name));
  const fresh = fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); return caches.open(CACHE).then(c => c.put(name, copy)).then(() => r); }
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(Promise.race([fresh, new Promise(ok => setTimeout(ok, WAIT))]).catch(() => null)
    .then(r => r || saved().then(s => s || fresh)));
});
