// Genera el diseño "recorrido animado" del tema a partir del prototipo (prototipos/sitio).
// Uso: node scripts/build-landing.mjs
// Escribe:
//   assets/nekova-landing.css               estilos (los de prototipos/sitio/sitio.css, con prefijo nl- y sin globales)
//   snippets/nekova-landing-content.liquid  contenido de cada producto (part: 'top' antes de la compra, 'bottom' después)
//   sections/nekova-home.liquid             la home
// Los textos de cada producto están en PRODUCTS (más abajo). Precios, stock y variantes salen de Shopify.
// La compra (sections/nekova-landing.liquid) y el comportamiento (assets/nekova-landing.js) se editan a mano.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const A = (f) => `{{ '${f}' | asset_url }}`;
const svg = (d, w = 24) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  car: '<path d="M5 16.5V12l2-5h10l2 5v4.5"/><path d="M4 12h16v4.5H4z"/><circle cx="8" cy="16.5" r="1.5"/><circle cx="16" cy="16.5" r="1.5"/>',
  screen: '<rect x="3.5" y="4.5" width="17" height="11" rx="1.5"/><path d="M9 19.5h6M12 15.5v4"/>',
  chair: '<path d="M7 4v9h10V4"/><path d="M6 13h12v2.5H6zM8 15.5V20M16 15.5V20"/>',
  shoe: '<path d="M3 16.5V9l4 1 3-3 3 4 6 2a3 3 0 012 3v.5z"/><path d="M3 19h18"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2-6 3 3v3M12 15l-1-5 3-2 3 4 2 1M11 10l-3 2-1 3"/>',
  stand: '<circle cx="12" cy="4.5" r="1.8"/><path d="M12 7v7M9 21l3-7 3 7M8 10h8"/>',
  flat: '<path d="M3 15h18"/><path d="M5 15c0-3 2-5 7-5s7 2 7 5"/><path d="M4 18h16"/>',
  moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
  turn: '<path d="M4 12a8 8 0 0113.7-5.6L20 9M20 4v5h-5"/><path d="M20 12a8 8 0 01-13.7 5.6L4 15M4 20v-5h5"/>',
  side: '<path d="M3 17h18M5 17v-4a3 3 0 013-3h3l3 3h5a2 2 0 012 2v2"/><circle cx="7" cy="7" r="2"/>',
  fold: '<path d="M4 8h16v8H4z"/><path d="M12 8v8M8 8c0-2 8-2 8 0"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>',
  chat: '<path d="M20 11.5a7.5 7.5 0 01-10.9 6.7L4.5 19.5l1.3-4.2A7.5 7.5 0 1120 11.5z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};

