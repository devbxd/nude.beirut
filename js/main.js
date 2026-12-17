(function () {
  'use strict';

  var ORDER_TO = '96170008455'; // owner's WhatsApp, receives every order
  var PRICE = 9;                 // USD per can, same for the three colors
  function usd(n) { return '$' + n; }

  /* ---------- light on the cans ---------- */
  function addShine(wrap, img) {
    var s = document.createElement('span');
    s.className = 'shine';
    var u = 'url("' + img.src + '")';
    s.style.webkitMaskImage = u;
    s.style.maskImage = u;
    wrap.appendChild(s);
  }
  document.querySelectorAll('.act__can img, .outro__cans img').forEach(function (img) {
    var w = document.createElement('span');
    w.className = 'can';
    img.parentNode.insertBefore(w, img);
    w.appendChild(img);
    addShine(w, img);
  });
  /* ---------- hero title drifts apart on scroll ---------- */
  var l1 = document.querySelector('.hero__l1');
  var l2 = document.querySelector('.hero__l2');

  /* ---------- range ---------- */
  var range = document.getElementById('range');
  var bg = document.getElementById('rangeBg');
  var num = document.getElementById('rangeNum');
  var cans = range.querySelectorAll('.range__can');
  var texts = range.querySelectorAll('.range__text');
  var colors = ['var(--g)', 'var(--p)', 'var(--b)'];
  var current = -1;

  function setRange(i) {
    if (i === current) return;
    current = i;
    bg.style.backgroundColor = colors[i];
    num.textContent = '0' + (i + 1);
    cans.forEach(function (c, k) {
      c.classList.toggle('is-on', k === i);
      c.classList.toggle('is-out', k < i);
    });
    texts.forEach(function (t, k) { t.classList.toggle('is-on', k === i); });
  }

  function onScroll() {
    var y = window.scrollY;
    var vh = window.innerHeight;
    if (y < vh * 1.2 && window.innerWidth > 760) {
      l1.style.transform = 'translateX(' + (-y * 0.25) + 'px)';
      l2.style.transform = 'translateX(' + (y * 0.25) + 'px)';
    }
    var r = range.getBoundingClientRect();
    var total = range.offsetHeight - vh;
    var prog = Math.min(Math.max(-r.top / total, 0), 0.999);
    setRange(Math.floor(prog * 3));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  var rv = document.querySelectorAll('.room, .act, .shelf, .outro__big, .outro__cans');
  rv.forEach(function (el) { el.classList.add('rv'); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  rv.forEach(function (el) { io.observe(el); });

  /* ---------- order ---------- */
  var form = document.getElementById('orderForm');
  var err = document.getElementById('orderErr');

  var sum = document.getElementById('orderSum');
  function updateSum() {
    var bits = [];
    form.querySelectorAll('.shelf__slot').forEach(function (s) {
      var v = parseInt(s.querySelector('output').value, 10);
      s.classList.toggle('has', v > 0);
      if (v > 0) bits.push(v + ' ' + s.dataset.k.toLowerCase());
    });
    var n = 0; form.querySelectorAll('.shelf__slot output').forEach(function (o) { n += parseInt(o.value, 10); });
    sum.textContent = bits.length ? 'Your order: ' + bits.join(', ') + '. Total ' + usd(n * PRICE) + '.' : 'Nothing yet.';
  }
  form.querySelectorAll('.shelf__slot').forEach(function (s) {
    var out = s.querySelector('output');
    var btn = s.querySelector('.shelf__can');
    btn.addEventListener('click', function () {
      out.value = Math.min(99, parseInt(out.value, 10) + 1);
      btn.classList.remove('hop'); void btn.offsetWidth; btn.classList.add('hop');
      err.textContent = ''; updateSum();
    });
    s.querySelector('.shelf__less').addEventListener('click', function () {
      out.value = Math.max(0, parseInt(out.value, 10) - 1); updateSum();
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var lines = [];
    var count = 0;
    form.querySelectorAll('output').forEach(function (o) {
      var v = parseInt(o.value, 10);
      if (v > 0) { lines.push('- ' + o.name + ': ' + v); count += v; }
    });

    var bad = [];
    form.querySelectorAll('.slip__line').forEach(function (l) { l.classList.remove('bad'); });
    if (!f.name.value.trim()) bad.push(f.name);
    if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) bad.push(f.email);
    if (f.phone.value.replace(/\D/g, '').length < 7) bad.push(f.phone);

    if (!count) { err.textContent = 'Tap a can first.'; return; }
    if (bad.length) {
      bad.forEach(function (i) { i.parentNode.classList.add('bad'); });
      err.textContent = 'Check your name, email and phone.';
      bad[0].focus();
      return;
    }
    err.textContent = '';

    var msg = 'New order - DAX Odor Eliminator 600 ml\n\n' +
      lines.join('\n') + '\nTotal: ' + count + ' can' + (count > 1 ? 's' : '') + ' x ' + usd(PRICE) + ' = ' + usd(count * PRICE) + '\n\n' +
      'Name: ' + f.name.value.trim() + '\n' +
      'Email: ' + f.email.value.trim() + '\n' +
      'Phone: ' + f.phone.value.trim() +
      (f.address.value.trim() ? '\nAddress: ' + f.address.value.trim() : '');

    window.open('https://wa.me/' + ORDER_TO + '?text=' + encodeURIComponent(msg), '_blank');
  });
})();
