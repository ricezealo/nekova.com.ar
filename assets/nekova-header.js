/* Mide el header, lo vuelve sólido al pasar el hero oscuro y lleva la franja de beneficios debajo del hero. Ver nekova-header.css. */
(function () {
  var root = document.documentElement, body = document.body;
  var header = document.querySelector('.section-header');
  // En el editor de Shopify, header y franja normales (uno debajo del otro): sin transparencia ni nada fijo encima del hero.
  if (window.Shopify && window.Shopify.designMode) body.classList.remove('nk-overlay');
  var overlay = body.classList.contains('nk-overlay');
  var hero = document.querySelector('.nl-hero');

  // franja de beneficios: en páginas con hero, justo debajo del hero
  var trust = document.querySelector('.nk-trust');
  var trustSection = trust ? trust.closest('.shopify-section') : null;
  // En el editor de Shopify no se mueve: el editor detecta otra sección adentro de la home y avisa "HTML con errores".
  var editor = window.Shopify && window.Shopify.designMode;
  if (overlay && trustSection) {
    if (hero && !editor) hero.insertAdjacentElement('afterend', trustSection);
    trustSection.classList.add('nk-trust-moved');
  }

  var measure = function () {
    var hh = header ? header.offsetHeight : 0;
    root.style.setProperty('--nk-header-h', hh + 'px');
    root.style.setProperty('--nk-topbar-h', hh + 'px');
  };
  var onScroll = function () {
    if (!overlay) return;
    var limit = hero ? hero.offsetTop + hero.offsetHeight - (header ? header.offsetHeight : 0) : 80;
    body.classList.toggle('nk-solid', window.scrollY > Math.max(10, limit));
  };

  measure();
  onScroll();
  window.addEventListener('resize', function () { measure(); onScroll(); });
  window.addEventListener('load', measure);
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
})();
