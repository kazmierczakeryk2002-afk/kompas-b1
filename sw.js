const CACHE_NAME = 'kompas-b1-v11';

const APP_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/main.css',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './js/app.js',
  './js/data/curriculum.js',
  './js/data/modules-part1.js',
  './js/data/modules-part2.js',
  './js/data/mix-content.js',
  './js/engine/state.js',
  './js/engine/srs.js',
  './js/engine/audio.js',
  './js/engine/gemini.js',
  './js/engine/writing-coach.js',
  './js/ui/icons.js',
  './js/ui/view-today.js',
  './js/ui/view-roadmap.js',
  './js/ui/view-practice.js',
  './js/ui/runner-mix.js',
  './js/ui/runner-writing.js',
  './js/ui/view-library.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  // Network-first so updates arrive immediately when online, with seamless offline fallback
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
