/*
 * Ripple Transition — Animacious
 * Source: https://animacious.com/ripple-transition
 * Original page-mode canvas ripple painter; adapted navigation, animation
 * scheduling, and reduced-motion handling for the Consciousness preview.
 */
(() => {
  'use strict';
  const key = 'consciousness-ripple-v1';
  const color = '#2082a6';
  const duration = 700;
  const destination = '/research/';
  const isDirectory = location.pathname === destination;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  let arrival = null;
  let guardTimer;
  let guardStyle;
  let overlay = null;
  let busy = false;

  function readArrival() {
    try {
      const data = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      if (data && data.path === destination && Number.isFinite(data.x) &&
          Number.isFinite(data.y) && data.x >= 0 && data.x <= 1 &&
          data.y >= 0 && data.y <= 1 && Math.abs(Date.now() - data.time) < 10000) {
        return data;
      }
    } catch (_) {}
    return null;
  }

  function clearGuard() {
    clearTimeout(guardTimer);
    if (guardStyle) {
      guardStyle.remove();
      guardStyle = null;
    }
  }

  // Before the destination body is painted, cover it with the same color.
  if (isDirectory) {
    arrival = readArrival();
    if (arrival && !reduced()) {
      guardStyle = document.createElement('style');
      guardStyle.textContent = 'html{background:' + color +
        '!important}html body{visibility:hidden}';
      document.head.appendChild(guardStyle);
      guardTimer = setTimeout(clearGuard, 1600);
    }
  }

  // Animacious page-mode ripple painter.
  function reach(w, h, x, y) {
    return Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y));
  }
  function paintWater(ctx, w, h, color, t, x, y, covering) {
    var far = reach(w, h, x, y), lam = Math.max(18, Math.min(w, h) * 0.06);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    var R = (far + lam * 4) * t;
    if (covering) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0, R - lam * 3), 0, Math.PI * 2);
      ctx.fill();
      for (var k = 0; k < 4; k++) {
        var r = R - lam * 3 + lam * (k + 0.6);
        if (r <= 0) continue;
        ctx.globalAlpha = 0.75 - k * 0.17;
        ctx.lineWidth = lam * (0.55 - k * 0.1);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(x, y, R, 0, Math.PI * 2, true);
      ctx.fill();
      for (var j = 0; j < 4; j++) {
        var q = R - lam * (j + 0.6);
        if (q <= 0) continue;
        ctx.globalAlpha = (0.7 - j * 0.16) * (1 - t * 0.5);
        ctx.lineWidth = lam * (0.5 - j * 0.09);
        ctx.beginPath();
        ctx.arc(x, y, q, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function removeOverlay() {
    if (overlay) overlay.remove();
    overlay = null;
  }

  function makeOverlay() {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;' +
      'z-index:2147483647;pointer-events:none;display:block';
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    document.body.appendChild(canvas);
    overlay = canvas;
    return { canvas, ctx };
  }

  function draw(surface, origin, progress, covering) {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    const { canvas, ctx } = surface;
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
    paintWater(ctx, w, h, color, progress, origin.x * w, origin.y * h, covering);
  }

  function animate(surface, origin, covering, done) {
    let start = null;
    let finished = false;
    let frame = 0;
    const finish = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(frame);
      clearTimeout(watchdog);
      done();
    };
    const watchdog = setTimeout(finish, duration + 400);
    const tick = (now) => {
      if (finished) return;
      if (start === null) start = now;
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = covering ? Math.pow(t, 1.6) : 1 - Math.pow(1 - t, 1.8);
      try {
        draw(surface, origin, eased, covering);
      } catch (_) {
        finish();
        return;
      }
      if (t < 1) frame = requestAnimationFrame(tick);
      else finish();
    };
    frame = requestAnimationFrame(tick);
  }

  function init() {
    if (document.body.dataset.rippleRole === 'incoming') {
      if (!arrival || reduced()) {
        clearGuard();
        return;
      }
      try {
        const surface = makeOverlay();
        if (!surface) { clearGuard(); return; }
        draw(surface, arrival, 0, false);
        clearGuard();
        animate(surface, arrival, false, removeOverlay);
      } catch (_) {
        clearGuard();
        removeOverlay();
      }
      return;
    }
    if (document.body.dataset.rippleRole !== 'outgoing') return;
    const link = document.querySelector('a[data-ripple-link]');
    if (!link) return;
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          reduced()) return;
      if (busy) { event.preventDefault(); return; }
      // Preserve normal navigation if session storage or canvas is unavailable.
      const rect = link.getBoundingClientRect();
      const x = event.detail === 0 ? rect.left + rect.width / 2 : event.clientX;
      const y = event.detail === 0 ? rect.top + rect.height / 2 : event.clientY;
      const origin = {
        path: destination,
        x: Math.max(0, Math.min(1, x / Math.max(1, innerWidth))),
        y: Math.max(0, Math.min(1, y / Math.max(1, innerHeight))),
        time: Date.now()
      };
      try {
        sessionStorage.setItem(key, JSON.stringify(origin));
        const surface = makeOverlay();
        if (!surface) { sessionStorage.removeItem(key); return; }
        draw(surface, origin, 0, true);
        event.preventDefault();
        busy = true;
        animate(surface, origin, true, () => {
          try { location.assign(link.href); }
          catch (_) { busy = false; removeOverlay(); }
        });
      } catch (_) {
        try { sessionStorage.removeItem(key); } catch (_) {}
        busy = false;
        removeOverlay();
      }
    });
    // Back/forward cache must not restore a painted transition over the title.
    addEventListener('pageshow', event => {
      if (event.persisted) {
        busy = false;
        removeOverlay();
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