// ---------------- productos (textos del prototipo) ----------------
const PRODUCTS = {
  almohadon: {
    handle: 'almohadon-ergonomico-nekova', name: 'Almohadón Ergonómico Nekova', short: 'Almohadón', cat: 'Para sentarte',
    h1: ['Tu silla de siempre.', '*Mucho más', '*cómoda.'],
    lead: 'Espuma viscoelástica con ranura en U y funda con cierre. Lo ponés en la silla de la oficina, del comedor o en el auto, y listo.',
    image: 'product-media-cojin-ortopedico-01.jpg', stageFit: 'contain',
    tags: ['Espuma viscoelástica', 'Ranura en U', 'Funda con cierre'],
    homePhrase: 'Comodidad para tus horas sentado.', homeChecks: ['Espuma viscoelástica que recupera su forma', 'Ranura en U que deja libre la zona del coxis', 'Funda transpirable con cierre'],
    pain: { title: 'Horas sentado, *y la silla no ayuda.', items: [
      ['clock', 'Al rato de sentarte', 'ya estás buscando cómo acomodarte.', 'Te corrés para adelante, para atrás, cruzás las piernas…'],
      ['car', 'Manejás un buen rato', 'y bajás del auto incómodo.', 'El asiento se siente cada vez más duro.'],
      ['screen', 'Pasás el día frente a la pantalla', 'y la silla se hace eterna.', 'Home office, oficina o gaming.'],
      ['chair', 'La silla del comedor o de la oficina', 'no está pensada para tantas horas.', 'Y cambiarla sale caro.'] ] },
    say: ['No hace falta cambiar la silla.', 'Hace falta sumarle apoyo.'],
    story: { title: 'Tres detalles que *se sienten', steps: [
      ['product-media-cojin-ortopedico-real-05.jpg', 'Ranura en U', 'El corte de atrás deja libre la zona del coxis, y los laterales elevados envuelven la cadera para que te sientes parejo.', ['Laterales elevados', 'Frente en arco']],
      ['product-media-cojin-ortopedico-real-04.jpg', 'Funda con cierre', 'Malla transpirable que se saca en un minuto para lavarla.', ['Lavable', 'Transpirable']],
      ['product-media-cojin-ortopedico-real-03.jpg', 'Espuma viscoelástica', 'Debajo de la funda, la espuma se adapta a tu forma cuando te sentás y, cuando te levantás, vuelve sola a su lugar en unos segundos.', ['Recupera su forma en 3 a 5 s', 'Hasta 170 kg']] ] },
    stats: [[170, '', 'kg', 'Peso máximo que soporta'], [48, '×38', '', 'Centímetros de asiento (12 de alto)'], [10, '', 'días', 'Para devolverlo si no te convence'], [6, '', 'meses', 'De garantía por fallas de fábrica']],
    places: { eyebrow: 'Donde lo lleves', title: 'Una silla dura, *cualquier silla.', items: [
      ['product-media-cojin-ortopedico-real-uso-01.jpg', 'Frente a la compu', 'Home office, estudio o gaming.'],
      ['product-media-cojin-ortopedico-momento-auto.jpg', 'En el auto', 'Viajes largos y el día a día.'],
      ['product-media-cojin-ortopedico-momento-casa.jpg', 'En el comedor', 'La sobremesa, sin apuro.'],
      ['product-media-cojin-ortopedico-real-uso-02.jpg', 'En banquetas', 'Los laterales te dan apoyo aunque la silla sea simple.'],
      ['product-media-cojin-ortopedico-momento-silla-ruedas.jpg', 'En la silla de ruedas', 'Más comodidad para las horas sentado.'],
      ['product-media-cojin-ortopedico-momento-colectivo.jpg', 'En el trabajo', 'Choferes, guardias, cajeros: horas en el mismo asiento.'] ] },
    living: { eyebrow: 'En casa y en el auto', title: 'Tu sillón, *más cómodo.', lead: 'Para ver una película, el partido o la novela sin estar acomodándote a cada rato. Y también en la silla de ruedas, la del comedor o el auto: lo apoyás y te sentás.',
      points: ['Lo ponés y lo sacás en un segundo', 'Los laterales te mantienen en tu lugar', 'Funda con cierre, se saca para lavarla'],
      images: [['product-media-cojin-ortopedico-sillon-antes-despues.jpg', 'Un hombre en el sillón sin el almohadón y con el almohadón', 985], ['product-media-cojin-ortopedico-sillon-tele.jpg', 'Una mujer mirando la tele sentada en el sillón sobre el almohadón', 985], ['product-media-cojin-ortopedico-uso-sillas.jpg', 'Una pareja mayor sentada sobre el almohadón, él en silla de ruedas y ella en una silla, y el almohadón en distintos asientos', 985], ['product-media-cojin-ortopedico-uso-auto.jpg', 'Una pareja en el auto, ella sentada sobre el almohadón, y el almohadón en distintos asientos', 1125]] },
    real: { lead: 'Lo grabamos nosotros, en casa, con el mismo almohadón que te llega. Sin modelos ni efectos.', items: [
      ['v', 'cojin-real-silla.mp4', 'cojin-real-silla-poster.jpg', 'Lo apoyás y te sentás'], ['v', 'cojin-real-espuma.mp4', 'cojin-real-espuma-poster.jpg', 'La espuma vuelve a su forma'], ['v', 'cojin-real-funda.mp4', 'cojin-real-funda-poster.jpg', 'Funda con cierre'] ] },
    math: { title: 'Más cómodo, *sin cambiar la silla.', rows: [['Silla ergonómica nueva', 'desde $ 300.000', 100], ['Almohadón Nekova', '{{ nl_price | money_without_trailing_zeros }}', 22]], note: 'Precio de referencia de una silla ergonómica nueva en tiendas de Argentina. Puede variar.' },
    vs: { them: 'Común', rows: [['Vuelve a su forma', 'no'], ['Deja libre la zona del coxis', 'no'], ['Laterales que envuelven la cadera', 'no'], ['Funda lavable con cierre', 'no'], ['10 días para devolverlo', 'no']] },
    faq: [['¿Sirve para cualquier silla?', 'Sí: silla de escritorio, de comedor, banqueta, auto o silla de ruedas. Mide 48 × 38 × 12 cm; medí tu asiento antes de comprar.'], ['¿Se aplana con el uso?', 'La espuma viscoelástica se adapta cuando te sentás y recupera su forma en 3 a 5 segundos cuando te levantás.'], ['¿Cómo se lava?', 'La funda tiene cierre: la sacás y la lavás por separado. La espuma no se lava.'], ['¿Cuánto tarda el envío?', 'Despachamos en el día si comprás antes de las 13:00hs en días hábiles. Llega por Correo Argentino en 2 a 5 días hábiles, con número de seguimiento.'], ['¿Y si no me convence?', 'Tenés 10 días desde la compra para devolverlo, completo y en perfecto estado. Además tiene 6 meses de garantía por fallas de fábrica.']],
    final: ['Sentate cómodo.', 'Todos los días.'],
  },
  plantillas: {
    handle: 'plantillas-multitalle', name: 'Plantillas Nekova Confort', short: 'Plantillas', cat: 'Para caminar',
    h1: ['Tus zapatillas de siempre.', '*Cada paso,', '*más cómodo.'],
    lead: 'Espuma PU que amortigua, talón en U y capa textil transpirable. Multi-talle: las recortás a tu número.',
    priceNote: 'el par · 2 pares a $ 15.000 c/u · 3 o más a $ 12.000 c/u', image: 'product-media-plantillas-00.jpg', stageFit: 'contain',
    tags: ['Espuma PU', 'Talón en U', 'Multi-talle recortable'],
    homePhrase: 'Comodidad en cada paso.', homeChecks: ['Espuma PU que vuelve a su forma', 'Multi-talle: 35 al 40 y 41 al 46', 'Negro, gris y naranja'], homeNote: 'el par · desde $ 12.000 llevando 3',
    pain: { title: 'Mucho tiempo de pie, *y se nota.', items: [
      ['stand', 'Pasás muchas horas parado', 'y al final del día querés sacarte las zapatillas.', 'En el trabajo, en el local, en la cocina.'],
      ['walk', 'Caminás mucho', 'y la plantilla de siempre ya no amortigua.', 'Ida y vuelta, mandados, paseos.'],
      ['flat', 'La plantilla original', 'ya está aplastada y gastada.', 'Con el uso pierde la forma.'],
      ['shoe', 'No querés cambiar de zapatillas', 'solo que se sientan más cómodas.', 'Las de siempre, con un cambio adentro.'] ] },
    say: ['No hace falta cambiar las zapatillas.', 'Cambiá lo que va adentro.'],
    story: { title: 'Lo que tienen *por dentro', steps: [
      ['product-media-plantillas-real-05.jpg', 'Espuma PU', 'Amortigua cada paso y vuelve a su forma. Las doblás, las retorcés y quedan como nuevas.', ['Flexibles', 'Vuelven a su forma']],
      ['product-media-plantillas-real-06.jpg', 'Talón en U', 'Contiene el talón para una pisada más estable, y los relieves acompañan la planta.', ['Pisada estable', 'Relieves']],
      ['product-media-plantillas-real-04.jpg', 'Capa textil y zonas perforadas', 'Arriba, una tela suave que toca tu pie. Abajo, espuma perforada para que circule el aire.', ['Transpirables', 'Unisex']] ] },
    stats: [[3, '', 'colores', 'Negro, gris y naranja'], [2, '', 'rangos', 'De talle: 35 al 40 y 41 al 46'], [10, '', 'días', 'Para devolverlas sin usar ni recortar'], [6, '', 'meses', 'De garantía por fallas de fábrica']],
    places: { eyebrow: 'Tu talle, a tu medida', title: 'Elegí, recortá, *y listo.', numbered: true, items: [
      ['product-media-plantillas-10.jpg', 'Elegí tu rango', '35 al 40 o 41 al 46, según el número que calzás.'],
      ['product-media-plantillas-real-uso-04.jpg', 'Usá tu plantilla de molde', 'Apoyá la plantilla de tu calzado sobre la nueva: las medidas cambian según la marca.'],
      ['product-media-plantillas-real-01.jpg', 'Recortá por el borde', 'Con una tijera, seguí la forma de tu plantilla para que queden iguales.'],
      ['product-media-plantillas-real-uso-03.jpg', 'A tus zapatillas', 'Si tu calzado tiene plantilla, sacala antes de colocar la nueva.'] ] },
    real: { lead: 'Lo grabamos nosotros, con las mismas plantillas que te enviamos. Sin efectos ni modelos.', items: [
      ['v', 'plantillas-real-flex.mp4', 'plantillas-real-flex-poster.jpg', 'Se doblan y vuelven'], ['v', 'plantillas-real-base.mp4', 'plantillas-real-base-poster.jpg', 'Base perforada'], ['v', 'plantillas-real-paneo.mp4', 'plantillas-real-paneo-poster.jpg', 'Los colores, en persona'] ] },
    vs: { them: 'Común', rows: [['Espuma PU que vuelve a su forma', 'a veces'], ['Talón en U', 'no'], ['Zonas perforadas transpirables', 'a veces'], ['Multi-talle recortable', 'no']] },
    faq: [['¿Qué talle elijo?', 'Si calzás del 35 al 40, el rango 35 al 40; si calzás del 41 al 46, el 41 al 46. Después las recortás usando de molde la plantilla de tu calzado.'], ['¿Cómo las recorto?', 'Apoyá la plantilla que trae tu calzado encima, marcá el contorno y recortá con una tijera. Si no tenés la original, cortá un poco por fuera de la línea de tu número, probalas y ajustá de a poco.'], ['¿Hay descuento llevando más de un par?', 'Sí: 2 pares a $ 15.000 cada uno y 3 o más a $ 12.000 cada uno. Podés combinar colores y talles.'], ['¿Cómo se limpian?', 'A mano, con agua tibia y jabón neutro. Dejalas secar a la sombra.'], ['¿Puedo devolverlas?', 'Sí, dentro de los 10 días desde la compra, sin usar, sin recortar y en su envase. Si tienen una falla de fábrica, te las cambiamos.']],
    final: ['Cada paso,', 'más cómodo.'],
  },
  somnia: {
    handle: 'almohada-nekova-somnia', name: 'Almohada Nekova Somnia', short: 'Somnia', cat: 'Para dormir',
    h1: ['Una zona para', '*cada forma', '*de dormir.'],
    lead: 'Espuma viscoelástica con contorno de mariposa: apoyo para la cabeza y el cuello, de costado o boca arriba.',
    image: 'product-media-almohada-vida-02.jpg', stageFit: 'photo', homeImage: 'product-media-almohada-01.jpg',
    tags: ['Espuma viscoelástica', 'Contorno mariposa', 'Funda lavable'],
    homePhrase: 'Descanso cómodo, en cualquier postura.', homeChecks: ['Espuma viscoelástica que se adapta', 'De costado o boca arriba', 'Funda con cierre y lavable'],
    pain: { title: 'Te acostás cansado, *y la almohada no acompaña.', items: [
      ['turn', 'Das vueltas', 'buscando la posición.', 'De un lado, del otro, boca arriba…'],
      ['side', 'Dormís de costado', 'y no sabés dónde poner el brazo.', 'Terminás abajo de la almohada.'],
      ['fold', 'Doblás la almohada en dos', 'para que te quede más alta.', 'Y a la mitad de la noche se aplasta.'],
      ['moon', 'Cambiás de postura', 'y tenés que volver a acomodarte.', 'Cada vez que te das vuelta.'] ] },
    say: ['No tenés que elegir cómo dormir.', 'La almohada se adapta.'],
    story: { title: 'Forma de *mariposa', steps: [
      ['product-media-almohada-02.jpg', 'Hueco central', 'Recibe la cabeza para un apoyo más estable cuando dormís boca arriba.', ['Boca arriba', 'Apoyo para el cuello'], 'contain'],
      ['product-media-almohada-vida-01.jpg', 'Alas laterales', 'Para dormir de costado, con lugar para el hombro. Los recortes dejan espacio para apoyar el brazo.', ['De costado', 'Lugar para el brazo']],
      ['product-media-almohada-detalle-espuma.jpg', 'Espuma viscoelástica', 'Se adapta a tu forma y recupera la suya. La funda se saca con un cierre para lavarla.', ['Funda con cierre', 'Lavable']] ] },
    stats: [[65, '', 'cm', 'De largo, por 37,9 de ancho'], [13, ',3', 'cm', 'De alto'], [10, '', 'días', 'Para devolverla si no te convence'], [6, '', 'meses', 'De garantía por fallas de fábrica']],
    places: { eyebrow: 'Para cada postura', title: 'Pensada para cómo *dormís.', items: [
      ['product-media-almohada-vida-01.jpg', 'De costado', 'Las alas laterales acompañan la cabeza y el hombro.'],
      ['product-media-almohada-vida-02.jpg', 'Boca arriba', 'El hueco central recibe la cabeza.'],
      ['product-media-almohada-vida-03.jpg', 'Cuando te das vuelta', 'La forma de mariposa te acompaña en cada cambio de posición.'],
      ['product-media-almohada-detalle-enrollada.jpg', 'Llega al vacío', 'Enrollada y compacta: al abrirla recupera su forma.'] ] },
    real: { lead: 'Así llega a tu casa: enrollada y al vacío. La abrís y recupera su forma.', wide: true, items: [
      ['v', 'almohada.mp4', 'product-media-almohada-poster.jpg', 'Así llega'], ['i', 'product-media-almohada-detalle-enrollada.jpg', '', 'Enrollada y al vacío'], ['i', 'product-media-almohada-detalle-espuma.jpg', '', 'Núcleo de espuma'] ] },
    vs: { them: 'Común', rows: [['Espuma que recupera su forma', 'a veces'], ['Hueco central para la cabeza', 'no'], ['Zonas para costado y boca arriba', 'no'], ['Lugar para apoyar el brazo', 'no'], ['Funda extraíble y lavable', 'a veces']] },
    faq: [['¿Qué medidas tiene?', 'Mide 65 × 37,9 cm y 13,3 cm de alto.'], ['¿Para qué posición sirve?', 'Para dormir de costado o boca arriba: tiene una zona pensada para cada postura y un hueco central para la cabeza.'], ['¿Cómo llega?', 'Enrollada y envasada al vacío. Al abrirla recupera su forma; dejala unas horas antes de usarla para que se expanda del todo.'], ['¿Cómo se limpia?', 'La funda tiene cierre: sacala y lavala por separado. La espuma no se lava; si hace falta, ventilala.'], ['¿Tiene olor al abrirla?', 'Como toda espuma nueva, al principio puede tener un olor leve. Dejala ventilar unas horas y se va.']],
    final: ['Dormí más cómodo.', 'Desde esta noche.'],
  },
};

