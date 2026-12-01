/* Small delight layer for the one-question-at-a-time forms: toasts, sparkle bursts, confetti, haptics.
   Everything is skipped when the visitor prefers reduced motion. */
(function (g) {
  var reduce = g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS = ['#2ED3CC', '#7ff0ea', '#0A7C7A', '#c9f7f4', '#ffd166', '#ffffff'];
  var st = document.createElement('style');
  st.textContent =
    '.fx-toast{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translate(-50%,24px) scale(.96);opacity:0;background:#0b1f1e;color:#e9f4f2;padding:12px 20px;border-radius:999px;font:600 15px/1.3 Inter,system-ui,sans-serif;letter-spacing:-.01em;box-shadow:0 14px 34px -12px rgba(4,32,31,.55);z-index:50;transition:opacity .3s,transform .5s cubic-bezier(.16,1,.3,1);pointer-events:none;max-width:calc(100vw - 32px);text-align:center}' +
    '.fx-toast.on{opacity:1;transform:translate(-50%,0) scale(1)}' +
    '.fx-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}';
  document.head.appendChild(st);

  var toastEl = null, toastT = null;
  function toast(msg, ms) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'fx-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 2200);
  }
  function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms || 10); } catch (e) {} }

  /* one shared particle canvas */
  var cv = null, ctx = null, parts = [], raf = 0, dpr = 1;
  function ensure() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.className = 'fx-canvas'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv); ctx = cv.getContext('2d'); size();
    g.addEventListener('resize', size);
  }
  function size() { dpr = Math.min(g.devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
  function spawn(n, x, y, o) {
    o = o || {};
    for (var i = 0; i < n; i++) {
      var a = (o.angle != null ? o.angle : -Math.PI / 2) + (Math.random() - .5) * (o.spread || Math.PI * 2);
      var v = (o.power || 6) * (.45 + Math.random() * .75);
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.gravity != null ? o.gravity : .18,
        s: (o.size || 6) * (.6 + Math.random() * .8), r: Math.random() * 6.28, vr: (Math.random() - .5) * .35,
        c: COLORS[(Math.random() * COLORS.length) | 0], life: 0, max: (o.life || 70) * (.75 + Math.random() * .5), shape: o.dots ? 1 : (Math.random() < .5 ? 0 : 1) });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(function (p) { return p.life < p.max && p.y < innerHeight + 40; });
    parts.forEach(function (p) {
      p.life++; p.vy += p.g; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
      ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      if (p.shape) { ctx.beginPath(); ctx.arc(0, 0, p.s / 2, 0, 6.28); ctx.fill(); } else ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      ctx.restore();
    });
    ctx.globalAlpha = 1;
    raf = parts.length ? requestAnimationFrame(tick) : 0;
    if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
  }
  function burstAt(el) {
    if (reduce || !el) return; ensure();
    var r = el.getBoundingClientRect();
    spawn(16, r.left + Math.min(40, r.width / 2), r.top + r.height / 2, { power: 4.2, size: 6, life: 34, gravity: .08, dots: true });
  }
  function confetti() {
    if (reduce) return; ensure();
    var w = innerWidth, h = innerHeight;
    spawn(90, w * .15, h * .9, { angle: -Math.PI / 2.6, spread: .9, power: 15, size: 9, life: 150 });
    spawn(90, w * .85, h * .9, { angle: -Math.PI + Math.PI / 2.6, spread: .9, power: 15, size: 9, life: 150 });
    setTimeout(function () { spawn(70, w / 2, h * .35, { power: 9, size: 8, life: 120 }); }, 260);
    buzz([12, 40, 18]);
  }
  g.FX = { toast: toast, buzz: buzz, burstAt: burstAt, confetti: confetti, reduce: reduce };
})(window);
