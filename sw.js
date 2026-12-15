/* IQRA Homoeo Clinic — service worker (build e3bb2a4d4e)
   - নতুন সংস্করণ ইনস্টল হয়ে "অপেক্ষায়" থাকে; ব্যবহারকারী "আপডেট করুন" চাপলে তবেই চালু হয়
   - index.html + ছবি অফলাইনের জন্য ক্যাশে রাখা হয় */
const CACHE = 'iqra-e3bb2a4d4e';
const CORE = ['index.html', 'manifest.webmanifest', 'pwa.js', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon.png'];
const BIG = ['photos-large.json?v=e3bb2a4d4e'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })));
    // বড় ছবির ফাইল: ব্যর্থ হলেও ইনস্টল আটকাবে না (পরে প্রথম ব্যবহারে ক্যাশে ঢুকবে)
    await Promise.all(BIG.map(async u => {
      try { const r = await fetch(new Request(u, { cache: 'reload' })); if (r.ok) await c.put(u, r); } catch (_) {}
    }));
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith('iqra-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(caches.match('index.html', { cacheName: CACHE }).then(m => m || fetch(r)));
    return;
  }
  e.respondWith(caches.match(r, { cacheName: CACHE }).then(m => m || fetch(r).then(x => {
    if (x.ok && x.type === 'basic') { const cp = x.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return x;
  })));
});
