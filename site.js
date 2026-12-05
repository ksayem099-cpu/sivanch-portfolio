/* ZinkLab — shared behaviour for interior pages */
(function () {
  "use strict";

  /* Blank-page guard: if a page has no content at all, show the 404 page. */
  document.addEventListener("DOMContentLoaded", function () {
    var main = document.querySelector("[data-page]");
    if (!main) return;
    var hasContent = main.textContent.trim().length > 0 ||
      main.querySelector("img, video, iframe, svg, canvas");
    if (!hasContent) window.location.replace("404.html");
  });

  /* Poster preview lightbox */
  var lb = document.getElementById("lb");
  if (!lb) return;

  var img = document.getElementById("lbImg");
  var cap = document.getElementById("lbCap");
  var box = document.getElementById("lbBox");

  function open(card) {
    var source = card.querySelector("img");
    if (!source) return;
    img.src = source.src;
    img.alt = source.alt;
    cap.textContent = card.getAttribute("data-title") || "";
    img.classList.remove("zoomed");
    img.style.transformOrigin = "50% 50%";
    lb.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function close() {
    lb.classList.remove("open");
    document.body.style.overflow = "";
    img.classList.remove("zoomed");
  }

  document.querySelectorAll(".slot.poster").forEach(function (card) {
    card.addEventListener("click", function () { open(card); });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(card);
      }
    });
  });

  var closeBtn = document.getElementById("lbX");
  if (closeBtn) closeBtn.addEventListener("click", close);
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  img.addEventListener("click", function () { img.classList.toggle("zoomed"); });
  img.addEventListener("mousemove", function (e) {
    if (!img.classList.contains("zoomed")) return;
    var r = img.getBoundingClientRect();
    img.style.transformOrigin =
      ((e.clientX - r.left) / r.width * 100) + "% " +
      ((e.clientY - r.top) / r.height * 100) + "%";
  });
})();

/* ZinkLab — header, dot-grid background, theme toggle and home-page cursor for websites.html and posters.html */
(function () {
  if (!document.getElementById('tDark')) return; /* only websites + posters have this header */
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return doc.getElementById(id); }

  /* ---------- theme ---------- */
  function setTheme(t) { root.setAttribute('data-theme', t); try { localStorage.setItem('zl-theme', t); } catch (e) {} }
  $('tDark').addEventListener('click', function () { setTheme('dark'); });
  $('tLight').addEventListener('click', function () { setTheme('light'); });

  /* ---------- menu ---------- */
  var mb = $('menuBtn'), mp = $('menuPanel');
  function menu(open) { mp.classList.toggle('open', open); mb.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  mb.addEventListener('click', function (e) { e.stopPropagation(); menu(!mp.classList.contains('open')); });
  mp.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  doc.addEventListener('click', function (e) { if (!mp.contains(e.target)) menu(false); });

  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  /* ---------- dot grid: drifts gently by itself, settles flat under the cursor ---------- */
  (function () {
    var cv = $('dotgrid'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), GAP = 28, W = 0, H = 0, dpr = 1, cols = 0, rows = 0, k = null;
    var mx = -9999, my = -9999, RAD = 150, color = 'rgba(93,245,154,.22)', rafG = 0, t0 = performance.now(), vis = true;
    function readColor() { var c = getComputedStyle(root).getPropertyValue('--dots').trim(); if (c) color = c; }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / GAP) + 2; rows = Math.ceil(H / GAP) + 2; k = new Float32Array(cols * rows);
    }
    function draw(now) {
      rafG = 0; var t = reduce ? 0 : (now - t0) / 1000, amp = reduce ? 0 : 5.5;
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = color; ctx.beginPath();
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var bx = c * GAP + GAP / 2, by = r * GAP + GAP / 2, i = r * cols + c;
        var dx = bx - mx, dy = by - my, near = (dx * dx + dy * dy) < RAD * RAD ? 1 : 0;
        k[i] += (near - k[i]) * 0.14;                       /* 1 = settled flat, 0 = free drift */
        var f = 1 - k[i];
        var x = bx + f * amp * Math.sin(t * 0.55 + bx * 0.011 + by * 0.017);
        var y = by + f * amp * Math.cos(t * 0.48 + by * 0.013 - bx * 0.009);
        ctx.moveTo(x + 1.15, y); ctx.arc(x, y, 1.15, 0, 6.2832);
      }
      ctx.fill();
      if (!reduce && vis) rafG = requestAnimationFrame(draw);
    }
    function start() { if (!rafG) rafG = requestAnimationFrame(draw); }
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; start(); }, { passive: true });
    window.addEventListener('mouseleave', function () { mx = my = -9999; });
    doc.addEventListener('mouseleave', function () { mx = my = -9999; });
    window.addEventListener('resize', function () { size(); start(); });
    doc.addEventListener('visibilitychange', function () { vis = !doc.hidden; if (vis) start(); });
    new MutationObserver(function () { readColor(); start(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    readColor(); size(); start();
  })();

})();

(function () {
  /* Cursor glow (same as home page) */
  var glow = document.createElement('div');
  glow.className = 'glow'; glow.id = 'glow'; glow.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(glow, document.body.firstChild);
  function moveGlow(x, y) { glow.style.setProperty('--mx', x + 'px'); glow.style.setProperty('--my', y + 'px'); glow.classList.add('on'); }
  window.addEventListener('mousemove', function (e) { moveGlow(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) moveGlow(t.clientX, t.clientY); }, { passive: true });
  document.addEventListener('mouseleave', function () { glow.classList.remove('on'); });

  /* Green ring + dot cursor (same as home page) */
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var root = document.createElement('div');
  root.className = 'cf'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<i class="cf-ring"></i><i class="cf-dot"></i>';
  document.body.appendChild(root);
  var ring = root.querySelector('.cf-ring'), dot = root.querySelector('.cf-dot');
  document.documentElement.classList.add('cf-on');
  var m = { x: -100, y: -100 }, d = { x: -100, y: -100 }, b = { x: -100, y: -100 }, first = true;
  window.addEventListener('mousemove', function (e) {
    m.x = e.clientX; m.y = e.clientY;
    if (first) { d.x = b.x = m.x; d.y = b.y = m.y; first = false; }
    root.classList.add('on');
  }, { passive: true });
  document.addEventListener('mouseleave', function () { root.classList.remove('on'); });
  document.addEventListener('mouseenter', function () { root.classList.add('on'); });
  document.addEventListener('mouseover', function (e) {
    ring.classList.toggle('hov', !!(e.target.closest && e.target.closest('a, button, img, input, textarea, select, label, .copyable, .l, .chip')));
  });
  (function loop() {
    d.x += (m.x - d.x) * 0.2; d.y += (m.y - d.y) * 0.2;
    b.x += (m.x - b.x) * 0.1; b.y += (m.y - b.y) * 0.1;
    dot.style.transform = 'translate3d(' + d.x.toFixed(1) + 'px,' + d.y.toFixed(1) + 'px,0)';
    ring.style.transform = 'translate3d(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) + 'px,0)';
    requestAnimationFrame(loop);
  })();
})();