// ---------------- piezas (mismas que el prototipo) ----------------
const hl = (t) => t.replace(/\*(.+)$/, '<span class="hl">$1</span>');
const say = (a, b) => `<section class="say" data-say aria-label="${a} ${b}"><div class="say-pin"><div class="wrap"><p data-say-text aria-hidden="true">${a} <span>${b}</span></p></div></div></section>`;
const statsGrid = (stats) => `<div class="stats-grid">${stats.map(([n, suf, unit, label], i) => `<div class="stat rv" style="--d:${i * .1}s"><b data-count="${n}"${suf ? ` data-suffix="${suf}"` : ''}>${n}${suf}${unit ? `<small>${unit}</small>` : ''}</b><span>${label}</span></div>`).join('')}</div>`;
const steps = () => `<section class="steps on-dark"><div class="wrap"><div class="head rv"><span class="eyebrow">Cómo es comprar</span><h2 class="sec-title">Simple, de punta a punta.</h2></div>
<ol class="steps-list"><li class="rv"><b>Pagás seguro</b><p>Tarjeta, débito o Mercado Pago{% if nl_inst > 0 %}, hasta {{ nl_inst }} cuotas sin interés{% endif %}.</p></li><li class="rv" style="--d:.12s"><b>Lo despachamos</b><p>En el día si comprás antes de las 13:00hs, en días hábiles.</p></li><li class="rv" style="--d:.24s"><b>Te llega</b><p>Por Correo Argentino en 2 a 5 días hábiles, con seguimiento.</p></li><li class="rv" style="--d:.36s"><b>Lo probás</b><p>Si no te convence, tenés 10 días para devolverlo.</p></li></ol></div></section>`;
const waBtn = (cls) => `{% if nl_wa != blank %}<a class="btn wa ${cls}" href="https://wa.me/{{ nl_wa }}?text={{ settings.nekova_whatsapp_message | default: 'Hola Nekova, tengo una consulta.' | url_encode }}" target="_blank" rel="noopener">${svg(IC.chat, 20)}Escribinos por WhatsApp</a>{% endif %}`;
const faq = (items, title = 'Lo que nos *preguntan.', id = '') => `<section class="faq"${id ? ` id="${id}"` : ''}><div class="wrap faq-grid"><div class="rv"><span class="eyebrow">Preguntas frecuentes</span><h2 class="sec-title">${hl(title)}</h2>${waBtn('wa--desk')}</div>
<div class="rv" style="--d:.1s">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}${waBtn('wa--mob')}</div></div></section>`;
const final = ([a, b], href, label) => `<section class="final"><div class="wrap rv"><h2>${a}<em>${b}</em></h2><a class="btn btn--white" href="${href}">${label}</a></div></section>`;
const real = (r, title = 'Así es *de verdad.') => `<section class="real on-dark" id="nl-verdad"><div class="wrap"><div class="split-head rv"><div><span class="eyebrow">Sin filtros</span><h2 class="sec-title">${hl(title)}</h2></div><p class="sec-lead">${r.lead}</p></div>
${(() => { const clip = ([k, f, poster, cap], i) => k === 'v' ? `<figure class="clip rv" style="--d:${i * .1}s"><span class="rec">Real</span><video src="${A(f)}" poster="${A(poster)}" muted loop playsinline preload="none" data-autoplay aria-label="${cap}"></video><figcaption>${cap}</figcaption></figure>` : `<figure class="clip rv" style="--d:${i * .1}s"><img src="${A(f)}" alt="${cap}" loading="lazy" width="900" height="1125"><figcaption>${cap}</figcaption></figure>`;
  return r.wide ? `<div class="real-grid wide">${clip(r.items[0], 0)}<div class="side">${r.items.slice(1).map((x, i) => clip(x, i + 1)).join('')}</div></div>` : `<div class="real-grid">${r.items.map(clip).join('')}</div>`; })()}</div></section>`;
