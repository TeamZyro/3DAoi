/* Aoi Kingdom service worker — offline cache, safe on GitHub Pages subpaths.
   All URLs are relative to this file, so /3DAoi/ (or any folder) works.
   Strategy: network-first for everything same-origin (players always get the
   newest build online), cache fallback when offline. Audio .b64 files are
   cached on demand only, so first load stays light.
   Bump CACHE_VERSION whenever precached files change shape; old caches are
   deleted on activate. */
var CACHE_VERSION = 'aoi-kingdom-v7';
var PRECACHE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/icons/icon.svg",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "css/main.css",
  "css/ui.css","css/fantasy.css",
  "js/vendor/three.min.js",
  "js/core/errors.js",
  "js/data/buildings.js",
  "js/data/troops.js",
  "js/data/siege.js",
  "js/data/heroes.js",
  "js/data/items.js",
  "js/game/helpers.js",
  "js/game/collections.js",
  "js/game/inventory.js",
  "js/world/decorations.js",
  "js/data/spells.js",
  "js/data/levels.js",
  "js/core/state.js",
  "js/data/defenses.js",
  "js/core/save.js",
  "js/core/audio.js",
  "js/world/scene.js",
  "js/world/island.js",
  "js/core/grid-pathfinding.js",
  "js/world/building-models.js",
  "js/world/character-models.js",
  "js/world/siege-models.js",
  "js/world/troop-models.js",
  "js/world/world-build.js",
  "js/world/effects.js",
  "js/game/ui-hud.js",
  "js/game/guild-screens.js",
  "js/game/building-info.js",
  "js/game/placement-edit.js",
  "js/game/battle.js",
  "js/game/battle-troops.js",
  "js/game/battle-siege.js",
  "js/game/defense-ai.js",
  "js/game/achievements.js",
  "js/game/home-sim.js",
  "js/core/input-camera.js",
  "js/game/main-loop.js",
  "js/data/builder-capital.js",
  "js/game/expedition-engine.js",
  "js/game/expedition-screens.js",
  "js/game/builder-base.js",
  "js/game/guild-capital.js",
  "js/game/expedition-battle-ui.js",
  "js/game/story-multi.js",
  "js/game/polish3.js",
  "js/game/simple-ui.js",
  "js/game/pro-ui.js",
  "js/game/fix-ui.js",
  "js/game/phone-ui.js",
  "js/game/content-ui.js",
  "js/game/raid-ui.js",
  "js/game/festival-ui.js","js/game/final-ui.js","js/game/progression-ui.js","js/game/fantasy-ui.js",
  "js/core/pwa.js","js/core/miniapp.js",
  "js/game/boot.js"
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      /* addAll is all-or-nothing; cache individually so one missing optional
         file can never break offline support for the rest. */
      return Promise.all(PRECACHE.map(function (url) {
        return cache.add(url).catch(function () { /* optional asset */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE_VERSION ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* never cache third parties */

  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE_VERSION).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('index.html');
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
