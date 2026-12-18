/* Nekova · diseño de recorrido (home y productos): animaciones al bajar, indicador "Seguí bajando" y compra. Sin dependencias. */
(function () {
  document.querySelectorAll('[data-nl]').forEach(function (root) {
    if (root.dataset.nlInitialized) return;
    root.dataset.nlInitialized = 'true';
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var $ = function (s, r) { return (r || root).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
    var hasIO = 'IntersectionObserver' in window;

    // aparecer al entrar en pantalla
    var rvs = $$('.nl-rv');
    if (hasIO && !reduce) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('nl-in'); io.unobserve(e.target); } }); }, { threshold: .15 });
      rvs.forEach(function (el) { io.observe(el); });
    } else rvs.forEach(function (el) { el.classList.add('nl-in'); });

    // contadores
    if (hasIO && !reduce) {
      var countIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          countIO.unobserve(e.target);
          var el = e.target, end = +el.dataset.nlCount, small = el.querySelector('small'), suf = el.dataset.nlSuffix || '';
          var tail = small ? small.outerHTML : '', t0 = performance.now(), dur = 1400;
          var step = function (t) { var p = Math.min(1, (t - t0) / dur), val = Math.round(end * (1 - Math.pow(1 - p, 3))); el.innerHTML = val + (p === 1 ? suf : '') + tail; if (p < 1) requestAnimationFrame(step); };
          requestAnimationFrame(step);
        });
      }, { threshold: .6 });
      $$('[data-nl-count]').forEach(function (el) { if (el.getBoundingClientRect().top > window.innerHeight) countIO.observe(el); });
    }

    // lo que está en el centro de la pantalla se resalta
    var centerIO = function (els, fn) { if (!hasIO) return; var o = new IntersectionObserver(function (es) { es.forEach(fn); }, { rootMargin: '-45% 0px -45% 0px' }); els.forEach(function (el) { o.observe(el); }); };
    centerIO($$('[data-nl-pain]'), function (e) { e.target.classList.toggle('nl-is-active', e.isIntersecting); });
    var steps = $$('[data-nl-step]'), imgs = $$('.nl-story-media img'), dots = $$('.nl-story-dots i');
    centerIO(steps, function (e) { if (!e.isIntersecting) return; var i = +e.target.dataset.nlStep; [steps, imgs, dots].forEach(function (l) { l.forEach(function (s, k) { s.classList.toggle('nl-on', k === i); }); }); });

    // frase que se pinta palabra por palabra
    var sayTexts = $$('[data-nl-say-text]'), sayWords = [];
    sayTexts.forEach(function (box) {
      var words = [];
      Array.prototype.slice.call(box.childNodes).forEach(function (n) {
        var hl = n.nodeType === 1;
        n.textContent.trim().split(/\s+/).filter(Boolean).forEach(function (w) { var s = document.createElement('span'); s.textContent = w + ' '; if (hl) s.className = 'nl-hl'; words.push(s); });
      });
      box.textContent = '';
      words.forEach(function (w) { box.appendChild(w); });
      sayWords.push({ section: box.closest('[data-nl-say]'), words: words });
    });

    // videos: solo cuando se ven
    if (hasIO) {
      var vio = new IntersectionObserver(function (es) { es.forEach(function (e) { var vd = e.target; if (e.isIntersecting && !reduce) { vd.preload = 'auto'; var pr = vd.play(); if (pr) pr.catch(function () {}); } else vd.pause(); }); }, { threshold: .4 });
      $$('[data-nl-autoplay]').forEach(function (vd) { vio.observe(vd); });
    }

    // indicador "Seguí bajando": se ve mientras una parte queda fija al bajar
    var hint = $('[data-nl-hint]');
    if (hint) document.body.appendChild(hint);
    var pinned = function () { return $$(mobile.matches ? '[data-nl-say]' : '[data-nl-say], [data-nl-hscroll].nl-is-pinned, [data-nl-chapters], .nl-story-grid'); };
    var hintTimer = null, lastY = window.scrollY, mobile = window.matchMedia('(max-width: 989px), (pointer: coarse)');

    // desplazamiento horizontal fijo (escritorio)
    var hs = $('[data-nl-hscroll]'), track = $('[data-nl-htrack]');
    var sizeH = function () {
      if (!hs || !track) return;
      var extra = track.scrollWidth - window.innerWidth;
      var pin = window.innerWidth >= 990 && extra > 40 && !reduce;
      hs.classList.toggle('nl-is-pinned', pin);
      if (pin) hs.style.setProperty('--h', (extra + window.innerHeight + 200) + 'px'); else hs.style.removeProperty('--h');
    };
    sizeH();
    window.addEventListener('resize', sizeH);

    var hero = $('[data-nl-hero]'), par = $('[data-nl-parallax]'), sticky = $('[data-nl-sticky]'), buy = $('[data-nl-buy]');
    var ticking = false;
    var onScroll = function () {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight, heroH = hero ? hero.offsetHeight : 0;
      if (par && !reduce && y < heroH) par.style.transform = 'translateY(' + (y * .12) + 'px)';
      sayWords.forEach(function (s) {
        if (!s.section) return;
        var r = s.section.getBoundingClientRect();
        var pr = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
        var n = reduce ? s.words.length : Math.round(pr * 1.35 * s.words.length + (r.top < vh * .5 ? 1 : 0));
        s.words.forEach(function (w, i) { w.classList.toggle('nl-on', i < n); });
      });
      if (hs && track) {
        if (hs.classList.contains('nl-is-pinned')) { var hr = hs.getBoundingClientRect(), hp = Math.min(1, Math.max(0, -hr.top / (hr.height - vh))); track.style.transform = 'translateX(' + (-hp * (track.scrollWidth - window.innerWidth)) + 'px)'; }
        else track.style.transform = '';
      }
      if (sticky) {
        var br = buy ? buy.getBoundingClientRect() : null, inBuy = br && br.top < vh * .85 && br.bottom > vh * .15;
        var show = y > heroH * .8 && !inBuy;
        sticky.classList.toggle('nl-on', show);
        sticky.setAttribute('aria-hidden', String(!show));
        var a = sticky.querySelector('a'); if (a) a.tabIndex = show ? 0 : -1;
      }
      if (hint) {
        var inPin = pinned().some(function (el) { var r = el.getBoundingClientRect(); return r.top < vh * .3 && r.bottom > vh * 1.15; });
        if (inPin && mobile.matches) {
          // en el celular se muestra apenas se entra a una parte fija
          hint.classList.add('nl-on');
        } else if (inPin) {
          // en la compu aparece si la persona se detiene un momento dentro de una parte fija
          if (Math.abs(y - lastY) > 2) { hint.classList.remove('nl-on'); clearTimeout(hintTimer); hintTimer = setTimeout(function () { hint.classList.add('nl-on'); }, 900); }
          else if (!hintTimer) hintTimer = setTimeout(function () { hint.classList.add('nl-on'); }, 900);
        } else { clearTimeout(hintTimer); hintTimer = null; hint.classList.remove('nl-on'); }
      }
      lastY = y;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    // ---------------- compra ----------------
    var form = $('[data-nl-form]'), dataEl = $('[data-nl-product]');
    if (!form || !dataEl) return;
    var P = JSON.parse(dataEl.textContent);
    var sample = P.money || '$ 12.345';
    var money = function (cents) { return sample.replace(/12[.,]?345/, Math.round(cents / 100).toLocaleString('es-AR')); };
    var inst = +root.dataset.nlInst, instMin = +root.dataset.nlInstMin, free = +root.dataset.nlFree;
    var unitsBox = $('[data-nl-units]', form), img = $('[data-nl-buy-img]'), xn = $('[data-nl-xn]'), qtyInput = $('[data-nl-qty]', form);
    var submit = $('[data-nl-submit]', form), label = $('[data-nl-submit-label]', form), errBox = $('[data-nl-error]', form);

    // packs con fecha de fin (promo del tema)
    var packEnd = new Date(root.dataset.nlPackEnd).getTime();
    if (root.dataset.nlPackEnd && !isNaN(packEnd) && Date.now() > packEnd) {
      $$('[data-nl-pack]', form).forEach(function (t) { t.hidden = true; var i = t.querySelector('input'); if (i.checked) { i.checked = false; form.querySelector('input[name="nl-tier"]').checked = true; } });
      if ($$('input[name="nl-tier"]', form).filter(function (i) { return !i.closest('[hidden]'); }).length < 2) { var fs = $('.nl-tiers', form); if (fs) fs.hidden = true; var qw = $('[data-nl-qty-wrap]', form); if (qw) qw.hidden = false; }
    }

    var tierInput = function () { return form.querySelector('input[name="nl-tier"]:checked'); };
    var count = function () { var t = tierInput(); if (t && !t.closest('[hidden]')) return +t.value; return qtyInput ? Math.max(1, Math.min(10, +qtyInput.value || 1)) : 1; };
    var eachPrice = function (variantPrice) { var t = tierInput(); return t && !t.closest('[hidden]') ? +t.dataset.nlEach : variantPrice; };
    var perUnit = P.options.length > 0;
    var valueAvailable = function (oi, label) { return P.variants.some(function (v) { return v.available && v.options[oi] === label; }); };
    var firstAvail = P.variants.filter(function (v) { return v.available; })[0] || P.variants[0];

    var optHTML = function (u) {
      return P.options.map(function (o, oi) {
        return '<fieldset class="nl-opt"><legend class="visually-hidden">' + o.name + '</legend><span class="nl-opt-label">' + o.name + '</span>' + o.values.map(function (val) {
          var ok = valueAvailable(oi, val.label), checked = firstAvail && firstAvail.options[oi] === val.label;
          return '<label class="' + (o.type === 'color' && val.hex ? 'nl-swatch' : 'nl-pill') + '" title="' + val.label + (ok ? '' : ' (sin stock)') + '"><input type="radio" name="u' + u + '-o' + oi + '" value="' + val.label + '"' + (checked ? ' checked' : '') + (ok ? '' : ' disabled') + ' aria-label="' + o.name + ': ' + val.label + (ok ? '' : ', sin stock') + '"><i' + (o.type === 'color' && val.hex ? ' style="--c:' + val.hex + '"' : '') + '>' + (o.type === 'color' && val.hex ? '' : val.label) + '</i></label>';
        }).join('') + '</fieldset>';
      }).join('');
    };
    var selected = function (u) { return P.options.map(function (o, oi) { var el = form.querySelector('input[name="u' + u + '-o' + oi + '"]:checked'); return el ? el.value : (firstAvail ? firstAvail.options[oi] : ''); }); };
    var variantFor = function (vals) { return P.variants.filter(function (v) { return v.options.every(function (x, i) { return x === vals[i]; }); })[0]; };
    var rows = function () { return perUnit ? count() : 1; };

    var renderUnits = function () {
      if (!perUnit) { unitsBox.innerHTML = ''; return; }
      var n = rows(), prev = [];
      for (var u = 0; u < n; u++) prev.push(P.options.map(function (o, oi) { var el = form.querySelector('input[name="u' + u + '-o' + oi + '"]:checked'); return el ? el.value : null; }));
      unitsBox.classList.toggle('nl-multi', n > 1);
      var html = '';
      for (var k = 0; k < n; k++) html += '<div class="nl-unit">' + (n > 1 ? '<span class="nl-unit-title">' + P.unitName + ' ' + (k + 1) + '<span data-nl-unit-sum="' + k + '"></span></span>' : '') + optHTML(k) + '</div>';
      unitsBox.innerHTML = html;
      prev.forEach(function (vals, u) { vals.forEach(function (val, oi) { if (val == null) return; var el = form.querySelector('input[name="u' + u + '-o' + oi + '"][value="' + CSS.escape(val) + '"]'); if (el && !el.disabled) el.checked = true; }); });
    };

    var update = function () {
      var n = count(), lines = [], ok = true;
      for (var u = 0; u < rows(); u++) {
        var vals = selected(u), v = perUnit ? variantFor(vals) : firstAvail;
        var sum = form.querySelector('[data-nl-unit-sum="' + u + '"]');
        if (sum) sum.innerHTML = vals.join(' · ') + (v && !v.available ? ' <b class="nl-unit-stock">· sin stock</b>' : '');
        if (!v || !v.available) ok = false;
        lines.push(v);
      }
      var unitPrice = lines[0] ? lines[0].price : 0, total = eachPrice(unitPrice) * n;
      submit.disabled = !ok;
      label.textContent = ok ? 'Agregar al carrito · ' + money(total) : 'Sin stock en esa combinación';
      var parts = [];
      if (inst > 0) parts.push(total >= instMin ? inst + ' cuotas sin interés de ' + money(Math.ceil(total / inst / 100) * 100) : inst + ' cuotas sin interés en compras desde ' + money(instMin));
      if (free > 0) parts.push(total >= free ? 'Envío gratis' : 'Envío gratis desde ' + money(free));
      $('[data-nl-cuotas]', form).textContent = parts.join(' · ');
      var first = perUnit ? P.options.map(function (o, oi) { return o.values.filter(function (x) { return x.label === selected(0)[oi]; })[0]; }).filter(function (x) { return x && x.img; })[0] : null;
      var src = (first && first.img) || P.image;
      if (img && src && img.getAttribute('src') !== src) { img.style.opacity = 0; setTimeout(function () { img.src = src; img.style.opacity = 1; }, 180); }
      if (xn) { xn.textContent = '×' + n; xn.classList.toggle('nl-on', n > 1); }
      var sp = $('[data-nl-sticky-price]'); if (sp) sp.textContent = money(total) + (n > 1 ? ' · ' + n + ' ' + P.unitPlural : '');
    };

    form.addEventListener('change', function (e) { if (e.target.name === 'nl-tier' || e.target === qtyInput) renderUnits(); update(); });
    $$('[data-nl-qty-step]', form).forEach(function (b) {
      b.addEventListener('click', function () { qtyInput.value = Math.max(1, Math.min(10, (+qtyInput.value || 1) + (+b.dataset.nlQtyStep))); renderUnits(); update(); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submit.disabled) return;
      var n = count(), ids = {};
      for (var u = 0; u < rows(); u++) { var v = perUnit ? variantFor(selected(u)) : firstAvail; if (v) ids[v.id] = (ids[v.id] || 0) + (perUnit ? 1 : n); }
      var items = Object.keys(ids).map(function (id) { return { id: +id, quantity: ids[id] }; });
      submit.disabled = true; errBox.hidden = true;
      fetch(root.dataset.nlAdd, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: items }) })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw d; return d; }); })
        .then(function () { window.location.href = root.dataset.nlCart; })
        .catch(function (d) { submit.disabled = false; errBox.textContent = (d && d.description) || 'No pudimos agregarlo al carrito. Probá de nuevo o escribinos por WhatsApp.'; errBox.hidden = false; });
    });
    renderUnits();
    update();
  });
})();