const hint = `<div class="hint" data-hint aria-hidden="true"><span>Seguí bajando</span>${svg('<path d="M6 9l6 6 6-6"/>', 18)}</div>`;

// Liquid común: precio, cuotas, WhatsApp
const liquidVars = `{%- liquid
  assign nl_variant = product.selected_or_first_available_variant
  assign nl_price = nl_variant.price
  assign nl_compare = nl_variant.compare_at_price | default: 0
  assign nl_inst = settings.nekova_installments_count | default: 0
  assign nl_inst_min = settings.nekova_installments_min | default: 0 | times: 100
  assign nl_free = settings.nekova_free_shipping_threshold | default: 0 | times: 100
  assign nl_wa = settings.nekova_whatsapp | remove: ' ' | remove: '+' | remove: '-' | remove: '(' | remove: ')' | remove: '.'
-%}`;
const priceNote = (p) => p.priceNote || `{%- if nl_inst > 0 and nl_price >= nl_inst_min -%}{%- assign nl_cuota = nl_price | times: 1.0 | divided_by: nl_inst | divided_by: 100 | ceil | times: 100 -%}{{ nl_inst }} cuotas sin interés de {{ nl_cuota | money_without_trailing_zeros }}{%- endif -%}{%- if nl_free > 0 and nl_price >= nl_free %} · Envío gratis a todo el país{% endif -%}`;

