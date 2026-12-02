// Guarda os arquivos do app para abrir sem internet. Cotações sempre vêm da rede.
const VERSAO = 'carteira-v8';
const ARQUIVOS = ['./', 'index.html', 'painel.html', 'dash-shim.js', 'ds.css', 'vendor/d3.min.js',
  'vendor/fonts/outfit-latin-300-normal.woff2', 'vendor/fonts/outfit-latin-400-normal.woff2', 'vendor/fonts/outfit-latin-500-normal.woff2',
  'vendor/fonts/outfit-latin-600-normal.woff2', 'vendor/fonts/lucide.woff2', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Rede primeiro (pega versões novas do app); sem rede, usa o cache.
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }) // confere no servidor; sem isso o navegador usa cópias de até 10 min
      .then((r) => { const copia = r.clone(); caches.open(VERSAO).then((c) => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
