/* Mide el header (y la franja de beneficios) y, en páginas con hero oscuro, lo vuelve sólido al pasar el hero. Ver nekova-header.css. */
(function () {
  var root = document.documentElement, body = document.body;
  var header = document.querySelector('.section-header');
  var trust = document.querySelector('.nk-trust');
  var trustSection = trust ? trust.closest('.shopify-section') : null;
  var overlay = body.classList.contains('nk-overlay');
  var hero = document.querySelector('.nl-hero');

  var measure = function () {
    var hh = header ? header.offsetHeight : 0;
    var th = trustSection ? trustSection.offsetHeight : 0;
    root.style.setProperty('--nk-header-h', hh + 'px');
    root.style.setProperty('--nk-topbar-h', (overlay ? hh + th : hh) + 'px');
  };
  var onScroll = function () {
    if (!overlay) return;
    var top = (header ? header.offsetHeight : 0) + (trustSection ? trustSection.offsetHeight : 0);
    var limit = hero ? hero.offsetTop + hero.offsetHeight - top : 80;
    body.classList.toggle('nk-solid', window.scrollY > Math.max(10, limit));
  };

  measure();
  onScroll();
  window.addEventListener('resize', function () { measure(); onScroll(); });
  window.addEventListener('load', measure);
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
})();
