/* Orders page: owner enters the password, sees orders, accepts or refuses them. */
(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  var KEY = 'jom-admin';
  var key = sessionStorage.getItem(KEY) || '';
  var filter = 'new';
  var all = [];
  var LABEL = { new: 'New', accepted: 'Accepted', refused: 'Refused' };

  function api(method, data) {
    return fetch('api/orders', {
      method: method,
      headers: { 'Content-Type': 'application/json', 'x-admin-key': key },
      body: data ? JSON.stringify(data) : undefined
    }).then(function (r) {
      if (r.status === 401) { logout(); return Promise.reject('auth'); }
      return r.ok ? r.json() : Promise.reject(r.status);
    });
  }

  function show(logged) {
    $('#login').hidden = logged;
    $('#panel').hidden = !logged;
    $('#logout').hidden = !logged;
  }
  function logout() { key = ''; sessionStorage.removeItem(KEY); show(false); }

  function load() {
    return api('GET').then(function (d) { all = d.orders || []; show(true); render(); loadSettings(); });
  }

  /* ---------- delivery charge ---------- */
  var sf = $('#settings');
  var setMsg = $('#setMsg');
  function loadSettings() {
    fetch('api/settings', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (s) {
      sf.elements.delivery.value = typeof s.delivery === 'number' ? s.delivery : '';
    }).catch(function () {});
  }
  sf.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = sf.elements.delivery.value.trim();
    setMsg.className = 'setting__msg';
    setMsg.textContent = 'Saving…';
    fetch('api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-key': key },
      body: JSON.stringify({ delivery: v === '' ? null : Number(v) })
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (s) {
      setMsg.className = 'setting__msg ok';
      setMsg.textContent = s.delivery === null ? 'Saved: delivery is confirmed by phone.' : s.delivery === 0 ? 'Saved: free delivery.' : 'Saved: delivery is $' + s.delivery + '. Customers see it now.';
    }).catch(function (x) {
      setMsg.className = 'setting__msg bad';
      setMsg.textContent = x === 400 ? 'Enter a number between 0 and 1000.' : 'Could not save. Try again.';
    });
  });

  $('#login').addEventListener('submit', function (e) {
    e.preventDefault();
    key = e.target.elements.password.value;
    $('#loginErr').textContent = '';
    load().then(function () { sessionStorage.setItem(KEY, key); }).catch(function (x) {
      $('#loginErr').textContent = x === 'auth' ? 'Wrong password.' : 'The orders storage is not connected yet (see README).';
    });
  });
  $('#logout').addEventListener('click', logout);
  $('#refresh').addEventListener('click', function () { load().catch(function () {}); });

  $('#tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    filter = b.dataset.f;
    Array.prototype.forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); });
    render();
  });

  function render() {
    var counts = { new: 0, accepted: 0, refused: 0 };
    all.forEach(function (o) { counts[o.status] = (counts[o.status] || 0) + 1; });
    Array.prototype.forEach.call($('#tabs').children, function (b) {
      var f = b.dataset.f;
      b.textContent = (f === 'all' ? 'All' : LABEL[f]) + ' (' + (f === 'all' ? all.length : counts[f] || 0) + ')';
    });
    var rows = all.filter(function (o) { return filter === 'all' || o.status === filter; });
    $('#orders').innerHTML = rows.length ? rows.map(card).join('') : '<p class="box">No orders here.</p>';
  }

  function card(o) {
    var d = new Date(o.created_at);
    var when = d.toLocaleDateString('en-GB') + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    var items = (o.items || []).map(function (i) { return esc(i.qty) + ' × DAX ' + esc(i.product); }).join('<br>');
    var map = (o.lat != null && o.lng != null)
      ? '<a href="https://maps.google.com/?q=' + encodeURIComponent(o.lat + ',' + o.lng) + '" target="_blank" rel="noopener">Open the location on the map</a>' + (o.acc != null ? ' <span style="color:var(--mute)">(± ' + esc(o.acc) + ' m)</span>' : '')
      : '<span style="color:var(--mute)">No GPS location shared</span>';
    var st = o.status || 'new';
    var act = st === 'new'
      ? '<div class="order__act"><button class="btn btn--ok" data-id="' + esc(o.id) + '" data-s="accepted">Accept</button><button class="btn btn--no" data-id="' + esc(o.id) + '" data-s="refused">Refuse</button></div>'
      : '<div class="order__act"><button class="btn btn--ghost" data-id="' + esc(o.id) + '" data-s="new">Move back to new</button></div>';
    var phoneDigits = String(o.phone || '').replace(/\D/g, '');
    return '<article class="order">' +
      '<div>' +
        '<div class="order__head"><span class="order__name">' + esc(o.first_name) + ' ' + esc(o.last_name) + '</span>' +
        '<span class="badge badge--' + esc(st) + '">' + esc(LABEL[st] || st) + '</span><span class="order__date">' + when + '</span></div>' +
        '<div class="order__info">' +
          '<span>Phone: <a href="tel:' + esc(o.phone) + '">' + esc(o.phone) + '</a> · <a href="https://wa.me/' + phoneDigits + '" target="_blank" rel="noopener">WhatsApp</a></span>' +
          '<span>Email: <a href="mailto:' + esc(o.email) + '">' + esc(o.email) + '</a></span>' +
          '<span>Address: ' + esc(o.address) + '</span>' +
          '<span>' + map + '</span>' +
        '</div>' +
        '<p class="order__items">' + items + '</p>' +
        (o.delivery ? '<p class="order__items">Delivery $' + esc(o.delivery) + '</p>' : '') +
        '<p class="order__total">Total $' + esc(o.total) + '</p>' +
      '</div>' + act +
    '</article>';
  }

  $('#orders').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-id]');
    if (!b) return;
    b.disabled = true;
    api('POST', { id: b.dataset.id, status: b.dataset.s }).then(function () {
      all.forEach(function (o) { if (o.id === b.dataset.id) o.status = b.dataset.s; });
      render();
    }).catch(function () { b.disabled = false; alert('Could not update the order. Try again.'); });
  });

  if (key) load().catch(function () { show(false); }); else show(false);
})();
