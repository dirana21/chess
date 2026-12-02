const CACHE_NAME = 'chess-nova-v2.9.14';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css?v=2.9.14',
  './js/logger.js?v=2.9.14',
  './js/chess.js?v=2.9.14',
  './js/peerjs.min.js?v=2.9.14',
  './js/pieces.js?v=2.9.14',
  './js/sounds.js?v=2.9.14',
  './js/monetization.js?v=2.9.14',
  './js/cards.js?v=2.9.14',
  './js/decks.js?v=2.9.14',
  './js/bot.js?v=2.9.14',
  './js/network.js?v=2.9.14',
  './js/board.js?v=2.9.14',
  './js/app.js?v=2.9.14',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/sounds/Move.mp3',
  './assets/sounds/Capture.mp3',
  './assets/sounds/Castles.mp3',
  './assets/sounds/Check.mp3',
  './assets/sounds/Victory.mp3',
  './assets/sounds/Defeat.mp3',
  './assets/sounds/Draw.mp3',
  './assets/sounds/CardPlay.mp3',
  './assets/sounds/CardDraw.wav',
  './assets/sounds/Curse.mp3',
  './assets/sounds/Freeze.mp3',
  './assets/sounds/Shield.mp3',
  './assets/sounds/Explosion.mp3',
  './assets/sounds/Thunder.mp3',
  './assets/sounds/GenericNotify.mp3',
  './assets/sounds/Select.mp3',
  './assets/sounds/ButtonClick.wav',
  './assets/sounds/Confirmation.mp3',
  './assets/sounds/Error.mp3'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML/JS/CSS so updates arrive immediately, with offline cache fallback
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