const productTop = (key) => {
  const p = PRODUCTS[key];
  const stageImg = p.stageFit === 'photo'
    ? `<div class="stage stage--photo" data-stage><div class="stage-ring" aria-hidden="true"></div><div class="stage-disc"><img src="${A(p.image)}" alt="${p.name}" width="900" height="1125" data-parallax fetchpriority="high"></div>`
    : `<div class="stage" data-stage><div class="stage-ring" aria-hidden="true"></div><div class="stage-disc" aria-hidden="true"></div><img src="${A(p.image)}" alt="${p.name}" width="1200" height="1200" data-parallax fetchpriority="high">`;
  return `<section class="hero" data-hero><div class="wrap"><div>
  <span class="hero-pill fade-in" style="--d:.1s"><b></b> ${p.name}</span>
  <h1>${p.h1.map((l, i) => `<span><em${l.startsWith('*') ? ' class="hl"' : ''} style="--d:${.15 + i * .15}s">${l.replace(/^\*/, '')}</em></span>`).join('')}</h1>
  <p class="hero-lead fade-in" style="--d:.7s">${p.lead}</p>
  <div class="hero-price fade-in" style="--d:.85s"><strong>{{ nl_price | money_without_trailing_zeros }}</strong>{%- if nl_compare > nl_price -%}{%- assign nl_off = nl_compare | minus: nl_price | times: 100 | divided_by: nl_compare -%}<s>{{ nl_compare | money_without_trailing_zeros }}</s><span class="off">{{ nl_off }}% OFF</span>{%- endif -%}</div>
  <p class="hero-note fade-in" style="--d:.9s">${priceNote(p)}</p>
  <div class="hero-ctas fade-in" style="--d:1s"><a class="btn btn--primary" href="#nl-comprar">${key === 'plantillas' ? 'Elegí las tuyas' : key === 'somnia' ? 'Elegí la tuya' : 'Elegí el tuyo'} ${svg(IC.arrow, 20)}</a><a class="btn btn--ghost" href="#nl-verdad">Miralo en video</a></div>
</div>
${stageImg}${p.tags.map((t, i) => `<span class="tag tag--${i + 1}" style="--d:${1.1 + i * .2}s"><i></i>${t}</span>`).join('')}</div>
</div><div class="scroll-cue" aria-hidden="true">Deslizá</div></section>
<section class="pain"><div class="wrap"><div class="pain-head rv"><span class="eyebrow">¿Te pasa esto?</span><h2>${hl(p.pain.title)}</h2></div>
<ol class="pain-list">${p.pain.items.map(([ic, b, t, s]) => `<li class="pain-item rv" data-pain>${svg(IC[ic], 40)}<p><strong>${b}</strong> ${t}<small>${s}</small></p></li>`).join('')}</ol></div></section>
${say(...p.say)}
<section class="story on-dark"><div class="wrap"><div class="story-head rv"><span class="eyebrow">Por dentro</span><h2 class="sec-title">${hl(p.story.title)}</h2></div>
<div class="story-grid"><div>${p.story.steps.map(([img, h, t, chips], i) => `<article class="story-step${i === 0 ? ' on' : ''}" data-step="${i}"><span class="big" aria-hidden="true">0${i + 1}</span><img class="mob-img" src="${A(img)}" alt="" loading="lazy" width="1200" height="1200"><h3>${h}</h3><p>${t}</p><div class="chips">${chips.map((c) => `<span>${c}</span>`).join('')}</div></article>`).join('')}</div>
<div class="story-media" aria-hidden="true">${p.story.steps.map(([img, , , , fit], i) => `<img class="${i === 0 ? 'on' : ''}${fit === 'contain' ? ' contain' : ''}" src="${A(img)}" alt="" loading="lazy" width="1200" height="1200">`).join('')}<div class="story-dots">${p.story.steps.map((_, i) => `<i${i === 0 ? ' class="on"' : ''}></i>`).join('')}</div></div></div></div></section>
<section class="stats"><div class="wrap"><div class="split-head rv"><h2 class="sec-title">En números, <span class="hl">sin vueltas.</span></h2><p class="sec-lead">Datos del producto y de cómo compramos, nada inventado.</p></div>${statsGrid(p.stats)}</div></section>
<section class="hscroll" data-hscroll><div class="hscroll-pin"><div class="wrap hscroll-head rv"><span class="eyebrow">${p.places.eyebrow}</span><h2 class="sec-title">${hl(p.places.title)}</h2></div>
<div class="hscroll-track" data-htrack>${p.places.items.map(([img, h, t], i) => `<article class="place"><img src="${A(img)}" alt="${h}" loading="lazy" width="900" height="1125"><div>${p.places.numbered ? `<span class="num">PASO ${i + 1}</span>` : ''}<h3>${h}</h3><p>${t}</p></div></article>`).join('')}</div></div></section>
${p.living ? `<section class="living"><div class="wrap living-grid"><div class="living-text rv"><span class="eyebrow">${p.living.eyebrow}</span><h2 class="sec-title">${hl(p.living.title)}</h2><p class="sec-lead">${p.living.lead}</p>
<ul>${p.living.points.map((t) => `<li>${svg(IC.check, 20)}${t}</li>`).join('')}</ul><a class="btn btn--primary" href="#nl-comprar">Elegí el tuyo ${svg(IC.arrow, 20)}</a></div>
<div class="living-imgs">${p.living.images.map(([src, alt, h], i) => `<figure class="rv" style="--d:${.1 + (i % 2) * .15}s"><img src="${A(src)}" alt="${alt}" width="900" height="${h || 985}" loading="lazy"></figure>`).join('')}</div></div></section>` : ''}
${real(p.real)}
<section class="math"><div class="wrap math-grid ${p.math ? 'two' : 'one'}">
${p.math ? `<div class="rv" data-bars><span class="eyebrow">Hacé la cuenta</span><h2 class="sec-title">${hl(p.math.title)}</h2><div class="bars">${p.math.rows.map(([l, v, w], i) => `<div class="bar-row${i === p.math.rows.length - 1 ? ' us' : ''}"><header><span>${l}</span><b>${v}</b></header><div class="bar"><i style="--w:${w}%"></i></div></div>`).join('')}</div><p class="note">${p.math.note}</p></div>` : ''}
<div class="rv" style="--d:.15s"><span class="eyebrow">La diferencia</span><h2 class="sec-title">${p.vs.them} vs. <span class="hl">Nekova</span></h2>
<div class="vs"><div class="vs-row"><span></span><span>${p.vs.them}</span><span class="us-col">Nekova</span></div>${p.vs.rows.map(([l, v]) => `<div class="vs-row"><span>${l}</span><span>${v === 'no' ? '<i class="no">–</i>' : `<i class="maybe">${v}</i>`}</span><span><i class="yes">✓</i></span></div>`).join('')}</div></div></div></section>`;
};
const productBottom = (key) => {
  const p = PRODUCTS[key];
  return `${steps()}${faq(p.faq)}${final(p.final, '#nl-comprar', key === 'plantillas' ? 'Elegí las tuyas' : key === 'somnia' ? 'Elegí la tuya' : 'Elegí el tuyo')}${hint}`;
};

// ---------------- prefijo nl- en clases y data-* ----------------
const prefixHTML = (html) => html
  .replace(/class="([^"]*)"/g, (_, c) => `class="${c.split(/\s+/).filter(Boolean).map((t) => t.startsWith('nl-') ? t : 'nl-' + t).join(' ')}"`)
  .replace(/ data-(?!nl-|nk-)([a-z][\w-]*)/g, ' data-nl-$1');

