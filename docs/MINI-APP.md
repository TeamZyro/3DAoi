# Aoi Kingdom — Mini-App & PWA Readiness

The game is a static site (no build step, no server needed for single-player),
so it can ship three ways from the same files: GitHub Pages link, installable
PWA, or a mini-app / WebView wrapper (Telegram, Instagram, Android TWA, etc.).

## What is already in place

- [x] **Phone portrait first** — layout designed at 360×740 / 390×844, safe-area
      insets (`env(safe-area-inset-*)`), `viewport-fit=cover`, no page scroll/bounce
- [x] **Big touch targets** — primary buttons 48px+, ATTACK bottom-left /
      BUILD bottom-right in thumb reach, one-word English labels
- [x] **Installable PWA** — `manifest.webmanifest` (standalone, portrait,
      192/512 + maskable icons in `assets/icons/`), theme colour, Apple touch icon
- [x] **Offline cache** — `sw.js` precaches the app shell (HTML/CSS/JS/icons),
      network-first so online players always get the newest build, cache
      fallback offline; audio `.b64` files cache on demand only
- [x] **Install prompt** — `js/core/pwa.js` shows a small dismissible pill only
      when the browser offers install (6s after the offer, hidden for 7 days
      after dismissal, never inside an iframe/embed)
- [x] **Embed-safe** — service worker + install pill no-op inside iframes, so
      Space / mini-app WebViews are unaffected
- [x] **Relative paths everywhere** — works from a subpath such as
      `teamzyro.github.io/3DAoi/`, a custom domain root, or a local folder server
- [x] **Save safety** — progress in `localStorage` with a rotating backup key;
      a corrupt save falls back to the backup instead of wiping progress
- [x] **Performance budget** — home village ~186 draw calls, AUTO quality sheds
      resolution/effects before frame rate, hidden tab pauses, idle FPS cap
- [x] **Audio** — music/voice/SFX start only after a user gesture (autoplay
      rules), separate Sound/Music/Voice toggles, lazy/deferred SFX preload

## Before wrapping as a mini-app — checklist

- [ ] Serve over **HTTPS** (required for service worker + install; Pages already is)
- [ ] Test on a real mid-range Android phone: first load time, FPS in Settings,
      touch pan/pinch, long-press move, raid deploy bar at 360px width
- [ ] Decide the wrapper: Telegram Mini App (BotFather → Web App URL),
      Android TWA (Bubblewrap/PWABuilder from the Pages URL), or plain PWA link
- [ ] If Telegram: add `telegram-web-app.js` + `Telegram.WebApp.ready()/expand()`
      in a small adapter file — do not fork game code for it; keep the game
      playable without Telegram objects present
- [ ] Icons/screenshots for the store listing: reuse `assets/icons/icon-512.png`,
      capture portrait screenshots (home, raid, story map) on a phone
- [ ] Privacy note for the listing: progress is stored only on the device
      (`localStorage`), no accounts, no tracking, no network calls in single-player
- [ ] Bump `CACHE_VERSION` in `sw.js` when precached files change shape
      (new/renamed JS/CSS); run `python3 tools/check-pwa.py` before pushing
- [ ] Real multiplayer (clans, versus, capital) still needs a server —
      see `docs/MULTIPLAYER.md`; simulated systems stay labelled in-game

## Updating the offline cache list

`sw.js` precaches every CSS/JS file referenced by `index.html`. After adding
or renaming a script, add it to `PRECACHE` in `sw.js` (or regenerate the list
from `index.html`) and bump `CACHE_VERSION`. `tools/check-pwa.py` fails if
the list and `index.html` drift apart.
