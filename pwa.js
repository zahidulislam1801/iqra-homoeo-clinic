/* IQRA Homoeo Clinic — PWA helper: service worker, নতুন-সংস্করণ বার্তা, ইনস্টল বাটন, স্টোরেজ সুরক্ষা */
(() => {
  'use strict';
  /* IQ_NATIVE_SKIP: inside the Android app (Capacitor) there is no install bar / service worker */
  if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return;
  const T = (bn, en) => { let l = 'bn'; try { l = JSON.parse(localStorage.getItem('iq_lang')) || 'bn'; } catch (_) {} return l === 'en' ? en : bn; };
  const KEY = 'iq_pwaNo';               // ইনস্টল বার্তা বন্ধ করার সময় (ms)
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let deferred = null;

  const css = document.createElement('style');
  css.textContent = '#pwabar{position:fixed;left:10px;right:10px;bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:58;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:var(--card,#fff);color:var(--ink,#16293A);border:1px solid var(--line,#ddd);border-radius:16px;padding:10px 12px;box-shadow:0 6px 22px rgba(0,0,0,.18);font:600 13px/1.4 inherit}'
    + '#pwabar span{flex:1 1 180px}#pwabar button{border:0;border-radius:11px;padding:8px 12px;font:800 12.5px inherit;font-family:inherit;cursor:pointer}'
    + '#pwabar .go{background:var(--teal,#0F5257);color:#fff}[data-t=d] #pwabar .go{color:#0F1A1C}#pwabar .no{background:transparent;color:var(--mut,#777)}'
    + '@media (min-width:900px){#pwabar{bottom:20px}}';
  document.head.appendChild(css);

  function bar(msg, goLabel, onGo, onNo) {
    let b = document.getElementById('pwabar'); if (b) b.remove();
    b = document.createElement('div'); b.id = 'pwabar'; b.setAttribute('role', 'status');
    const s = document.createElement('span'); s.textContent = msg; b.appendChild(s);
    if (goLabel) { const g = document.createElement('button'); g.className = 'go'; g.textContent = goLabel; g.onclick = () => { b.remove(); onGo && onGo(); }; b.appendChild(g); }
    const n = document.createElement('button'); n.className = 'no'; n.textContent = T('পরে', 'Later'); n.onclick = () => { b.remove(); onNo && onNo(); }; b.appendChild(n);
    document.body.appendChild(b);
  }
  const snoozed = () => { try { return Date.now() - (+localStorage.getItem(KEY) || 0) < 14 * 864e5; } catch (_) { return false; } };
  const snooze = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch (_) {} };

  // ---- ইনস্টল বাটন (Android/Chrome/Edge) ----
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferred = e;
    if (standalone || snoozed()) return;
    setTimeout(() => { if (!deferred || document.getElementById('pwabar')) return;
      bar(T('ফোনের হোম স্ক্রিনে অ্যাপ হিসেবে রাখুন — ইন্টারনেট ছাড়াও চলবে।', 'Install as an app — works offline too.'),
        T('ইনস্টল করুন', 'Install'), () => window.IQ_PWA.install(), snooze); }, 6000);
  });
  addEventListener('appinstalled', () => { deferred = null; const b = document.getElementById('pwabar'); b && b.remove(); });

  // ---- iPhone/iPad Safari: হাতে "Add to Home Screen" ----
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios && !standalone && !snoozed()) setTimeout(() => {
    if (document.getElementById('pwabar')) return;
    bar(T('হোম স্ক্রিনে রাখতে: Safari-র শেয়ার বাটন (⬆) চেপে “Add to Home Screen” বাছুন।', 'To install: tap Safari’s Share button (⬆) then “Add to Home Screen”.'), '', null, snooze);
  }, 8000);

  window.IQ_PWA = { install() { if (!deferred) return false; deferred.prompt(); deferred.userChoice.finally(() => { deferred = null; }); return true; }, canInstall: () => !!deferred };

  // ---- service worker + আপডেট ----
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  let reloading = false;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloading) { reloading = true; location.reload(); } });

  const offer = w => bar(T('অ্যাপের নতুন সংস্করণ তৈরি — আপডেট করুন (আপনার রোগীর ডেটা অপরিবর্তিত থাকবে)।', 'A new version is ready — update now (your patient data stays).'),
    T('আপডেট করুন', 'Update'), () => w.postMessage('SKIP_WAITING'));

  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing; if (!w) return;
      w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
        else if (w.state === 'activated' && !hadController && typeof toast === 'function') toast(T('অফলাইনে ব্যবহারের জন্য প্রস্তুত ✔', 'Ready to use offline ✔'));
      });
    });
    let last = Date.now();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - last > 30 * 60 * 1000) { last = Date.now(); reg.update().catch(() => {}); } });
  }).catch(() => {});

  // রোগীর ডেটা ব্রাউজার যেন নিজে থেকে মুছে না ফেলে — স্থায়ী স্টোরেজ চাওয়া (ব্রাউজার না দিলেও ক্ষতি নেই)
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (_) {}
})();
