/* Bilgi Odası web sürümü: çevrimdışı çalışsın diye uygulama kabuğunu ve yazı tiplerini saklar. build.py üretir. */
const VERSION = 'bcd2af8384';
const SHELL = 'bo-kabuk-' + VERSION;
const EXTRA = 'bo-dis';
const DOKU = 'bo-doku-d880959c0a'; // masa, kutu ve kâğıt resimleri: bir kez görülen saklanır, çevrimdışı da gelir
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'config.json', 'icons/simge-192.png', 'icons/simge-512.png', 'icons/apple-touch-icon.png', 'icons/simge-64.png'];
const OUTSIDE = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (k.startsWith('bo-kabuk-') && k !== SHELL) || (k.startsWith('bo-doku-') && k !== DOKU)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // sayfa: önce ağ (güncelleme gelsin), ağ yoksa saklanan
    if (r.mode === 'navigate') { e.respondWith(fetch(r).then((x) => { const k = x.clone(); caches.open(SHELL).then((c) => c.put('index.html', k)); return x; }).catch(() => caches.match('index.html'))); return; }
    if (u.pathname.indexOf('/doku/') >= 0) { e.respondWith(caches.open(DOKU).then((c) => c.match(r).then((m) => m || fetch(r).then((x) => { if (x && x.ok) c.put(r, x.clone()); return x; })))); return; }
    e.respondWith(caches.match(r).then((m) => m || fetch(r)));
    return;
  }
  // yazı tipleri ve pdf.js: saklanan varsa onu ver, arkada tazele
  if (OUTSIDE.indexOf(u.hostname) >= 0) {
    e.respondWith(caches.open(EXTRA).then((c) => c.match(r).then((m) => {
      const f = fetch(r).then((x) => { if (x && (x.ok || x.type === 'opaque')) c.put(r, x.clone()); return x; }).catch(() => m);
      return m || f;
    })));
  }
  // Firebase (hesap, sınıf, dükkân) ağa hiç karışılmaz
});
