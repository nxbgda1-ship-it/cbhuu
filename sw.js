/* Service worker của bản máy tính: giữ sẵn giao diện trên máy để mở được khi mất mạng.
   Luôn lấy bản mới nhất từ mạng trước (nên cập nhật phiên bản là tự có), mất mạng thì dùng bản đã lưu.
   Dòng CACHE do tao_ban_may_tinh.py tự ghi theo UI_VERSION, không sửa tay. */
const CACHE = 'cbh-3.5.11';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; /* gọi máy chủ Google: không đụng tới */
  e.respondWith((async () => {
    try {
      const res = await Promise.race([
        fetch(r, { cache: 'no-cache' }),
        new Promise((_, rej) => setTimeout(() => rej(new Error('cham')), 8000))
      ]);
      if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
      return res;
    } catch (err) {
      const m = await caches.match(r, { ignoreSearch: true });
      return m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error());
    }
  })());
});
