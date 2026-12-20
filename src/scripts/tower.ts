/**
 * Toda la magia del scroll de la torre AItamos.
 * - Lenis: scroll suave.
 * - GSAP + ScrollTrigger: cada animación va atada al scroll.
 * Si el visitante tiene activado "reducir movimiento", no se anima nada y todo se ve en su estado final.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));

let lenis: Lenis | null = null;

export function initTower() {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const reduce = mq.matches;
  // si el usuario cambia la preferencia con la página abierta, recargamos en el modo correcto
  mq.addEventListener('change', () => location.reload());

  setupAnchors(reduce);

  if (reduce) {
    document.documentElement.classList.add('no-motion');
    showFinalStates();
    return;
  }
  document.documentElement.classList.add('motion');

  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  heroScene();
  reveals();
  titles();
  counters();
  labScene();
  buildScene();
  reelScene();
  protocolScene();
  tilt();
  doorsScene();

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/* ---------- navegación ---------- */
function setupAnchors(reduce: boolean) {
  $$<HTMLAnchorElement>('[data-scrollto]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href?.startsWith('#')) return;
      const el = $(href);
      if (!el) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(el as HTMLElement, { duration: 1.8 });
      else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', href);
    }),
  );
}

/* ---------- la cámara ----------
   Una sola cámara recorre la torre de principio a fin, en tres tramos:
   A) inicio: se acerca a la corona con el logo
   B) pisos: baja por la torre mientras pasan las secciones
   C) lobby: llega a la entrada y se acerca a las puertas, que luego se abren
   El zoom NO escala una imagen: cambia el viewBox del SVG, así todo se redibuja en vectores y se ve nítido. */
const CROWN = { x: 300, y: 146 };
const DOOR = { x: 300, y: 1732 };
const cam = { a: 0, b: 0, r: 0, c: 0 };
const ARRIVE_Y = 1430; // hasta aquí baja la cámara mientras hay contenido encima
let topParts: SVGElement[] = [];
let fog: HTMLElement | null = null;
let svg: SVGSVGElement | null = null;
let shade: HTMLElement | null = null;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const geo = (a: number, b: number, t: number) => a * Math.pow(b / a, t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);

function renderCamera() {
  if (!svg) return;
  const W = innerWidth, H = innerHeight;
  const wide = W > 820;
  const s0 = ((wide ? 1.02 : 0.92) * H) / 1800;          // vista general
  const sCrown = s0 * 8;                                     // corona en primer plano
  const sBody = (wide ? 0.55 : 0.95) * W / 200;               // bajando por la fachada
  const sDoor = Math.max(W / 120, H / 136);                  // puertas llenando la pantalla

  syncDoors(sDoor);

  let sc: number, x: number, y: number; // escala y punto de la torre que va al centro de la pantalla
  let shadeOp = 0;

  // el letrero se apaga del todo apenas empieza la bajada (la corona sigue encendida)
  const topOp = cam.c > 0 || cam.r > 0 ? 0 : 1 - clamp01(cam.b / 0.02);
  topParts.forEach((el) => (el.style.opacity = String(topOp)));
  // la neblina del suelo se va al acercarnos a las puertas, para que calcen con las animadas
  if (fog) fog.style.opacity = String(1 - clamp01(cam.c * 1.5));

  if (cam.c > 0) {
    // C) llegamos: la cámara se acerca a las puertas (sin contenido encima)
    const t = smooth(cam.c);
    sc = geo(sBody, sDoor, t);
    x = DOOR.x;
    y = lerp(1700, DOOR.y, t);
    shadeOp = 0;
  } else if (cam.r > 0) {
    // tramo limpio: el contenido ya se fue, la torre se aclara y aparece la entrada
    sc = sBody;
    x = CROWN.x;
    y = lerp(ARRIVE_Y, 1700, smooth(cam.r));
    shadeOp = lerp(0.92, 0, smooth(clamp01((cam.r - 0.25) / 0.6)));
  } else if (cam.b > 0) {
    // B) bajando por los pisos con la torre bien oscurecida
    const t = cam.b;
    sc = geo(sCrown, sBody, smooth(clamp01(t / 0.08)));
    x = CROWN.x;
    y = lerp(CROWN.y, ARRIVE_Y, t);
    shadeOp = lerp(0, 0.92, clamp01((t - 0.012) / 0.03));
  } else {
    // tramo A: la corona viaja de su lugar inicial al centro mientras se acerca
    const p = cam.a;
    const vx0 = 300 - ((wide ? 0.62 : 0.5) * W) / s0;
    const vy0 = 1800 - ((wide ? 1.08 : 1.04) * H) / s0;
    const X0 = (CROWN.x - vx0) * s0, Y0 = (CROWN.y - vy0) * s0;
    sc = geo(s0, sCrown, p);
    const X = lerp(X0, W / 2, p), Y = lerp(Y0, H / 2, p);
    svg.setAttribute('viewBox', `${CROWN.x - X / sc} ${CROWN.y - Y / sc} ${W / sc} ${H / sc}`);
    if (shade) shade.style.opacity = '0';
    return;
  }
  svg.setAttribute('viewBox', `${x - W / 2 / sc} ${y - H / 2 / sc} ${W / sc} ${H / sc}`);
  if (shade) shade.style.opacity = String(shadeOp);
}

