const CACHE_NAME = 'chess-nova-v2.9.17';
const STATIC_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './manifest.json',
  './js/platform/audience.js?v=2.9.17',
  './css/base.css?v=2.9.17',
  './css/lobby.css?v=2.9.17',
  './css/match.css?v=2.9.17',
  './css/card-effects.css?v=2.9.17',
  './css/card-hand.css?v=2.9.17',
  './css/card-inventory.css?v=2.9.17',
  './css/card-animation.css?v=2.9.17',
  './css/diagnostics.css?v=2.9.17',
  './css/rules.css?v=2.9.17',
  './css/deck-builder.css?v=2.9.17',
  './css/mobile.css?v=2.9.17',
  './css/dialogs.css?v=2.9.17',
  './css/card-inspector.css?v=2.9.17',
  './css/mana.css?v=2.9.17',
  './css/shop.css?v=2.9.17',
  './js/platform/logger.js?v=2.9.17',
  './js/game/chess.js?v=2.9.17',
  './js/vendor/peerjs.min.js?v=2.9.17',
  './js/ui/pieces.js?v=2.9.17',
  './js/platform/sounds.js?v=2.9.17',
  './js/monetization/catalog.js?v=2.9.17',
  './js/monetization/ads.js?v=2.9.17',
  './js/monetization/billing.js?v=2.9.17',
  './js/monetization/manager.js?v=2.9.17',
  './js/game/cards.js?v=2.9.17',
  './js/game/decks.js?v=2.9.17',
  './js/game/bot.js?v=2.9.17',
  './js/platform/network.js?v=2.9.17',
  './js/ui/board.js?v=2.9.17',
  './js/ui/dialogs.js?v=2.9.17',
  './js/ui/shop.js?v=2.9.17',
  './js/ui/deck-builder.js?v=2.9.17',
  './js/ui/rules-dialog.js?v=2.9.17',
  './js/ui/card-animation.js?v=2.9.17',
  './js/ui/chat.js?v=2.9.17',
  './js/ui/diagnostics.js?v=2.9.17',
  './js/ui/card-history.js?v=2.9.17',
  './js/ui/active-effects.js?v=2.9.17',
  './js/game/card-effects.js?v=2.9.17',
  './js/game/card-bot.js?v=2.9.17',
  './js/game/match-clock.js?v=2.9.17',
  './js/platform/online-session.js?v=2.9.17',
  './js/app.js?v=2.9.17',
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
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('chess-nova-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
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
