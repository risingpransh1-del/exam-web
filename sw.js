/* UP TGT Practice — service worker
   App shell: cache-first. Paper data (data/*.json): network-first so new
   papers and edits appear online, with cache fallback for offline use. */
const CACHE = 'tgt-practice-v1';

const SHELL = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'js/main.js', 'js/dom.js', 'js/actions.js', 'js/home.js', 'js/quiz.js',
  'js/result.js', 'js/state.js', 'js/storage.js', 'js/sync.js', 'js/timer.js',
  'js/utils.js', 'js/papers.js', 'js/feedback.js',
  'js/views/quizView.js', 'js/views/resultView.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;

  // Paper data: try network first (papers get updated), fall back to cache.
  if (url.pathname.includes('/data/')) {
    e.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Navigations: network first, offline fallback to cached index.
  if (request.mode === 'navigate') {
    e.respondWith(fetch(request).catch(() => caches.match('index.html')));
    return;
  }

  // App shell + icons: cache first, then network (and store).
  e.respondWith(
    caches.match(request).then(
      (hit) =>
        hit ||
        fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
    )
  );
});