/* Las puertas animadas del lobby usan las mismas coordenadas que las de la torre:
   les damos el mismo encuadre que la cámara en su punto final, así el cambio es invisible. */
let doorEls: { el: HTMLElement; svg: SVGSVGElement; side: string }[] = [];
function syncDoors(sDoor: number) {
  if (!doorEls.length) {
    doorEls = $$('[data-door]').map((el) => ({ el, svg: $<SVGSVGElement>('svg', el)!, side: el.dataset.door ?? 'l' }));
  }
  const visible = cam.c >= 0.985 ? '1' : '0';
  doorEls.forEach(({ el, svg, side }) => {
    const w = el.clientWidth / sDoor, h = el.clientHeight / sDoor;
    const y0 = DOOR.y - innerHeight / 2 / sDoor;
    svg.setAttribute('viewBox', `${side === 'l' ? 300 - w : 300} ${y0} ${w} ${h}`);
    el.style.opacity = visible;
  });
}

function heroScene() {
  svg = $<SVGSVGElement>('[data-tower]');
  shade = $('[data-world-shade]');
  topParts = $$<SVGElement>('.tw-sign, .tw-halo, .tw-beam'); // la corona con el logo se queda encendida
  fog = $('.ground-fog');
  if (!svg) return;
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  renderCamera();
  window.addEventListener('resize', renderCamera);

  // A) inicio
  const tl = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=200%', scrub: 1, pin: true, anticipatePin: 1 },
  });
  tl.to('.hero-copy', { y: -140, opacity: 0, ease: 'none', duration: 0.22 }, 0)
    .to('.scroll-cue', { opacity: 0, duration: 0.08 }, 0)
    .to('.stars', { yPercent: 8, ease: 'none', duration: 1 }, 0)
    .to('.layer-far', { yPercent: 40, opacity: 0, ease: 'none', duration: 1 }, 0)
    .to('.layer-near', { yPercent: 90, ease: 'none', duration: 1 }, 0)
    .to(cam, { a: 1, ease: 'power2.inOut', duration: 0.88, onUpdate: renderCamera }, 0.12);

  // B) bajando piso por piso
  ScrollTrigger.create({
    trigger: '#piso-07', start: 'top bottom',
    endTrigger: '#llegada', end: 'top bottom',
    scrub: 1.2,
    refreshPriority: -1, // se mide después de los pines de los pisos
    onUpdate: (st) => { cam.b = st.progress; renderCamera(); },
  });

  // tramo limpio antes de la entrada
  ScrollTrigger.create({
    trigger: '#llegada', start: 'top bottom', end: 'bottom bottom',
    scrub: 1,
    refreshPriority: -1,
    onUpdate: (st) => { cam.r = st.progress; renderCamera(); },
  });
}

/* ---------- apariciones ---------- */
function reveals() {
  $$('[data-reveal]').forEach((el) =>
    gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }),
  );
  $$('[data-stagger]').forEach((el) =>
    gsap.from(el.children, { y: 36, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 85%' } }),
  );
  $$('[data-assemble]').forEach((el) =>
    gsap.from(el, {
      clipPath: 'inset(48% 0% 48% 0%)', opacity: 0, scale: 0.94, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 80%' },
    }),
  );
}

/* ---------- títulos: aparición suave ---------- */
function titles() {
  $$('[data-decrypt]').forEach((h) =>
    gsap.from(h, {
      y: 28, opacity: 0, filter: 'blur(6px)', duration: 1.1, ease: 'power3.out', clearProps: 'filter',
      scrollTrigger: { trigger: h, start: 'top 88%' },
    }),
  );
}

function counters() {
  $$('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    const o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 1.6, ease: 'power2.out',
      onUpdate: () => (el.textContent = String(Math.round(o.v))),
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });
}

