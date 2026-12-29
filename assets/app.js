/* ZATT storefront — motion, draggable rails, bag drawer, page transitions */
(function () {
  'use strict';

  var WA = '201024642637';
  var P = {
    brown:    { name: 'هودي سندريلا بني',      color: 'بني',    price: 600, cut: 'images/hoodie-brown.webp',    page: 'product-brown.html' },
    black:    { name: 'هودي سندريلا أسود',     color: 'أسود',   price: 600, cut: 'images/hoodie-black.webp',    page: 'product-black.html' },
    burgundy: { name: 'هودي سندريلا البرجندي', color: 'برجندي', price: 600, cut: 'images/hoodie-burgundy.webp', page: 'product-burgundy.html' }
  };
  var KEY = 'zatt_bag_v2';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- bag state ---------------- */
  var cache = null;
  function read() {
    if (cache) { return cache; }
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || '[]');
      cache = Array.isArray(v) ? v : [];
    } catch (e) { cache = []; }
    return cache;
  }
  function write(b) {
    cache = b;
    try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) {}
    paint(); renderBag(document.querySelector('[data-bag-list]')); renderBag(document.querySelector('[data-drawer-list]'));
  }
  function count() { return read().reduce(function (n, i) { return n + (i.qty || 1); }, 0); }
  function money(n) { return n.toLocaleString('ar-EG') + ' ج.م'; }
  function add(id, size) {
    var bag = read();
    var hit = bag.filter(function (i) { return i.id === id && i.size === size; })[0];
    if (hit) { hit.qty = (hit.qty || 1) + 1; } else { bag.push({ id: id, size: size, qty: 1 }); }
    write(bag);
  }

  function paint() {
    var n = count();
    var lookTotal = document.querySelector('[data-look-total]');
    if (lookTotal) {
      var bag = read(), sum = 0;
      bag.forEach(function (i) { var p = P[i.id]; if (p) { sum += p.price * (i.qty || 1); } });
      lookTotal.textContent = sum ? ('الإجمالي ' + money(sum)) : 'الإجمالي ٠ ج.م';
    }
    document.querySelectorAll('[data-bag-count]').forEach(function (el) {
      if (el.textContent !== String(n)) {
        el.textContent = n;
        el.classList.remove('bump');
        void el.offsetWidth;
        el.classList.add('bump');
      } else { el.textContent = n; }
    });
  }

  /* ---------------- bag lists (page + drawer) ---------------- */
  function waLink() {
    var bag = read(), total = 0, lines = ['مرحبًا ZATT، عايزة أطلب:'];
    bag.forEach(function (item) {
      var p = P[item.id]; if (!p) { return; }
      var q = item.qty || 1; total += p.price * q;
      lines.push('• ' + p.name + ' — مقاس ' + item.size + ' × ' + q + ' — ' + money(p.price * q));
    });
    if (total) { lines.push('الإجمالي: ' + money(total)); }
    return { href: 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), total: total, empty: !bag.length };
  }

  function renderBag(box) {
    if (!box) { return; }
    var bag = read(), total = 0;
    box.innerHTML = '';
    if (!bag.length) {
      box.innerHTML = '<p class="empty">الحقيبة فاضية. اختاري لون من المجموعة.</p>';
    } else {
      bag.forEach(function (item, idx) {
        var p = P[item.id]; if (!p) { return; }
        var q = item.qty || 1; total += p.price * q;
        var row = document.createElement('div');
        row.className = 'bline';
        row.innerHTML =
          '<img src="' + p.cut + '" alt="">' +
          '<div><p class="t">' + p.name + '</p>' +
          '<p class="s">مقاس ' + item.size + ' · ' + money(p.price) + '</p>' +
          '<div class="qty"><button data-q="-1" aria-label="أنقصي">−</button><b>' + q + '</b><button data-q="1" aria-label="زيدي">+</button></div></div>' +
          '<div><p class="p">' + money(p.price * q) + '</p>' +
          '<button class="rm" data-rm="' + idx + '">حذف</button></div>';
        box.appendChild(row);
      });
    }
    box.querySelectorAll('[data-rm]').forEach(function (b) {
      b.addEventListener('click', function () {
        var cur = read(); cur.splice(parseInt(b.getAttribute('data-rm'), 10), 1); write(cur);
      });
    });
    box.querySelectorAll('[data-q]').forEach(function (b) {
      b.addEventListener('click', function () {
        var cur = read(), i = parseInt(b.closest('.bline').querySelector('[data-rm]').getAttribute('data-rm'), 10);
        if (!cur[i]) { return; }
        cur[i].qty = (cur[i].qty || 1) + parseInt(b.getAttribute('data-q'), 10);
        if (cur[i].qty < 1) { cur.splice(i, 1); }
        write(cur);
      });
    });
    var t = box.parentNode.querySelector('[data-bag-total]');
    if (t) { t.textContent = money(total); }
    var w = box.parentNode.querySelector('[data-wa]') || document.querySelector('[data-wa]');
    if (w) {
      var info = waLink();
      w.href = info.href;
      w.classList.toggle('off', info.empty);
    }
  }

  /* ---------------- drawer ---------------- */
  function buildDrawer() {
    if (document.querySelector('.drawer')) { return; }
    var scrim = document.createElement('div'); scrim.className = 'drawer-scrim'; scrim.setAttribute('data-drawer-close', '');
    var d = document.createElement('aside');
    d.className = 'drawer'; d.setAttribute('aria-hidden', 'true'); d.setAttribute('aria-label', 'الحقيبة');
    d.innerHTML =
      '<header class="dh"><b>الحقيبة</b><button class="dx" data-drawer-close aria-label="إغلاق">×</button></header>' +
      '<div class="drawer-list" data-drawer-list></div>' +
      '<footer class="df"><div class="totals"><span>الإجمالي</span><span data-bag-total>٠ ج.م</span></div>' +
      '<a class="wa" data-wa href="https://wa.me/' + WA + '">تأكيد الطلب على واتساب</a>' +
      '<a class="dl" href="bag.html">صفحة الحقيبة</a></footer>';
    document.body.appendChild(scrim); document.body.appendChild(d);
    renderBag(d.querySelector('[data-drawer-list]'));
  }
  function openDrawer() {
    buildDrawer();
    if (toastEl) { toastEl.classList.remove('on'); }
    document.body.classList.add('drawer-open');
    var d = document.querySelector('.drawer'); if (d) { d.setAttribute('aria-hidden', 'false'); }
    renderBag(document.querySelector('[data-drawer-list]'));
  }
  function closeDrawer() {
    document.body.classList.remove('drawer-open');
    var d = document.querySelector('.drawer'); if (d) { d.setAttribute('aria-hidden', 'true'); }
  }
  function openBag() {
    try {
      openDrawer();
      var d = document.querySelector('.drawer');
      if (!d || !document.body.classList.contains('drawer-open')) { location.href = 'bag.html'; }
    } catch (e) {
      location.href = 'bag.html';
    }
  }
  document.addEventListener('click', function (e) {
    var op = e.target.closest('[data-bag-open]');
    if (op) { e.preventDefault(); openBag(); return; }
    if (e.target.closest('[data-drawer-close]')) { closeDrawer(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDrawer(); } });

  /* ---------------- toast + fly ---------------- */
  var toastEl, toastTimer;
  function toast(msg, label, fn) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; document.body.appendChild(toastEl); }
    toastEl.innerHTML = '<span>' + msg + '</span>';
    if (label) {
      var b = document.createElement('button'); b.textContent = label;
      b.addEventListener('click', function () { fn(); toastEl.classList.remove('on'); });
      toastEl.appendChild(b);
    }
    requestAnimationFrame(function () { toastEl.classList.add('on'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 4200);
  }
  function pulse(el) {
    if (!el || reduce) { return; }
    el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
  }
  function fly(fromEl, toEl) {
    if (!fromEl || !toEl || reduce) { return; }
    if (typeof Element === 'undefined' || !Element.prototype.animate) { pulse(toEl); return; }
    try { flyNow(fromEl, toEl); } catch (e) { pulse(toEl); }
  }
  function flyNow(fromEl, toEl) {
    var img = fromEl.tagName === 'IMG' ? fromEl : fromEl.querySelector('img');
    var a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    var g = document.createElement('div');
    g.className = 'fly';
    g.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px;' +
      'background-image:url(' + (img ? img.getAttribute('src') : '') + ')';
    document.body.appendChild(g);
    var dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    var dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    var an = g.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + (dx * 0.55) + 'px,' + (dy * 0.55 - 60) + 'px) scale(.5)', opacity: .85, offset: .55 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.06)', opacity: 0 }
    ], { duration: 640, easing: 'cubic-bezier(.4,0,.25,1)' });
    an.onfinish = function () { g.remove(); pulse(toEl); };
  }

  /* ---------------- add to bag with feedback ---------------- */
  function bagTarget() { return document.querySelector('.bar .bag') || document.querySelector('[data-bag-count]'); }
  function doAdd(id, size, btn, originEl, label, labEl) {
    add(id, size);
    /* the acknowledgement happens first and synchronously, so it is on screen
       before any animation, and it survives anything below failing */
    if (btn) {
      var face = labEl || btn;
      if (!face.getAttribute('data-label')) { face.setAttribute('data-label', face.textContent); }
      btn.classList.add('done');
      face.textContent = 'أُضيف ✓';
      clearTimeout(btn._t);
      btn._t = setTimeout(function () {
        btn.classList.remove('done');
        face.textContent = face.getAttribute('data-label');
      }, 1900);
    }
    try { toast((label ? label + ' — مقاس ' + size : 'تمت الإضافة للحقيبة'), 'اعرضي الحقيبة', openBag); } catch (e) {}
    try { fly(originEl, bagTarget()); } catch (e) {}
  }

  /* every add button: click on desktop, touchend on phones, never both */
  function bindAdd(btn, run) {
    var last = 0;
    function go(e) {
      var now = Date.now();
      if (now - last < 600) { return; }
      last = now;
      run(e);
    }
    btn.addEventListener('click', go);
    btn.addEventListener('touchend', function (e) {
      if (e.cancelable) { e.preventDefault(); }
      go(e);
    });
  }

  document.querySelectorAll('[data-card]').forEach(function (card) {
    var id = card.getAttribute('data-card');
    var chips = card.querySelectorAll('.size');
    var btn = card.querySelector('.add');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        chips.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        c.setAttribute('aria-pressed', 'true');
      });
    });
    if (btn) {
      bindAdd(btn, function () {
        var sel = card.querySelector('.size[aria-pressed="true"]');
        doAdd(id, sel ? sel.textContent.trim() : 'L', btn, card.querySelector('img'), P[id] ? P[id].name : '');
      });
    }
  });

  /* ---------------- pdp: drag across the garment to see the back ---------------- */
  var turn = document.querySelector('[data-turn]');
  if (turn) {
    var tf = turn.querySelector('.front'), tb = turn.querySelector('.back');
    var dirRTL = (getComputedStyle(document.documentElement).direction === 'rtl') ? -1 : 1;
    var tBack = false, tDown = false, tX = 0, tDx = 0, tMoved = false;
    tf.draggable = false; tb.draggable = false;
    function paint(p) {
      var inn = tBack ? tb : tf, out = tBack ? tf : tb;
      inn.style.opacity = p;
      out.style.opacity = 1 - p;
      inn.style.transform = 'translateX(' + (dirRTL * (1 - p) * 26) + 'px)';
      out.style.transform = 'translateX(' + (-dirRTL * p * 26) + 'px)';
    }
    function settle(flip) {
      if (flip) tBack = !tBack;
      turn.setAttribute('aria-pressed', tBack ? 'true' : 'false');
      tf.style.transform = ''; tb.style.transform = '';
      tf.style.opacity = tBack ? 0 : 1;
      tb.style.opacity = tBack ? 1 : 0;
      turn._t = setTimeout(function () { tf.style.transition = tb.style.transition = ''; }, 300);
    }
    turn.addEventListener('pointerdown', function (e) {
      tDown = true; tX = e.clientX; tDx = 0; tMoved = false;
      turn.classList.add('dragging');
      try { turn.setPointerCapture(e.pointerId); } catch (err) {}
    });
    turn.addEventListener('pointermove', function (e) {
      if (!tDown) return;
      tDx = e.clientX - tX;
      if (Math.abs(tDx) > 6) tMoved = true;
      paint(Math.min(1, Math.abs(tDx) / 90));
    });
    function release() {
      if (!tDown) return;
      tDown = false;
      turn.classList.remove('dragging');
      if (Math.abs(tDx) > 55) settle(true);
      else if (!tMoved) settle(true);
      else settle(false);
    }
    turn.addEventListener('pointerup', release);
    turn.addEventListener('pointercancel', function () { tDown = false; turn.classList.remove('dragging'); settle(false); });
    turn._toggle = function () { settle(true); };
    turn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); settle(true);
      }
    });
  }

  /* ---------------- pdp ---------------- */
  var pdpBtn = document.querySelector('[data-pdp-add]');
  if (pdpBtn) {
    document.querySelectorAll('[data-pdp-sizes] .size').forEach(function (c) {
      c.addEventListener('click', function () {
        document.querySelectorAll('[data-pdp-sizes] .size').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        c.setAttribute('aria-pressed', 'true');
      });
    });
    bindAdd(pdpBtn, function () {
      var id = pdpBtn.getAttribute('data-pdp-add');
      var sel = document.querySelector('[data-pdp-sizes] .size[aria-pressed="true"]');
      doAdd(id, sel ? sel.textContent.trim() : 'L', pdpBtn, document.querySelector('.pdp-media .main'), P[id] ? P[id].name : '', pdpBtn.querySelector('.lab'));
    });
  }

  /* ---------------- hanging rail selection ---------------- */
  document.querySelectorAll('[data-hang]').forEach(function (item) {
    item.addEventListener('click', function () {
      var row = item.parentNode;
      row.querySelectorAll('[data-hang]').forEach(function (o) { o.classList.remove('on'); });
      item.classList.add('on');
      var stage = document.querySelector('[data-stage]');
      if (stage) {
        var slide = stage.querySelector('[data-color="' + item.getAttribute('data-hang') + '"]');
        if (slide && slide.scrollIntoView) { slide.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); }
      }
    });
  });

  /* ---------------- rail: drag, momentum, snap ---------------- */
  var RTL_NEG = (function () {
    try {
      var d = document.createElement('div');
      d.style.cssText = 'position:absolute;left:-9999px;top:0;width:80px;height:8px;overflow:auto;direction:rtl';
      d.innerHTML = '<div style="width:400px;height:1px"></div>';
      document.body.appendChild(d);
      d.scrollLeft = -1;
      var neg = d.scrollLeft < 0;
      d.remove();
      return neg;
    } catch (e) { return true; }
  })();
  function rtlSign(el) {
    if (getComputedStyle(el).direction !== 'rtl') { return 1; }
    return RTL_NEG ? -1 : 1;
  }
  function snapPoints(el) {
    var kids = el.querySelectorAll('.slide, .piece');
    var pts = [], max = el.scrollWidth - el.clientWidth;
    var rtl = getComputedStyle(el).direction === 'rtl';
    var cr = el.getBoundingClientRect(), s = el.scrollLeft;
    kids.forEach(function (k) {
      var kr = k.getBoundingClientRect();
      var d = (kr.left - cr.left) - (el.clientWidth - kr.width) / 2;
      var abs = rtl ? (d - s) : (s + d);
      pts.push(Math.max(0, Math.min(max, abs)));
    });
    return pts;
  }
  function animateTo(el, target, sign, dur) {
    var start = Math.abs(el.scrollLeft), delta = target - start, t0 = performance.now();
    function step(t) {
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.scrollLeft = sign * (start + delta * e);
      if (p < 1) { requestAnimationFrame(step); }
    }
    requestAnimationFrame(step);
  }
  function dragify(el) {
    if (!el || el._drag) { return; }
    el._drag = true;
    el.setAttribute('tabindex', '0');

    var raf = 0, moved = false;

    /* velocity is measured on how far the rail has actually travelled, so the
       same code works whichever way the browser counts scrollLeft */
    function snapTo(vAbs) {
      var sign = rtlSign(el);
      var pts = snapPoints(el);
      var start = Math.abs(el.scrollLeft);
      var max = el.scrollWidth - el.clientWidth;
      var throwPx = Math.max(-500, Math.min(500, (vAbs || 0) * 210));
      var target = Math.max(0, Math.min(max, start + throwPx));
      var best = start;
      if (pts.length) {
        var aim = Math.abs(throwPx) < 40 ? start : target;
        best = pts.reduce(function (a, b) { return Math.abs(b - aim) < Math.abs(a - aim) ? b : a; }, pts[0]);
      } else if (Math.abs(throwPx) >= 40) {
        best = target;
      }
      el.style.scrollSnapType = 'none';
      animateTo(el, best, sign, Math.abs(throwPx) < 40 ? 300 : 480);
      setTimeout(function () { el.style.scrollSnapType = ''; }, 520);
    }

    /* ---- mouse: a mouse drag does not scroll a box, so we move it ourselves.
            The rail follows the pointer exactly, as it does under a finger. ---- */
    var down = false, startX = 0, startLeft = 0, lastT = 0, lastAbs = 0, vAbs = 0;
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) { return; }
      down = true; moved = false; vAbs = 0;
      startX = e.clientX; startLeft = el.scrollLeft;
      lastAbs = Math.abs(startLeft); lastT = performance.now();
      cancelAnimationFrame(raf);
      el.style.scrollSnapType = 'none';
      el.classList.add('grabbing');
    });
    el.addEventListener('pointermove', function (e) {
      if (!down) { return; }
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { moved = true; }
      el.scrollLeft = startLeft - dx;
      var now = performance.now(), dt = now - lastT, a = Math.abs(el.scrollLeft);
      if (dt > 0) { vAbs = (a - lastAbs) / dt; lastAbs = a; lastT = now; }
    });
    function mouseUp() {
      if (!down) { return; }
      down = false;
      el.classList.remove('grabbing');
      snapTo(vAbs);
      vAbs = 0;
    }
    el.addEventListener('pointerup', mouseUp);
    el.addEventListener('pointercancel', mouseUp);
    el.addEventListener('pointerleave', function () { if (down) { mouseUp(); } });

    /* ---- touch: the browser pans the rail natively (this is the part that works
            with no JavaScript at all). We only measure the throw and settle it. ---- */
    var touching = false, tX = 0, tLastT = 0, tLastAbs = 0, tV = 0;
    el.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { return; }
      touching = true; moved = false; tV = 0;
      tX = e.touches[0].clientX;
      tLastAbs = Math.abs(el.scrollLeft); tLastT = performance.now();
      cancelAnimationFrame(raf);
    }, { passive: true });
    el.addEventListener('touchmove', function (e) {
      if (!touching || e.touches.length !== 1) { return; }
      if (Math.abs(e.touches[0].clientX - tX) > 6) { moved = true; }
      var now = performance.now(), dt = now - tLastT, a = Math.abs(el.scrollLeft);
      if (dt > 0) { tV = (a - tLastAbs) / dt; tLastAbs = a; tLastT = now; }
    }, { passive: true });
    function touchEnd() {
      if (!touching) { return; }
      touching = false;
      snapTo(tV);
      tV = 0;
    }
    el.addEventListener('touchend', touchEnd);
    el.addEventListener('touchcancel', touchEnd);

    el.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
    el.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') { return; }
      e.preventDefault();
      var sign = rtlSign(el);
      var max = el.scrollWidth - el.clientWidth;
      var cur = Math.abs(el.scrollLeft);
      var step = Math.min(el.clientWidth * 0.7, 320);
      var next = Math.max(0, Math.min(max, cur + (e.key === 'ArrowRight' ? step : -step)));
      el.scrollLeft = sign * next;
    });
  }

  document.querySelectorAll('[data-rail], .bigrail-row').forEach(dragify);

  /* ticks + hang sync on the hero rail */
  var rail = document.querySelector('[data-rail]');
  if (rail) {
    var ticks = document.querySelectorAll('.ticks span');
    var upd = function () {
      var slides = rail.querySelectorAll('.slide');
      if (!slides.length) { return; }
      var cr = rail.getBoundingClientRect();
      var midX = cr.left + cr.width / 2;
      var best = 0, bd = 1e9;
      slides.forEach(function (s, i) {
        var r = s.getBoundingClientRect();
        var d = Math.abs((r.left + r.width / 2) - midX);
        if (d < bd) { bd = d; best = i; }
      });
      ticks.forEach(function (t, i) { t.classList.toggle('on', i === best); });
      var col = slides[best].getAttribute('data-color');
      document.querySelectorAll('[data-hang]').forEach(function (h) {
        h.classList.toggle('on', h.getAttribute('data-hang') === col);
      });
      document.querySelectorAll('[data-card]').forEach(function (c) {
        c.classList.toggle('active', c.getAttribute('data-card') === col);
      });
    };
    rail.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* ---------------- header behaviour ---------------- */
  var bar = document.querySelector('.bar');
  if (bar) {
    var lastY = window.pageYOffset, ticking = false;
    function onScroll() {
      var y = window.pageYOffset;
      bar.classList.toggle('scrolled', y > 8);
      if (y > 220 && y > lastY + 4) { bar.classList.add('hide'); }
      else if (y < lastY - 4 || y < 120) { bar.classList.remove('hide'); }
      lastY = y;
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
  }

  /* ---------------- reveals ---------------- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    document.querySelectorAll('.sec, .worn, .details, .railpage, .bagwrap, .foot').forEach(function (el) {
      el.classList.add('reveal'); io.observe(el);
    });
  }

  /* ---------------- page transitions ---------------- */
  function transitionTo(href, originEl) {
    if (reduce) { location.href = href; return; }
    var img = originEl ? originEl.querySelector('img') : null;
    var veil = document.createElement('div'); veil.className = 'veil';
    document.body.appendChild(veil);
    var art = null;
    if (img) {
      var r = img.getBoundingClientRect();
      art = document.createElement('img');
      art.src = img.getAttribute('src'); art.className = 'veil-art'; art.alt = '';
      art.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      document.body.appendChild(art);
    }
    requestAnimationFrame(function () {
      veil.classList.add('on');
      if (art) {
        var w = Math.min(window.innerWidth * 0.72, 460);
        var h = w * (art.naturalHeight && art.naturalWidth ? art.naturalHeight / art.naturalWidth : 1.4);
        art.style.left = (window.innerWidth - w) / 2 + 'px';
        art.style.top = Math.max(24, (window.innerHeight - h) / 2) + 'px';
        art.style.width = w + 'px';
        art.style.height = h + 'px';
      }
    });
    setTimeout(function () { location.href = href; }, 430);
  }
  document.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) { return; }
    var a = e.target.closest('a[data-transition], .tile, .piece');
    if (!a) { return; }
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || href.indexOf('http') === 0) { return; }
    if (e.defaultPrevented) { return; }
    e.preventDefault();
    transitionTo(href, a);
  });


  /* ---------------- product gallery: thumbs swap the card image ---------------- */
  (function () {
    var gal = document.querySelector('[data-gal]');
    if (!gal) { return; }
    var front = document.querySelector('.pdp-media .main.front');
    var back = document.querySelector('.pdp-media .main.back');
    var thumbs = [].slice.call(gal.querySelectorAll('[data-src]'));
    thumbs.forEach(function (b) {
      b.addEventListener('click', function () {
        var src = b.getAttribute('data-src');
        if (!front || !src) { return; }
        front.src = src;
        front.style.opacity = '1';
        if (back) { back.style.opacity = '0'; }
        var t = document.querySelector('[data-turn]');
        if (t) { t.classList.remove('flipped'); t.setAttribute('aria-pressed', 'false'); }
        thumbs.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      });
    });
    var vb = document.querySelectorAll('.views .vpill');
    [].forEach.call(vb, function (v) {
      v.addEventListener('click', function () {
        if (v.hasAttribute('data-see-back')) { return; }
        var t = document.querySelector('[data-turn]');
        if (t) { t.classList.remove('flipped'); }
        [].forEach.call(vb, function (o) { o.classList.toggle('on', o === v); });
      });
    });
  })();

  /* ---------------- look screen: view control, add-all, see-the-back ---------------- */
  (function () {
    var all = document.querySelector('[data-add-all]');
    if (all) {
      bindAdd(all, function () {
        var n = 0;
        [].forEach.call(document.querySelectorAll('.pieces [data-card]'), function (c) {
          var sel = c.querySelector('.size[aria-pressed="true"]');
          add(c.getAttribute('data-card'), sel ? sel.textContent.trim() : 'L');
          n++;
        });
        if (!all.getAttribute('data-label')) { all.setAttribute('data-label', all.textContent); }
        all.classList.add('done'); all.textContent = 'أُضيف ✓';
        clearTimeout(all._t);
        all._t = setTimeout(function () { all.classList.remove('done'); all.textContent = all.getAttribute('data-label'); }, 1900);
        try { toast('أضفتي ' + n + ' قطع للحقيبة', 'اعرضي الحقيبة', openBag); } catch (e) {}
      });
    }
    var sb = document.querySelector('[data-see-back]');
    if (sb) {
      sb.addEventListener('click', function () {
        var t = document.querySelector('[data-turn]');
        if (t && t._toggle) { t._toggle(); }
      });
    }
  })();

  /* ---------------- boot ---------------- */
  if (!reduce) { document.body.classList.add('page-enter'); }
  buildDrawer();
  paint();
  renderBag(document.querySelector('[data-bag-list]'));
})();

  /* ---------------- walking models ---------------- */
  (function () {
    var figs = [].slice.call(document.querySelectorAll('.fig'));
    if (!figs.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('on', e.isIntersecting); });
    }, { rootMargin: '120px' });
    figs.forEach(function (f) { io.observe(f); });
  })();

/* home rail: a tap focuses the garment, the pill under it is the only link */
(function () {
  var row = document.querySelector('[data-hrow]');
  if (!row) return;
  var items = [].slice.call(row.querySelectorAll('.hi'));
  function focus(el) {
    if (!el || el.classList.contains('big')) return;
    items.forEach(function (i) { i.classList.remove('big'); });
    el.classList.add('big');
  }
  items.forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.hpill')) return;
      e.preventDefault();
      focus(el);
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); focus(el); }
    });
  });
})();
