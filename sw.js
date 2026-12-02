// JavaQst Service Worker — Offline Shell & Mobile PWA / TWA Support
const CACHE_NAME = 'javaqst-cache-v3.4';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/about.html',
  '/contact.html',
  '/privacy.html',
  '/terms.html',
  '/css/style.css',
  '/js/icons.js',
  '/js/app.js',
  '/js/curriculum.js',
  '/js/animations.js',
  '/js/supabase.js',
  '/js/ai-tutor.js',
  '/js/adventure-trail.js',
  '/js/meowger.js',
  '/images/tutorial/step1-map.jpg',
  '/images/tutorial/step2-code.jpg',
  '/images/tutorial/step3-hints.jpg',
  '/images/tutorial/step4-meowger.jpg',
  '/images/tutorial/step5-avatar.png',
  '/favicon.svg',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/lib/editor.bundle.js',
  '/lib/game-fx.js'
];

// Install: Cache app shell
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(SHELL_ASSETS).catch((err) => {
        console.warn('[SW] Pre-caching partial failure:', err);
      });
    })
  );
});

// Activate: Clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) {
            return caches.delete(k);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Network-first for shell/pages, Network-only for API endpoints
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Never intercept or cache API calls (compiler runs, AI chat, auth)
  if (url.pathname.startsWith('/api/') || req.method !== 'GET') {
    return;
  }

  // Network-First with Cache Fallback for HTML/CSS/JS shell
  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const resClone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
        }
        return networkRes;
      })
      .catch(() => {
        return caches.match(req).then((cachedRes) => {
          if (cachedRes) return cachedRes;
          if (req.mode === 'navigate') {
            return caches.match('/index.html');
          }
        });
      })
  );
});
