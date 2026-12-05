/* Akash Singh — portfolio interactions. No dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Menu */
  var btn = $('.menu-btn'), nav = $('#nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  }

  /* Year */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* Reading progress (case studies) */
  var bar = $('.progress');
  if (bar) {
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* Reveal on scroll */
  var revealSel = '.rv-auto > *, .blk, .chapter, .panel, .state, .stats > div, .proof > div, .principle, .proj, .career li, figure.shot, .decision, .code, .next a';
  var revealEls = $$(revealSel);
  if ('IntersectionObserver' in window && !reduce) {
    revealEls.forEach(function (el) { el.classList.add('rv'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var sibs = en.target.parentElement ? Array.prototype.indexOf.call(en.target.parentElement.children, en.target) : 0;
          en.target.style.transitionDelay = Math.min(sibs, 5) * 70 + 'ms';
          en.target.classList.add('in'); io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* Count-up numbers */
  var counters = $$('[data-count]');
  var fmt = function (n, d) { return n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var runCount = function (el) {
    var to = parseFloat(el.getAttribute('data-count')), d = (el.getAttribute('data-count').split('.')[1] || '').length;
    var pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
    if (reduce) { el.textContent = pre + fmt(to, d) + suf; return; }
    var t0 = null, dur = 1400;
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + fmt(to * e, d) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); } }); }, { threshold: 0.4 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* Visible-only interval helper */
  var whenVisible = function (el, fn, ms) {
    var timer = null;
    var start = function () { if (!timer) { fn(); timer = setInterval(fn, ms); } };
    var stop = function () { clearInterval(timer); timer = null; };
    if (reduce) { fn(); return; }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (en) { en.isIntersecting ? start() : stop(); }); }).observe(el);
    } else start();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  };

  /* Hero status cycler */
  var status = $('.status');
  if (status) {
    var steps = [['idle', 'Submitted'], ['review', 'Validating…'], ['review', 'In review…'], ['ok', 'Approved']], si = 0;
    var tEl = $('.t', status);
    whenVisible(status, function () { var s = steps[si % steps.length]; status.setAttribute('data-s', s[0]); tEl.textContent = s[1]; si++; }, 1600);
  }

  /* Project chips cycling through real states */
  $$('[data-cycle]').forEach(function (chip) {
    var list = JSON.parse(chip.getAttribute('data-cycle')), i = 0, label = $('.v', chip);
    whenVisible(chip, function () { var s = list[i % list.length]; chip.setAttribute('data-s', s[0]); label.textContent = s[1]; i++; }, 1700);
  });
  $$('[data-tick]').forEach(function (el) {
    var a = parseInt(el.getAttribute('data-tick'), 10), n = a, v = $('.v', el);
    whenVisible(el, function () { v.textContent = n; n = n >= a + 6 ? a : n + 1; }, 2000);
  });

  /* Animated lifecycle flow */
  $$('.flow[data-animate]').forEach(function (flow) {
    var st = $$('.step', flow), k = 0;
    whenVisible(flow, function () {
      st.forEach(function (s, idx) { s.classList.toggle('done', idx < k); s.classList.toggle('on', idx === k); });
      k = (k + 1) % (st.length + 2);
    }, 900);
  });

  /* TOC active state */
  var links = $$('.toc a');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { links.forEach(function (l) { l.classList.remove('on'); }); var a = map[en.target.id]; if (a) a.classList.add('on'); } });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) tio.observe(el); });
  }

  /* Lightbox */
  var zoomables = $$('.cs-cover img, figure.shot img');
  if (zoomables.length) {
    var lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Enlarged image');
    lb.innerHTML = '<img alt=""><button type="button" aria-label="Close">×</button>';
    document.body.appendChild(lb);
    var lbImg = $('img', lb), lbBtn = $('button', lb), last = null;
    var close = function () { lb.classList.remove('open'); if (last) last.focus(); };
    zoomables.forEach(function (img) {
      img.setAttribute('tabindex', '0'); img.setAttribute('role', 'button');
      var open = function () { last = img; lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lb.classList.add('open'); lbBtn.focus(); };
      img.addEventListener('click', open);
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    lb.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('open')) close(); });
  }

  /* Hero canvas: lanes and checkpoints. Dots change state as they pass each checkpoint. */
  var cv = $('#lifecycle');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, lanes = [], checks = [], dots = [], mouse = { x: -9999, y: -9999 }, running = false, raf = 0;
    var css = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
    var col = {};
    var readColors = function () { col = { line: css('--line'), faint: css('--faint'), accent: css('--accent'), ok: css('--ok'), ink: css('--ink') }; };
    var layout = function () {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = W < 700 ? 7 : 11; lanes = [];
      var top = W < 700 ? 0.22 : 0.14;
      for (var i = 0; i < n; i++) lanes.push(H * (top + (0.92 - top) * i / (n - 1)));
      var cn = W < 700 ? 3 : 5; checks = [];
      for (var j = 0; j < cn; j++) checks.push(W * (0.18 + 0.7 * j / (cn - 1)));
      dots = [];
      var count = W < 700 ? 9 : 18;
      for (var k = 0; k < count; k++) dots.push(spawn(Math.random() * W));
    };
    var spawn = function (x) {
      return { lane: (Math.random() * lanes.length) | 0, x: x == null ? -20 : x, v: 0.35 + Math.random() * 0.55, stage: 0, pulse: 0 };
    };
    var bend = function (x, y) {
      var dx = x - mouse.x, dy = y - mouse.y, d2 = dx * dx + dy * dy;
      return y + (dy > 0 ? 1 : -1) * 22 * Math.exp(-d2 / 14000);
    };
    var draw = function () {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1; ctx.strokeStyle = col.line;
      lanes.forEach(function (ly) {
        ctx.beginPath();
        for (var x = 0; x <= W; x += 24) { var yy = bend(x, ly); x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
        ctx.stroke();
      });
      var names = W < 700 ? ['validate', 'review', 'approved'] : ['submit', 'validate', 'test', 'review', 'approved'];
      ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace'; ctx.textAlign = 'center';
      checks.forEach(function (cx, ci) {
        ctx.fillStyle = ci === checks.length - 1 ? col.ok : col.faint; ctx.globalAlpha = 0.9;
        ctx.fillText((names[ci] || '').toUpperCase(), cx, lanes[0] - 30); ctx.globalAlpha = 1;
        ctx.setLineDash([2, 6]); ctx.beginPath(); ctx.moveTo(cx, lanes[0] - 20); ctx.lineTo(cx, lanes[lanes.length - 1] + 20); ctx.stroke(); ctx.setLineDash([]);
        lanes.forEach(function (ly) {
          ctx.fillStyle = ci === checks.length - 1 ? col.ok : col.faint; ctx.globalAlpha = 0.35;
          ctx.beginPath(); ctx.arc(cx, bend(cx, ly), 2.2, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
        });
      });
      dots.forEach(function (d) {
        var y = bend(d.x, lanes[d.lane]);
        var c = d.stage === 0 ? col.faint : d.stage < checks.length ? col.accent : col.ok;
        if (d.pulse > 0) { ctx.globalAlpha = d.pulse * 0.35; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(d.x, y, 4 + (1 - d.pulse) * 14, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(d.x, y, d.stage >= checks.length ? 3.6 : 3, 0, 6.283); ctx.fill();
        // trailing tail
        ctx.globalAlpha = 0.25; ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d.x - 26, bend(d.x - 26, lanes[d.lane])); ctx.lineTo(d.x - 4, y); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1; ctx.strokeStyle = col.line;
      });
    };
    var tick = function () {
      dots.forEach(function (d, i) {
        d.x += d.v;
        if (d.pulse > 0) d.pulse -= 0.03;
        if (d.stage < checks.length && d.x >= checks[d.stage]) { d.stage++; d.pulse = 1; }
        if (d.x > W + 30) dots[i] = spawn();
      });
      draw();
      if (running) raf = requestAnimationFrame(tick);
    };
    var start = function () { if (!running && !reduce) { running = true; raf = requestAnimationFrame(tick); } };
    var stop = function () { running = false; cancelAnimationFrame(raf); };
    readColors(); layout();
    if (reduce) { dots.forEach(function (d) { while (d.stage < checks.length && d.x >= checks[d.stage]) d.stage++; }); draw(); }
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); draw(); }, 150); });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { readColors(); draw(); });
    var hero = cv.parentElement;
    hero.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (en) { en.isIntersecting ? start() : stop(); }); }).observe(hero);
    else start();
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }
})();
