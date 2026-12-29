/* ZATT storefront — bag, sizes, rail */
(function () {
  'use strict';
  var WA = '201024642637';
  var P = {
    brown:    { name: 'هودي سندريلا بني',      color: 'بني',      price: 600, cut: 'images/hoodie-brown.webp',    page: 'product-brown.html' },
    black:    { name: 'هودي سندريلا أسود',     color: 'أسود',     price: 600, cut: 'images/hoodie-black.webp',    page: 'product-black.html' },
    burgundy: { name: 'هودي سندريلا البرجندي', color: 'برجندي',   price: 600, cut: 'images/hoodie-burgundy.webp', page: 'product-burgundy.html' }
  };
  var KEY = 'zatt_bag_v2';

  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function write(b) {
    try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) {}
    paint();
  }
  function count() { return read().reduce(function (n, i) { return n + (i.qty || 1); }, 0); }
  function money(n) { return n.toLocaleString('ar-EG') + ' ج.م'; }

  function paint() {
    var n = count();
    document.querySelectorAll('[data-bag-count]').forEach(function (el) { el.textContent = n; });
  }

  function add(id, size) {
    var bag = read();
    var hit = bag.filter(function (i) { return i.id === id && i.size === size; })[0];
    if (hit) { hit.qty = (hit.qty || 1) + 1; } else { bag.push({ id: id, size: size, qty: 1 }); }
    write(bag);
  }

  /* ---- size chips + add buttons on cards ---- */
  document.querySelectorAll('[data-card]').forEach(function (card) {
    var id = card.getAttribute('data-card');
    var chips = card.querySelectorAll('.size');
    var btn = card.querySelector('.add');
    if (chips.length) { chips[0].setAttribute('aria-pressed', 'true'); }
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        chips.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        c.setAttribute('aria-pressed', 'true');
      });
    });
    if (btn) {
      btn.addEventListener('click', function () {
        var sel = card.querySelector('.size[aria-pressed="true"]');
        add(id, sel ? sel.textContent.trim() : 'L');
        var old = btn.getAttribute('data-label') || btn.textContent;
        btn.setAttribute('data-label', old);
        btn.textContent = 'أُضيف ✓';
        btn.classList.add('done');
        setTimeout(function () { btn.textContent = old; btn.classList.remove('done'); }, 1600);
      });
    }
  });

  /* ---- hanging rail selection ---- */
  document.querySelectorAll('[data-hang]').forEach(function (item) {
    item.addEventListener('click', function () {
      var row = item.parentNode;
      row.querySelectorAll('[data-hang]').forEach(function (o) { o.classList.remove('on'); });
      item.classList.add('on');
      var stage = document.querySelector('[data-stage]');
      if (stage) {
        var slide = stage.querySelector('[data-color="' + item.getAttribute('data-hang') + '"]');
        if (slide && slide.scrollIntoView) { slide.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }
      }
    });
  });

  /* ---- rail progress ticks ---- */
  var rail = document.querySelector('[data-rail]');
  if (rail) {
    var ticks = document.querySelectorAll('.ticks span');
    var upd = function () {
      var slides = rail.querySelectorAll('.slide');
      if (!slides.length) { return; }
      var mid = rail.scrollLeft + rail.clientWidth / 2;
      var best = 0, bd = 1e9;
      slides.forEach(function (s, i) {
        var c = s.offsetLeft + s.offsetWidth / 2;
        var d = Math.abs(c - mid);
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

  /* ---- pdp add ---- */
  var pdpBtn = document.querySelector('[data-pdp-add]');
  if (pdpBtn) {
    pdpBtn.addEventListener('click', function () {
      var id = pdpBtn.getAttribute('data-pdp-add');
      var sel = document.querySelector('[data-pdp-sizes] .size[aria-pressed="true"]');
      add(id, sel ? sel.textContent.trim() : 'L');
      pdpBtn.querySelector('.lab').textContent = 'أُضيف إلى الحقيبة ✓';
    });
    document.querySelectorAll('[data-pdp-sizes] .size').forEach(function (c) {
      c.addEventListener('click', function () {
        document.querySelectorAll('[data-pdp-sizes] .size').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        c.setAttribute('aria-pressed', 'true');
      });
    });
  }

  /* ---- bag page ---- */
  var bagBox = document.querySelector('[data-bag-list]');
  if (bagBox) {
    var bag = read();
    var total = 0;
    if (!bag.length) {
      bagBox.innerHTML = '<p class="empty">الحقيبة فاضية. اختاري لون من المجموعة.</p>';
    } else {
      bag.forEach(function (item, idx) {
        var p = P[item.id]; if (!p) { return; }
        var qty = item.qty || 1;
        total += p.price * qty;
        var el = document.createElement('div');
        el.className = 'bline';
        el.innerHTML = '<img src="' + p.cut + '" alt=""><div><p class="t">' + p.name + '</p>' +
          '<p class="s">مقاس ' + item.size + ' · ' + qty + ' قطعة</p></div>' +
          '<div><p class="p">' + money(p.price * qty) + '</p>' +
          '<button class="size" data-rm="' + idx + '" style="margin-top:6px">حذف</button></div>';
        bagBox.appendChild(el);
      });
      bagBox.querySelectorAll('[data-rm]').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = parseInt(b.getAttribute('data-rm'), 10);
          var cur = read(); cur.splice(i, 1); write(cur); location.reload();
        });
      });
    }
    var tEl = document.querySelector('[data-bag-total]');
    if (tEl) { tEl.textContent = money(total); }
    var wa = document.querySelector('[data-wa]');
    if (wa) {
      var lines = ['مرحبًا ZATT، عايزة أطلب:'];
      bag.forEach(function (item) {
        var p = P[item.id]; if (!p) { return; }
        lines.push('• ' + p.name + ' — مقاس ' + item.size + ' × ' + (item.qty || 1) + ' — ' + money(p.price * (item.qty || 1)));
      });
      if (total) { lines.push('الإجمالي: ' + money(total)); }
      wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      if (!bag.length) { wa.style.opacity = '.4'; wa.style.pointerEvents = 'none'; }
    }
  }

  paint();
})();