// ---------------- snippet de contenido ----------------
const snippet = `{%- comment -%}
  GENERADO por scripts/build-landing.mjs (no editar a mano: editá el script y volvé a correrlo).
  Contenido de la página de producto con diseño de recorrido. Uso:
  {% render 'nekova-landing-content', product: product, key: 'almohadon', part: 'top' %}  (y part: 'bottom')
{%- endcomment -%}
${liquidVars}
{%- case key -%}
${Object.keys(PRODUCTS).map((k) => `  {%- when '${k}' -%}
    {%- if part == 'top' -%}
${prefixHTML(productTop(k))}
    {%- else -%}
${prefixHTML(productBottom(k))}
    {%- endif -%}`).join('\n')}
  {%- else -%}
    {%- if part == 'bottom' -%}
${prefixHTML(steps() + hint)}
    {%- endif -%}
{%- endcase -%}
`;
writeFileSync(join(ROOT, 'snippets', 'nekova-landing-content.liquid'), snippet);

// ---------------- home ----------------
const homeOrder = ['almohadon', 'plantillas', 'somnia'];
const themes = ['navy', 'navy', 'navy']; // las tres tarjetas de la home en azul oscuro
const homeBody = () => {
  const trio = homeOrder.map((k, i) => { const p = PRODUCTS[k]; return `<a class="t${i + 1}" href="{{ routes.root_url }}products/${p.handle}"><img src="${A(p.homeImage || p.image)}" alt="${p.name}" width="1200" height="1200"><span>${p.short}</span></a>`; }).join('');
  const chapters = homeOrder.map((k, i) => { const p = PRODUCTS[k]; return `{%- assign hp = all_products['${p.handle}'] -%}<article class="chapter chapter--${themes[i]}" style="--i:${i}"><div class="chapter-card">
<div class="chapter-media"><div class="disc"><img src="${A(p.homeImage || p.image)}" alt="${p.name}" loading="lazy" width="1200" height="1200"></div></div>
<div class="chapter-body"><span class="cat">${p.cat}</span><h3>${p.name}</h3><p class="phrase">${p.homePhrase}</p><ul>${p.homeChecks.map((c) => `<li>${svg(IC.check, 20)}${c}</li>`).join('')}</ul>
<div class="chapter-buy"><strong>{{ hp.price | money_without_trailing_zeros }}${p.homeNote ? `<small>${p.homeNote}</small>` : `{% if hp.compare_at_price > hp.price %}<small>antes {{ hp.compare_at_price | money_without_trailing_zeros }}</small>{% endif %}`}</strong><a class="btn btn--primary" href="{{ routes.root_url }}products/${p.handle}">Ver ${p.short.toLowerCase()} ${svg(IC.arrow, 20)}</a></div></div></div></article>`; }).join('\n');
  return `<section class="hero" data-hero><div class="wrap"><div>
  <span class="hero-pill fade-in" style="--d:.1s"><b></b> Ergonomía y bienestar</span>
  <h1><span><em style="--d:.15s">Tu bienestar,</em></span><span><em class="hl" style="--d:.3s">en los detalles.</em></span></h1>
  <p class="hero-lead fade-in" style="--d:.6s">Productos para sentarte, caminar y dormir más cómodo. Elegidos, probados y grabados por nosotros.</p>
  <div class="hero-ctas fade-in" style="--d:.8s"><a class="btn btn--primary" href="#nl-productos">Ver productos ${svg(IC.arrow, 20)}</a><a class="btn btn--ghost" href="#nl-verdad">Miralos en video</a></div>
</div><div class="trio fade-in" style="--d:.4s">${trio}</div></div><div class="scroll-cue" aria-hidden="true">Deslizá</div></section>
<section class="chapters" id="nl-productos" data-chapters><div class="wrap"><div class="chapters-head rv"><span class="eyebrow">Nuestros productos</span><h2 class="sec-title">Para cada momento <span class="hl">de tu día.</span></h2></div>${chapters}</div></section>
${say('Pequeños cambios.', 'Días más cómodos.')}
<section class="trust on-dark"><div class="wrap"><div class="split-head rv"><div><span class="eyebrow">Comprá tranquilo</span><h2 class="sec-title">Sin letra chica.</h2></div><p class="sec-lead">Datos reales de cómo compramos y enviamos.</p></div>
${statsGrid([[10, '', 'días', 'Para devolverlo si no te convence'], [6, '', 'meses', 'De garantía por fallas de fábrica'], [5, '', 'días', 'Hábiles como máximo para que te llegue'], [3, '', 'cuotas', 'Sin interés']])}</div></section>
{%- if section.blocks.size > 0 -%}<div class="reviews" data-nk-reviews><div class="wrap" data-nk-reviews-inner>{%- for block in section.blocks -%}{% render block %}{%- endfor -%}</div></div>{% render 'nekova-reviews-guard' %}{%- endif -%}
${real({ lead: 'Todo lo que ves lo grabamos nosotros, con los mismos productos que te llegan a tu casa.', items: [['v', 'cojin-real-silla.mp4', 'cojin-real-silla-poster.jpg', 'Almohadón Ergonómico'], ['v', 'plantillas-real-flex.mp4', 'plantillas-real-flex-poster.jpg', 'Plantillas Confort'], ['v', 'almohada-real.mp4', 'almohada-real-poster.jpg', 'Almohada Somnia']] }, 'Nada de *fotos de catálogo.')}
${steps()}${faq([['¿Cuánto tarda el envío?', 'Despachamos en el día si comprás antes de las 13:00hs en días hábiles. Llega por Correo Argentino en 2 a 5 días hábiles, con seguimiento.'], ['¿El envío es gratis?', '{% if nl_free > 0 %}Sí, en compras desde {{ nl_free | money_without_trailing_zeros }}, a todo el país.{% else %}El costo se calcula según tu destino y lo ves en el checkout antes de pagar.{% endif %}'], ['¿Cómo pago?', 'Con tarjeta de crédito, débito o Mercado Pago{% if nl_inst > 0 %}, hasta {{ nl_inst }} cuotas sin interés{% endif %}.'], ['¿Puedo devolver un producto?', 'Tenés 10 días desde la compra para devolverlo. Las plantillas, sin usar ni recortar. Además, todos tienen 6 meses de garantía por fallas de fábrica.'], ['¿Cómo me comunico con ustedes?', 'Por WhatsApp{% if settings.nekova_whatsapp != blank %} al {{ settings.nekova_whatsapp }}{% endif %} o por email a {{ settings.nekova_email | default: shop.email }}.']], 'Lo que nos *preguntan.', 'preguntas-frecuentes')}
${final(['Pequeños cambios.', 'Días más cómodos.'], '#nl-productos', 'Ver productos')}${hint}`;
};
const homeSection = `{%- comment -%}
  GENERADO por scripts/build-landing.mjs (no editar a mano: editá el script y volvé a correrlo).
  Home con diseño de recorrido: hero con los 3 productos, tarjetas apiladas por producto, frase, confianza, reseñas (bloques de apps), videos, preguntas y cierre.
{%- endcomment -%}
{%- liquid
  assign nl_inst = settings.nekova_installments_count | default: 0
  assign nl_free = settings.nekova_free_shipping_threshold | default: 0 | times: 100
  assign nl_wa = settings.nekova_whatsapp | remove: ' ' | remove: '+' | remove: '-' | remove: '(' | remove: ')' | remove: '.'
-%}
{{ 'nekova-landing.css' | asset_url | stylesheet_tag }}
<div class="nl nl-home" data-nl>
${prefixHTML(homeBody())}
</div>
<script src="{{ 'nekova-landing.js' | asset_url }}" defer="defer"></script>

{% schema %}
{
  "name": "Nekova · inicio",
  "blocks": [{ "type": "@app" }],
  "class": "nekova-home-section",
  "settings": [
    { "type": "paragraph", "content": "Los textos de la home están en scripts/build-landing.mjs (se genera esta sección). Precios, cuotas y envío gratis salen de Shopify y de la configuración del tema." },
    { "type": "inline_richtext", "id": "heading", "label": "Título principal (sin uso en este diseño)", "default": "Tu bienestar, <em>en los detalles.</em>" },
    { "type": "text", "id": "lead", "label": "Bajada (sin uso en este diseño)" },
    { "type": "collection", "id": "collection", "label": "Colección (sin uso en este diseño)" },
    { "type": "inline_richtext", "id": "products_heading", "label": "Título de productos (sin uso en este diseño)" },
    { "type": "range", "id": "products_to_show", "label": "Productos a mostrar (sin uso en este diseño)", "min": 1, "max": 12, "step": 1, "default": 6 },
    { "type": "inline_richtext", "id": "closing_heading", "label": "Frase final (sin uso en este diseño)" }
  ],
  "presets": [{ "name": "Nekova · inicio" }]
}
{% endschema %}
`;
writeFileSync(join(ROOT, 'sections', 'nekova-home.liquid'), homeSection);

