/* 重写版 Service Worker：网络优先 + 只缓存成功响应 */
const CACHE = 'kaoyan-rw-v4';
const ASSETS = [
  'index.html', 'app.css', 'core.js', 'ui-pc.js', 'ui-mobile.js',
  'manifest.json',
  'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const f of ASSETS) {
      try {
        const res = await fetch(f, { cache: 'reload' });
        if (res && res.ok) await c.put(f, res.clone());
      } catch (err) { /* 单个失败不影响整体 */ }
    }
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('kaoyan') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   // 外部（模型、CDN）不接管

  // 大文件（题库包 / 图标）缓存优先，避免每次重下
  const bigFile = /\/(bank-pack\.json|icon-.*\.png)$/.test(url.pathname);
  if (bigFile) {
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.ok) { const c = await caches.open(CACHE); c.put(req, res.clone()); }
      return res;
    })());
    return;
  }

  e.respondWith((async () => {
    try {
      const res = await fetch(req, { cache: 'no-store' });
      if (res && res.ok) {
        const c = await caches.open(CACHE);
        c.put(req, res.clone());
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req);
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const shell = await caches.match('index.html');
        if (shell) return shell;
      }
      return new Response('离线且无缓存', { status: 503, headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
    }
  })());
});
