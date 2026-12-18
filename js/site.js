/* Shop pages: cart in localStorage, add-to-cart buttons, cart and checkout, contact form. */
(function () {
  'use strict';

  var C = window.JOM;
  var PRICE = C.price;
  var PRODUCTS = {
    green: { name: 'Odor Eliminator Green', img: 'img/green.png' },
    pink:  { name: 'Odor Eliminator Pink',  img: 'img/pink.png' },
    blue:  { name: 'Odor Eliminator Blue',  img: 'img/blue.png' }
  };
  var ORDER = ['green', 'pink', 'blue'];

  function usd(n) { return '$' + n; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- cart ---------- */
  var KEY = 'jom-cart';
  function read() {
    try { var c = JSON.parse(localStorage.getItem(KEY)); return c && typeof c === 'object' ? c : {}; }
    catch (e) { return {}; }
  }
  function write(c) {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    paintCount();
  }
  function count(c) { c = c || read(); return ORDER.reduce(function (n, k) { return n + (c[k] || 0); }, 0); }
  function add(k) { var c = read(); c[k] = Math.min(99, (c[k] || 0) + 1); write(c); }
  function set(k, n) { var c = read(); if (n > 0) c[k] = Math.min(99, n); else delete c[k]; write(c); }
  function paintCount() { $$('.cart-n').forEach(function (el) { el.textContent = count(); }); }
  paintCount();
  window.addEventListener('storage', paintCount);

  $$('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () {
      add(b.dataset.add);
      b.textContent = 'Added ✓';
      b.classList.add('is-done');
      clearTimeout(b._t);
      b._t = setTimeout(function () { b.textContent = 'Add to cart'; b.classList.remove('is-done'); }, 1400);
    });
  });

  /* ---------- cart page ---------- */
  var list = $('#cartList');
  if (list) {
    var renderCart = function () {
      var c = read();
      var n = count(c);
      $('#cartEmpty').hidden = n > 0;
      $('#cartFull').hidden = n === 0;
      list.innerHTML = '';
      ORDER.forEach(function (k) {
        if (!c[k]) return;
        var p = PRODUCTS[k];
        var li = document.createElement('li');
        li.innerHTML =
          '<div class="items__pic"><img src="' + p.img + '" alt=""></div>' +
          '<div><p class="items__name">DAX ' + p.name + '</p><p class="items__meta">600 ml · ' + usd(PRICE) + '</p>' +
          '<div class="qty"><button type="button" data-d="-1" aria-label="One less">−</button><output>' + c[k] + '</output><button type="button" data-d="1" aria-label="One more">+</button></div></div>' +
          '<div class="items__right"><p class="items__sum">' + usd(c[k] * PRICE) + '</p><button type="button" class="items__rm">Remove</button></div>';
        $$('[data-d]', li).forEach(function (b) {
          b.addEventListener('click', function () { set(k, (read()[k] || 0) + parseInt(b.dataset.d, 10)); renderCart(); });
        });
        $('.items__rm', li).addEventListener('click', function () { set(k, 0); renderCart(); });
        list.appendChild(li);
      });
      $('#cartTotal').textContent = usd(n * PRICE);
    };
    renderCart();

    /* location */
    var pos = null;
    var locBtn = $('#locBtn');
    var locStatus = $('#locStatus');
    locBtn.addEventListener('click', function () {
      if (!navigator.geolocation) { locStatus.textContent = 'Location is not available on this device.'; return; }
      locStatus.className = 'loc__status';
      locStatus.textContent = 'Getting your location…';
      navigator.geolocation.getCurrentPosition(function (p) {
        pos = { lat: p.coords.latitude, lng: p.coords.longitude };
        locStatus.textContent = 'Location added ✓';
        locStatus.className = 'loc__status ok';
        locBtn.textContent = 'Update location';
      }, function () {
        locStatus.textContent = 'Location refused. The address is enough.';
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
    });

    /* checkout */
    var form = $('#checkout');
    var err = $('#checkoutErr');
    var sendBtn = $('#sendBtn');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var c = read();
      var n = count(c);
      $$('.field', form).forEach(function (l) { l.classList.remove('bad'); });
      var bad = [];
      if (!f.first.value.trim()) bad.push(f.first);
      if (!f.last.value.trim()) bad.push(f.last);
      if (f.phone.value.replace(/\D/g, '').length < 7) bad.push(f.phone);
      if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) bad.push(f.email);
      if (!f.address.value.trim()) bad.push(f.address);
      if (!n) { err.textContent = 'Your cart is empty.'; return; }
      if (bad.length) {
        bad.forEach(function (i) { i.parentNode.classList.add('bad'); });
        err.textContent = 'Please fill in the fields in red.';
        bad[0].focus();
        return;
      }
      err.textContent = '';

      var items = ORDER.filter(function (k) { return c[k]; }).map(function (k) {
        return { product: PRODUCTS[k].name, qty: c[k] };
      });
      var qty = {};
      ORDER.forEach(function (k) { if (c[k]) qty[k] = c[k]; });
      var order = {
        first_name: f.first.value.trim(),
        last_name: f.last.value.trim(),
        phone: f.phone.value.trim(),
        email: f.email.value.trim(),
        address: f.address.value.trim(),
        lat: pos ? pos.lat : null,
        lng: pos ? pos.lng : null,
        qty: qty,
        total: n * PRICE
      };

      var finish = function () {
        write({});
        $('#cartFull').hidden = true;
        $('#cartEmpty').hidden = true;
        $('#cartDone').hidden = false;
        window.scrollTo(0, 0);
      };

      // Backup: if the order cannot be saved, send it to the owner on WhatsApp so it is not lost.
      var viaWhatsApp = function () {
        var msg = 'New order\n\n' + items.map(function (i) { return '- ' + i.product + ' x ' + i.qty; }).join('\n') +
          '\nTotal: ' + usd(order.total) + '\n\n' + order.first_name + ' ' + order.last_name + '\n' + order.phone + '\n' + order.email + '\n' + order.address +
          (pos ? '\nhttps://maps.google.com/?q=' + pos.lat + ',' + pos.lng : '');
        location.href = 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg);
      };

      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending…';
      fetch('api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function () { finish(); })
        .catch(function (status) {
          sendBtn.disabled = false;
          sendBtn.textContent = 'Place order';
          if (status === 400) { err.textContent = 'Please check your details.'; return; }
          err.innerHTML = 'The order could not be saved. <a href="#" id="waBackup">Send it on WhatsApp instead</a>.';
          $('#waBackup').addEventListener('click', function (ev) { ev.preventDefault(); finish(); viaWhatsApp(); });
        });
    });
  }

  /* ---------- contact page ---------- */
  var cf = $('#contactForm');
  if (cf) {
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = cf.elements;
      $$('.field', cf).forEach(function (l) { l.classList.remove('bad'); });
      var bad = ['name', 'reach', 'message'].filter(function (k) { return !f[k].value.trim(); }).map(function (k) { return f[k]; });
      if (bad.length) {
        bad.forEach(function (i) { i.parentNode.classList.add('bad'); });
        $('#contactErr').textContent = 'Please fill in the three fields.';
        return;
      }
      $('#contactErr').textContent = '';
      var msg = 'Message from the website\n\nName: ' + f.name.value.trim() + '\nPhone or email: ' + f.reach.value.trim() + '\n\n' + f.message.value.trim();
      window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg), '_blank');
    });
  }
})();