// ---------------- CSS ----------------
const DROP = /^(\s*)(:root|\* \{|html|body|img, video|h1, h2, h3|p \{|a \{|a:focus|\.progress|\.top|\.nav|\.menu-btn|\.drawer|\.proto|\.ticker|@keyframes tick|\.foot|\.toast|\.visually-hidden|\[hidden\]|@media \(min-width: 990px\) \{ \.(nav|menu-btn|drawer)|@media \(max-width: 989px\) \{ \.(top|top-cta)|\.top-cta)/;
const src = readFileSync(join(ROOT, 'scripts', 'landing-base.css'), 'utf8').split(/\r?\n/).filter((l) => !DROP.test(l));
let css = src.join('\n')
  .replace(/(^|[{}])([^{}@]*)\{/g, (m, a, sel) => a + sel.replace(/\.(-?[a-zA-Z_][\w-]*)/g, '.nl-$1') + '{')
  .replace(/@keyframes (\w+)/g, '@keyframes nl-$1')
  .replace(/animation: (up|fade|spin|pop|cue|float|blink) /g, 'animation: nl-$1 ')
  .replace(/var\(--navy\)/g, 'var(--nl-navy)').replace(/var\(--glow\)/g, 'var(--nl-glow)').replace(/var\(--ease\)/g, 'var(--nl-ease)')
  .replace(/font-family: var\(--font-heading-family\)|var\(--font-heading-family\)/g, (m) => m)
  .replace('.nl-hero { position: relative; min-height: 100svh;', '.nl-hero { position: relative; min-height: max(60rem, calc(100svh - 14rem));')
  .replace('.nl-hero { position: relative; min-height: max(60rem, calc(100svh - 14rem)); background', '.nl-hero { position: relative; min-height: max(60rem, calc(100svh - 14rem)); background')
  .replace(/padding: 10rem 0 6rem; \}/, 'padding: 7rem 0 7rem; }')
  .replace('.nl-say { height: 220vh; position: relative; }', '.nl-say { height: 170vh; position: relative; }')
  .replace(/\.nl-chapter \{ position: sticky; top: calc\(9rem \+ var\(--i\) \* 2rem\);/, '.nl-chapter { position: sticky; top: calc(var(--nl-top) + 1.6rem + var(--i) * 2rem);')
  .replace(/\.nl-chapter \{ top: calc\(7\.6rem \+ var\(--i\) \* 1\.2rem\); \}/, '.nl-chapter { top: calc(var(--nl-top) + 1rem + var(--i) * 1.2rem); }')
  .replace('.nl-pain-head { position: sticky; top: 16rem;', '.nl-pain-head { position: sticky; top: calc(var(--nl-top) + 4rem);')
  .replace('.nl-story-media { position: sticky; top: 14vh; height: 72vh;', '.nl-story-media { position: sticky; top: calc(var(--nl-top) + 4vh); height: 68vh;')
  .replace('.nl-buy-visual { position: sticky; top: 10rem; }', '.nl-buy-visual { position: sticky; top: calc(var(--nl-top) + 2rem); }');
const base = `/* GENERADO por scripts/build-landing.mjs a partir de prototipos/sitio/sitio.css (no editar a mano). */
.nl { --nl-navy: #0f1b3d; --nl-glow: #7d9bff; --nl-ease: cubic-bezier(.2,.7,.2,1); --nl-top: var(--nk-topbar-h, 10rem); color: var(--nekova-ink); font-family: var(--font-body-family); font-size: 1.6rem; line-height: 1.55; overflow-x: clip; }
@media (max-width: 989px) { .nl { --nl-top: var(--nk-topbar-h, 7rem); } }
.nl *, .nl *::before, .nl *::after { box-sizing: border-box; }
.nl img, .nl video { display: block; max-width: 100%; height: auto; }
.nl h1, .nl h2, .nl h3 { color: inherit; font-family: var(--font-heading-family); font-weight: var(--font-heading-weight, 600); letter-spacing: -.025em; line-height: 1.05; margin: 0; text-wrap: balance; }
.nl p { margin: 0; }
.nl [hidden] { display: none !important; }
.nl :where(a) { color: inherit; }
.nl a:focus-visible, .nl button:focus-visible, .nl summary:focus-visible, .nl input:focus-visible + i, .nl select:focus-visible { outline: 2px solid var(--nekova-accent); outline-offset: 3px; }
`;
const extra = `
/* --- agregados del tema --- */
.nl .nl-stage-disc, .nl .nl-stage-ring { display: block; } /* Dawn oculta los div vacíos */
.nl-trio a { overflow: hidden; }
@media (min-width: 990px) { .nl-hscroll.nl-is-pinned .nl-hscroll-pin { top: var(--nl-top); height: calc(100vh - var(--nl-top)); } .nl-hscroll.nl-is-pinned .nl-place { width: min(36rem, 30vw); } .nl-hscroll.nl-is-pinned .nl-hscroll-head { margin-bottom: 2.4rem; } }
.nl-stage > img, .nl-trio img, .nl-chapter-media .nl-disc img { height: auto; }
.nl-stage > img { height: 72%; }
.nl-clip video, .nl-clip img { height: 100%; }
.nl-reviews { background: var(--nekova-panel); padding: 8rem 0; }
.nl-living-imgs figure:nth-child(even) { margin-top: 6rem; }
.nl-living-imgs figure:nth-child(n+3) { margin-top: -2rem; }
.nl-living-imgs figure:nth-child(4) { margin-top: 4rem; }
@media (max-width: 600px) { .nl-living-imgs { grid-template-columns: 1fr 1fr; gap: 1rem; } .nl-living-imgs figure, .nl-living-imgs figure:nth-child(n) { margin-top: 0; border-radius: 1.4rem; } }
body.nk-overlay .nl-hero { min-height: max(64rem, 100svh); padding-top: calc(var(--nk-topbar-h, 14rem) + 4rem); }
@media (max-width: 989px) { body.nk-overlay .nl-hero { padding-top: calc(var(--nk-topbar-h, 11rem) + 2rem); } }
.nl-hint { align-items: center; background: var(--nekova-accent); border-radius: 999px; bottom: 2.4rem; box-shadow: 0 10px 30px rgba(0,0,0,.25); color: #fff; display: flex; font-size: 1.35rem; font-weight: 800; gap: .6rem; left: 50%; opacity: 0; padding: .9rem 1.6rem .9rem 1.8rem; pointer-events: none; position: fixed; transform: translate(-50%, 1rem); transition: opacity .35s, transform .35s var(--nl-ease); z-index: 70; }
.nl-hint.nl-on { opacity: 1; transform: translate(-50%, 0); }
.nl-hint svg { animation: nl-nudge 1.2s ease-in-out infinite; }
@keyframes nl-nudge { 50% { transform: translateY(4px); } }
body:has(.nl-sticky.nl-on) .nl-hint { bottom: 10.4rem; }
@media (max-width: 989px) { .nl-chapter { position: relative; top: auto; margin-bottom: 2.4rem; } .nl-chapter-media { min-height: 0; padding: 2.4rem 0 0; } .nl-chapter-media .nl-disc { width: min(30rem, 76%); } }
.nl-wa--mob { display: none; }
@media (max-width: 989px) { .nl-wa--desk { display: none; } .nl-wa--mob { display: inline-flex; margin-top: 3.2rem; } }
.nl-sticky div b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
body:has(.nl-sticky.nl-on) .nk-whatsapp { bottom: 9.6rem; transition: bottom .45s var(--nl-ease); }
.nl-buy-form .nl-tiers { margin-top: 2.4rem; }
.nl-tier[hidden] { display: none; }
.nl-swatch input:disabled + i, .nl-pill input:disabled + i { cursor: not-allowed; opacity: .35; position: relative; }
.nl-swatch input:disabled + i::after { background: var(--nekova-ink); content: ""; height: 2px; left: 15%; position: absolute; top: 50%; transform: rotate(-45deg); width: 70%; }
.nl-pill input:disabled + i { text-decoration: line-through; }
.nl-qty { align-items: center; display: flex; gap: 1.6rem; margin-top: 2.4rem; }
.nl-qty span { font-weight: 800; font-size: 1.45rem; }
.nl-qty-box { align-items: center; background: #fff; border: 1.5px solid var(--nekova-line-strong); border-radius: 1.2rem; display: inline-flex; }
.nl-qty-box button { background: none; border: 0; cursor: pointer; font-size: 2.2rem; height: 4.8rem; width: 4.8rem; }
.nl-qty-box input { border: 0; font: 700 1.7rem var(--font-body-family); text-align: center; width: 4rem; -moz-appearance: textfield; }
.nl-qty-box input::-webkit-inner-spin-button { -webkit-appearance: none; }
.nl-unit-stock { color: var(--nekova-warm); font-weight: 800; }
.nl-buy-btn:disabled { background: var(--nekova-muted); cursor: not-allowed; transform: none; }
.nl-buy-error { color: var(--nekova-warm); font-size: 1.45rem; font-weight: 700; margin-top: 1rem; text-align: center; }
.nl-waitlist { background: #fff; border-radius: 1.6rem; box-shadow: 0 1px 0 var(--nekova-line); margin-top: 2.4rem; padding: 2rem; }
.nl-waitlist p { font-size: 1.5rem; margin-bottom: 1.2rem; }
.nl-waitlist form { display: flex; flex-wrap: wrap; gap: 1rem; }
.nl-waitlist input[type="email"] { border: 1.5px solid var(--nekova-line-strong); border-radius: 1.2rem; flex: 1 1 22rem; font: 1.6rem var(--font-body-family); padding: 1.4rem 1.6rem; }
.nl-pack-tag { color: var(--nekova-warm); }
.nl-buy-desc { color: var(--nekova-muted); font-size: 1.55rem; margin-top: 1.6rem; }
@media (prefers-reduced-motion: reduce) {
  .nl *, .nl *::before, .nl *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  .nl-rv { opacity: 1; transform: none; }
  .nl-say p span { opacity: 1; }
  .nl-hero h1 span > em { transform: none; }
  .nl-fade-in, .nl-tag { opacity: 1; }
}
`;
css = base + css.replace(/@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\n\}\n/, '') + extra;
writeFileSync(join(ROOT, 'assets', 'nekova-landing.css'), css);
console.log('nekova-landing.css, nekova-landing-content.liquid, nekova-home.liquid');
