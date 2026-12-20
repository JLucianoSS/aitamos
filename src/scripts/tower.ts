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
    setupElevator();
    return;
  }
  document.documentElement.classList.add('motion');

  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  heroScene();
  shafts();
  reveals();
  decrypt();
  counters();
  labScene();
  buildScene();
  reelScene();
  protocolScene();
  tilt();
  doorsScene();
  // el ascensor se crea al final para que mida la página con todos los pines ya puestos
  setupElevator();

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

/* ---------- indicador de ascensor ---------- */
function setupElevator() {
  const el = $('.elevator');
  const num = $('[data-el-num]');
  const name = $('[data-el-name]');
  const car = $('[data-el-car]');
  if (!el || !num || !name) return;

  ScrollTrigger.create({
    trigger: '#piso-07',
    start: 'top 70%',
    onEnter: () => el.classList.add('is-on'),
    onLeaveBack: () => el.classList.remove('is-on'),
  });

  $$('[data-floor]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (!self.isActive) return;
        num.textContent = sec.dataset.floor ?? '';
        name.textContent = sec.dataset.floorName ?? '';
        $$('[data-el-link]').forEach((a) => a.classList.toggle('is-active', a.dataset.elLink === sec.id));
      },
    });
  });

  if (car) {
    ScrollTrigger.create({
      trigger: '#piso-07',
      start: 'top 50%',
      endTrigger: '#lobby',
      end: 'top 50%',
      onUpdate: (self) => { car.style.top = `calc(${self.progress * 100}% - ${self.progress * 24}px)`; },
    });
  }
}

/* ---------- hero: la cámara sube a la cima y entra ---------- */
function heroScene() {
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width: 821px)', narrow: '(max-width: 820px)' }, (ctx) => {
    const { wide } = ctx.conditions as { wide: boolean };
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=220%', scrub: 1, pin: true, anticipatePin: 1 },
    });
    tl.to('.hero-copy', { y: -140, opacity: 0, ease: 'none', duration: 0.22 }, 0)
      .to('.scroll-cue', { opacity: 0, duration: 0.08 }, 0)
      .to('.stars', { yPercent: 8, ease: 'none', duration: 1 }, 0)
      .to('.layer-far', { yPercent: 30, ease: 'none', duration: 1 }, 0)
      .to('.layer-near', { yPercent: 75, ease: 'none', duration: 1 }, 0);
    if (wide) tl.to('.tower-wrap', { left: '50%', ease: 'power1.inOut', duration: 0.3 }, 0);
    tl.to('.tower-wrap', { scale: 7.5, y: '43vh', ease: 'power2.in', duration: 0.78 }, 0.2)
      .to('.hero-flash', { opacity: 1, ease: 'none', duration: 0.18 }, 0.82);
  });
}

/* ---------- viaje en ascensor entre pisos ---------- */
function shafts() {
  $$('[data-shaft]').forEach((s) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } });
    tl.fromTo($('[data-shaft-bars]', s), { yPercent: 35 }, { yPercent: -35, ease: 'none' }, 0)
      .fromTo($('.shaft-read', s), { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power2.out', duration: 0.45 }, 0)
      .to($('.shaft-read', s), { scale: 1.15, opacity: 0, ease: 'power2.in', duration: 0.4 }, 0.6);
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

/* ---------- títulos que se "descifran" ---------- */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*<>/\\';
function decrypt() {
  $$('[data-decrypt]').forEach((h) => {
    const nodes: { node: Text; text: string }[] = [];
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push({ node: walker.currentNode as Text, text: walker.currentNode.textContent ?? '' });
    ScrollTrigger.create({
      trigger: h,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        const state = { p: 0 };
        gsap.to(state, {
          p: 1, duration: 1.1, ease: 'power2.out',
          onUpdate: () => nodes.forEach(({ node, text }) => {
            const shown = Math.floor(text.length * state.p);
            node.textContent = text.slice(0, shown) + text.slice(shown).replace(/\S/g, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]);
          }),
          onComplete: () => nodes.forEach(({ node, text }) => (node.textContent = text)),
        });
      },
    });
  });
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

/* ---------- lobby: se abren las puertas ---------- */
function doorsScene() {
  const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-pin-doors]', start: 'top top', end: '+=90%', pin: true, scrub: 1 } });
  tl.to('[data-door="l"]', { xPercent: -100, ease: 'power2.inOut' }, 0)
    .to('[data-door="r"]', { xPercent: 100, ease: 'power2.inOut' }, 0)
    .from('.lobby-content', { scale: 0.88, opacity: 0.2, ease: 'power2.out' }, 0.1);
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
