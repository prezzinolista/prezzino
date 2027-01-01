// Prezzino: guarda os arquivos do app para abrir rápido e sem internet.
// Sempre tenta a rede primeiro, para receber atualizações; sem rede, usa a cópia guardada.
const VERSAO = 'prezzino-v17';
const ARQUIVOS = ['./', 'index.html', 'termos.html', 'zxing.min.js', 'config.js', 'genericos.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /\/sw\.js$/.test(u.pathname) || /(seed|produtos-off)\.json$/.test(u.pathname)) return;
  // páginas e scripts: confere sempre com o servidor, para não abrir uma versão antiga guardada pelo navegador
  const rede = /\.(html|js|css)$|\/$/.test(u.pathname) ? fetch(r.url, {cache: 'no-cache', credentials: 'same-origin'}) : fetch(r);
  e.respondWith(rede.then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSAO).then(k => k.put(r, c)); } return res; })
    .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
