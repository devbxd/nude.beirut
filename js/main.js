/* Home page only: hero title drift and the pinned three-color scroll. */
(function () {
  'use strict';

  document.querySelectorAll('.act__can img, .outro__cans img').forEach(function (img) {
    if (window.daxShine) window.daxShine(img);
  });

  var l1 = document.querySelector('.hero__l1');
  var l2 = document.querySelector('.hero__l2');

  var range = document.getElementById('range');
  if (!range) return;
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
    if (l1 && y < vh * 1.2 && window.innerWidth > 760) {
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
})();
