/* Aoi Kingdom — PWA: offline cache registration + simple install pill.
   Safe everywhere: no-ops inside iframes (mini-app / Space embeds), on
   file://, and where service workers are unavailable. Relative paths only,
   so GitHub Pages subpaths (e.g. /3DAoi/) work unchanged. */
(function () {
  'use strict';
  var DISMISS_KEY = 'aoiInstallDismissedAt';
  var DISMISS_DAYS = 7;
  var deferredPrompt = null;

  function embedded() {
    try { return window.self !== window.top; } catch (e) { return true; }
  }
  function standalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }

  /* --- offline cache (register after load so it never competes with boot) --- */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' &&
        location.hostname !== '127.0.0.1') return;
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline is a bonus */ });
  }
  if (!embedded()) {
    if (document.readyState === 'complete') registerSW();
    else window.addEventListener('load', registerSW);
  }

  /* --- install pill: only when the browser offers install, once in a while --- */
  function recentlyDismissed() {
    try {
      var at = +localStorage.getItem(DISMISS_KEY) || 0;
      return Date.now() - at < DISMISS_DAYS * 864e5;
    } catch (e) { return false; }
  }
  function dismiss(pill) {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {}
    if (pill && pill.parentNode) pill.parentNode.removeChild(pill);
  }
  function showPill() {
    if (!deferredPrompt || standalone() || embedded() || recentlyDismissed()) return;
    if (document.getElementById('installPill')) return;
    var pill = document.createElement('div');
    pill.id = 'installPill';
    pill.setAttribute('role', 'dialog');
    pill.setAttribute('aria-label', 'Install Aoi Kingdom');
    pill.style.cssText = 'position:fixed;left:calc(env(safe-area-inset-left,0px) + 12px);' +
      'bottom:calc(env(safe-area-inset-bottom,0px) + 152px);z-index:58;display:flex;' +
      'align-items:center;gap:10px;max-width:min(92vw,340px);padding:10px 12px;' +
      'background:rgba(38,18,82,.94);border:1px solid rgba(255,210,28,.55);' +
      'border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.45);color:#fff;' +
      'font:700 14px/1.25 inherit';
    pill.innerHTML = '<span style="flex:1">📲 Install Aoi Kingdom<br>' +
      '<small style="font-weight:600;opacity:.82">Faster start, works offline</small></span>' +
      '<button id="installYes" style="min-height:48px;padding:0 16px;border-radius:12px;' +
      'background:#ffd21c;color:#3a2400;font-weight:900">Install</button>' +
      '<button id="installNo" aria-label="Not now" style="min-width:48px;min-height:48px;' +
      'border-radius:12px;background:rgba(255,255,255,.14);color:#fff;font-weight:900">✕</button>';
    document.body.appendChild(pill);
    document.getElementById('installNo').onclick = function () { dismiss(pill); };
    document.getElementById('installYes').onclick = function () {
      var prompt = deferredPrompt;
      deferredPrompt = null;
      dismiss(pill);
      if (prompt) prompt.prompt();
    };
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    /* Let the village + coach marks settle first; never cover first taps. */
    setTimeout(showPill, 6000);
  });
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    var pill = document.getElementById('installPill');
    if (pill) dismiss(pill);
  });

  window.AoiPwa = { standalone: standalone, embedded: embedded };
})();
