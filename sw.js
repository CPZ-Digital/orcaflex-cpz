const CACHE = 'orcaflex-v27';
const ASSETS = [
  './index.html',
  './template-pdf.html',
  './template-contrato.html',
  './template-nota-servico.html',
  './template-locacao.html',
  './qrcode.min.js',
  './cpz-assinatura-v4.png',
  './cpz-icon.png',
  './manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // só arquivos do próprio app: login (Supabase), relay e POSTs passam direto; antes uma falha aqui derrubava a renovação do login
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then(res => { caches.open(CACHE).then(c => c.put(e.request, res.clone())); return res; })
      .catch(() => caches.match(e.request))
  );
});