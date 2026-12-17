/* Shared by every page: products, cart (kept in localStorage), header count,
   add-to-cart buttons, product page, cart page, contact form. */
(function () {
  'use strict';

  var WHATSAPP = '96170008455';   // owner's WhatsApp, receives orders and messages
  var PRICE = 9;                  // USD per can, same for the three colors

  var PRODUCTS = {
    green: { name: 'Green', claim: 'Clean fresh air', ar: 'هواء منعش ونظيف', img: 'img/green.png', w: 298, h: 1082 },
    pink:  { name: 'Pink',  claim: 'Long lasting freshness', ar: 'انتعاش يدوم طويلاً', img: 'img/pink.png', w: 222, h: 884 },
    blue:  { name: 'Blue',  claim: 'Long lasting freshness', ar: 'انتعاش يدوم طويلاً', img: 'img/blue.png', w: 237, h: 863 }
  };
  var ORDER = ['green', 'pink', 'blue'];

  function usd(n) { return '$' + n; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- cart ---------- */
  var KEY = 'dax-cart';
  function read() {
    try { var c = JSON.parse(localStorage.getItem(KEY)); return c && typeof c === 'object' ? c : {}; }
    catch (e) { return {}; }
  }
  function write(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    paintCount(true);
  }
  function count(c) { c = c || read(); return ORDER.reduce(function (n, k) { return n + (c[k] || 0); }, 0); }
  function add(k, n) { var c = read(); c[k] = Math.min(99, (c[k] || 0) + (n || 1)); write(c); }
  function set(k, n) { var c = read(); if (n > 0) c[k] = Math.min(99, n); else delete c[k]; write(c); }

  function paintCount(bump) {
    var n = count();
    $$('.cart-n').forEach(function (el) {
      el.textContent = n;
      if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
  }
  paintCount(false);
  window.addEventListener('storage', function () { paintCount(false); });

  /* ---------- light on the cans ---------- */
  function shine(img) {
    var w = document.createElement('span');
    w.className = 'can';
    img.parentNode.insertBefore(w, img);
    w.appendChild(img);
    var s = document.createElement('span');
    s.className = 'shine';
    var u = 'url("' + img.src + '")';
    s.style.webkitMaskImage = u;
    s.style.maskImage = u;
    w.appendChild(s);
  }
  window.daxShine = shine;
  $$('img[data-shine]').forEach(shine);

  /* ---------- add-to-cart buttons ---------- */
  function wireAdd(root) {
    $$('[data-add]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var qtyEl = b.dataset.qty ? $(b.dataset.qty) : null;
        add(b.dataset.add, qtyEl ? parseInt(qtyEl.value, 10) || 1 : 1);
        var label = b.dataset.label || b.textContent;
        b.dataset.label = label;
        b.textContent = 'Added to cart';
        b.classList.add('is-done');
        clearTimeout(b._t);
        b._t = setTimeout(function () { b.textContent = label; b.classList.remove('is-done'); }, 1600);
      });
    });
  }
  wireAdd(document);

  /* ---------- reveal ---------- */
  var rv = $$('.room, .act, .outro__big, .outro__cans, .prod');
  rv.forEach(function (el) { el.classList.add('rv'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- cart page ---------- */
  var list = $('#cartList');
  if (list) {
    var empty = $('#cartEmpty');
    var full = $('#cartFull');
    var totalEl = $('#cartTotal');

    var renderCart = function () {
      var c = read();
      var n = count(c);
      empty.hidden = n > 0;
      full.hidden = n === 0;
      list.innerHTML = '';
      ORDER.forEach(function (k) {
        if (!c[k]) return;
        var p = PRODUCTS[k];
        var li = document.createElement('li');
        li.className = 'line line--' + k;
        li.innerHTML =
          '<a class="line__pic" href="products.html#' + k + '"><img src="' + p.img + '" alt=""></a>' +
          '<div class="line__name"><a href="products.html#' + k + '">' + p.name + '</a><span>600 ml · ' + usd(PRICE) + '</span></div>' +
          '<div class="line__qty"><button type="button" data-d="-1" aria-label="One less">−</button><output>' + c[k] + '</output><button type="button" data-d="1" aria-label="One more">+</button></div>' +
          '<div class="line__sum">' + usd(c[k] * PRICE) + '</div>' +
          '<button type="button" class="line__rm">Remove</button>';
        $$('[data-d]', li).forEach(function (b) {
          b.addEventListener('click', function () { set(k, (read()[k] || 0) + parseInt(b.dataset.d, 10)); renderCart(); });
        });
        $('.line__rm', li).addEventListener('click', function () { set(k, 0); renderCart(); });
        list.appendChild(li);
      });
      totalEl.textContent = usd(n * PRICE);
    };
    renderCart();

    var form = $('#checkout');
    var err = $('#checkoutErr');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var c = read();
      var n = count(c);
      var bad = [];
      $$('.slip__line', form).forEach(function (l) { l.classList.remove('bad'); });
      if (!f.name.value.trim()) bad.push(f.name);
      if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) bad.push(f.email);
      if (f.phone.value.replace(/\D/g, '').length < 7) bad.push(f.phone);
      if (!n) { err.textContent = 'Your cart is empty.'; return; }
      if (bad.length) {
        bad.forEach(function (i) { i.parentNode.classList.add('bad'); });
        err.textContent = 'Check your name, email and phone.';
        bad[0].focus();
        return;
      }
      err.textContent = '';
      var lines = ORDER.filter(function (k) { return c[k]; }).map(function (k) {
        return '- ' + PRODUCTS[k].name + ' x ' + c[k] + ' = ' + usd(c[k] * PRICE);
      });
      var msg = 'New order - DAX Odor Eliminator 600 ml\n\n' + lines.join('\n') +
        '\nTotal: ' + usd(n * PRICE) + '\n\n' +
        'Name: ' + f.name.value.trim() + '\n' +
        'Email: ' + f.email.value.trim() + '\n' +
        'Phone: ' + f.phone.value.trim() +
        (f.address.value.trim() ? '\nAddress: ' + f.address.value.trim() : '');
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank');
      write({});
      renderCart();
      $('#cartSent').hidden = false;
      empty.hidden = true;
    });
  }

  /* ---------- contact page ---------- */
  var cf = $('#contactForm');
  if (cf) {
    var cerr = $('#contactErr');
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = cf.elements;
      $$('.slip__line', cf).forEach(function (l) { l.classList.remove('bad'); });
      var bad = [];
      if (!f.name.value.trim()) bad.push(f.name);
      if (!f.reach.value.trim()) bad.push(f.reach);
      if (!f.message.value.trim()) bad.push(f.message);
      if (bad.length) {
        bad.forEach(function (i) { i.parentNode.classList.add('bad'); });
        cerr.textContent = 'Fill in the three lines.';
        bad[0].focus();
        return;
      }
      cerr.textContent = '';
      var msg = 'Message from the DAX website\n\n' +
        'Name: ' + f.name.value.trim() + '\n' +
        'Phone or email: ' + f.reach.value.trim() + '\n\n' +
        f.message.value.trim();
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank');
    });
  }
})();
