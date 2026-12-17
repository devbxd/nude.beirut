(function () {
  'use strict';

  var ORDER_TO = '96170008455'; // owner's WhatsApp, receives every order

  /* ---------- light on the cans ---------- */
  function addShine(wrap, img) {
    var s = document.createElement('span');
    s.className = 'shine';
    var u = 'url("' + img.src + '")';
    s.style.webkitMaskImage = u;
    s.style.maskImage = u;
    wrap.appendChild(s);
  }
  document.querySelectorAll('.use__can img, .outro__cans img').forEach(function (img) {
    var w = document.createElement('span');
    w.className = 'can';
    img.parentNode.insertBefore(w, img);
    w.appendChild(img);
    addShine(w, img);
  });
  var heroCan = document.getElementById('heroCan');
  addShine(heroCan, heroCan.querySelector('img'));

  /* ---------- mist ---------- */
  var cv = document.getElementById('mist');
  var ctx = cv.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var parts = [];
  var running = false;

  function size() {
    var r = cv.getBoundingClientRect();
    cv.width = r.width * dpr;
    cv.height = r.height * dpr;
  }
  size();
  window.addEventListener('resize', size);

  function spray(n) {
    var c = heroCan.querySelector('img').getBoundingClientRect();
    var h = cv.getBoundingClientRect();
    var x = c.left - h.left + c.width * 0.53;
    var y = c.top - h.top + c.height * 0.085;
    for (var i = 0; i < n; i++) {
      var a = -0.55 + (Math.random() - 0.5) * 1.1;       // up and to the right
      var sp = 4 + Math.random() * 9;
      parts.push({
        x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: 2 + Math.random() * 6,
        g: 0.6 + Math.random() * 1.4,
        life: 0, max: 70 + Math.random() * 70
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function tick() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life++;
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.95; p.vy = p.vy * 0.95 - 0.02;
      p.r += p.g;
      var t = p.life / p.max;
      if (t >= 1) { parts.splice(i, 1); continue; }
      var al = (t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9) * 0.22;
      var gr = ctx.createRadialGradient(p.x * dpr, p.y * dpr, 0, p.x * dpr, p.y * dpr, p.r * dpr);
      gr.addColorStop(0, 'rgba(255,255,255,' + al + ')');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(p.x * dpr, p.y * dpr, p.r * dpr, 0, Math.PI * 2);
      ctx.fill();
    }
    if (parts.length) requestAnimationFrame(tick);
    else running = false;
  }

  var hint = document.querySelector('.hero__hint');
  heroCan.addEventListener('click', function () {
    var k = 0;
    var id = setInterval(function () { spray(14); if (++k > 9) clearInterval(id); }, 30);
    if (hint) hint.style.opacity = '0';
  });
  setTimeout(function () { var k = 0; var id = setInterval(function () { spray(12); if (++k > 7) clearInterval(id); }, 30); }, 900);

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
    if (y < vh * 1.2) {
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
  var rv = document.querySelectorAll('.rooms__list li, .use__steps li, .use__can, .shelf, .outro__big, .outro__cans');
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
    sum.textContent = bits.length ? 'Your order: ' + bits.join(', ') + '.' : 'Nothing yet.';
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
      lines.join('\n') + '\nTotal: ' + count + ' can' + (count > 1 ? 's' : '') + '\n\n' +
      'Name: ' + f.name.value.trim() + '\n' +
      'Email: ' + f.email.value.trim() + '\n' +
      'Phone: ' + f.phone.value.trim() +
      (f.address.value.trim() ? '\nAddress: ' + f.address.value.trim() : '');

    window.open('https://wa.me/' + ORDER_TO + '?text=' + encodeURIComponent(msg), '_blank');
  });
})();