/* ---------- piso 06: núcleo que se carga y tarjetas holográficas ---------- */
function labScene() {
  const ring = $('[data-charge]');
  const pct = $('[data-charge-pct]');
  if (ring) {
    const o = { v: 0 };
    gsap.to(o, {
      v: 100, ease: 'none',
      scrollTrigger: { trigger: '.lab-stage', start: 'top 80%', end: 'bottom 40%', scrub: true },
      onUpdate: () => {
        ring.style.strokeDashoffset = String(100 - o.v);
        if (pct) pct.textContent = String(Math.round(o.v));
      },
    });
  }
  const cards = $$('[data-holo]');
  cards.forEach((c, i) =>
    gsap.from(c, {
      rotateY: i % 2 ? -70 : 70, z: -180, opacity: 0, duration: 1.2, ease: 'expo.out', delay: (i % 2) * 0.1,
      scrollTrigger: { trigger: c, start: 'top 88%' },
    }),
  );
}

/* ---------- piso 05: la web se construye mientras bajas ---------- */
function buildScene() {
  const blocks = $$('[data-b]');
  const pct = $('[data-build-pct]');
  const label = $('[data-build-label]');
  if (!blocks.length) return;
  const update = (p: number) => {
    const n = Math.floor(p * (blocks.length + 1));
    blocks.forEach((b, i) => b.classList.toggle('on', i < n));
    if (pct) pct.textContent = String(Math.round(p * 100));
    if (label) label.textContent = p < 0.05 ? '// Plano' : p < 0.98 ? '// Construyendo…' : '// En línea ●';
  };
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    ScrollTrigger.create({ trigger: '[data-pin-build]', start: 'top top', end: '+=130%', pin: true, scrub: true, onUpdate: (s) => update(s.progress) });
  });
  mm.add('(max-width: 900px)', () => {
    ScrollTrigger.create({ trigger: '.browser', start: 'top 85%', end: 'bottom 35%', scrub: true, onUpdate: (s) => update(s.progress) });
  });
}

/* ---------- piso 04: la cinta de videos se desliza de lado ---------- */
function reelScene() {
  const track = $('[data-h-track]');
  if (!track) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', () => {
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '[data-pin-h]', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true },
    });
  });
}

/* ---------- piso 03: línea de energía que enciende cada paso ---------- */
function protocolScene() {
  const fill = $('[data-line-fill]');
  if (fill) {
    gsap.to(fill, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-steps]', start: 'top 60%', end: 'bottom 60%', scrub: true } });
  }
  $$('[data-step]').forEach((s) =>
    ScrollTrigger.create({ trigger: s, start: 'top 62%', onEnter: () => s.classList.add('on'), onLeaveBack: () => s.classList.remove('on') }),
  );
}

/* ---------- piso 02: expedientes que se inclinan con el mouse ---------- */
function tilt() {
  if (!matchMedia('(pointer: fine)').matches) return;
  $$('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateX(${-y * 10}deg) rotateY(${x * 12}deg) translateZ(10px)`;
    });
    card.addEventListener('pointerleave', () => (card.style.transform = ''));
  });
}

/* ---------- lobby: llegamos a la entrada y se abren las puertas ---------- */
function doorsScene() {
  // C) la cámara se acerca a las puertas mientras el lobby entra en pantalla
  ScrollTrigger.create({
    trigger: '#lobby', start: 'top bottom', end: 'top top', scrub: 1,
    onUpdate: (st) => { cam.c = st.progress; renderCamera(); },
  });
  window.addEventListener('resize', renderCamera);
  // luego las puertas (ya a tamaño completo) se abren
  const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-pin-doors]', start: 'top top', end: '+=110%', pin: true, scrub: 1 } });
  tl.to('[data-door="l"]', { xPercent: -100, ease: 'power2.inOut', duration: 1 }, 0.1)
    .to('[data-door="r"]', { xPercent: 100, ease: 'power2.inOut', duration: 1 }, 0.1)
    // el fondo del lobby aparece justo antes de abrir, así detrás de las puertas ya está el lobby
    .to('[data-lobby-bg]', { opacity: 1, ease: 'none', duration: 0.04 }, 0.05)
    .to('.lobby-glow', { opacity: 1, ease: 'none', duration: 0.4 }, 0.15)
    .fromTo('.lobby-content', { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power2.out', duration: 0.7 }, 0.35);
}

/* ---------- sin movimiento: todo en su estado final ---------- */
function showFinalStates() {
  $$('[data-b]').forEach((b) => b.classList.add('on'));
  const bp = $('[data-build-pct]'); if (bp) bp.textContent = '100';
  const bl = $('[data-build-label]'); if (bl) bl.textContent = '// En línea ●';
  const cp = $('[data-charge-pct]'); if (cp) cp.textContent = '100';
  $$('[data-step]').forEach((s) => s.classList.add('on'));
  $$('[data-count]').forEach((el) => (el.textContent = el.dataset.count ?? ''));
}
