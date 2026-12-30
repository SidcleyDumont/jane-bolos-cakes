// Direção do filme de abertura. A chegada toca sozinha; depois a rolagem conduz a câmera, nos dois sentidos.
import { gsap } from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { estudio } from './estudio.js'; import { filme } from './chocolate.js'; import { intro, temIntro } from './intro.js';
gsap.registerPlugin(ScrollTrigger); gsap.ticker.lagSmoothing(1200, 300); ScrollTrigger.config({ ignoreMobileResize: true });
const sec = document.querySelector('.abertura'), $ = (s) => sec.querySelector(s), nav = document.querySelector('.nav');
const vivo = document.documentElement.classList.contains('vivo'), caixa = $('.cena');
new IntersectionObserver(([e]) => nav.classList.toggle('solida', !e.isIntersecting), { rootMargin: '-60px 0px 0px' }).observe(sec);
// enquadramento final do bolo: posição e altura em frações da altura da tela
const deitado = () => caixa.clientWidth / caixa.clientHeight > 1.15;
function quadro() {
  const w = caixa.clientWidth, h = caixa.clientHeight, r = w / h;
  if (deitado()) { const esc = Math.min(0.94, r * 0.49); return { esc, x: r * 0.5 - esc * 0.5 - r * 0.028, y: 0.015 }; }
  const topo = $('.frente-marca').getBoundingClientRect().bottom - caixa.getBoundingClientRect().top, pe = $('h1').offsetTop + $('.frente').offsetTop, vao = (pe - topo) / h - 0.012;
  const esc = Math.min(r * 1.05, vao * 1.12); return { esc, x: 0, y: 0.5 - (topo + (pe - topo) * 0.5) / h - 0.004 };
}
if (!vivo) intro(() => {});
if (vivo || window.__foto) {
  let noAr = false, textos = null; // a chegada espera o filme da marca, quando ele toca
  const f = quadro();
  // o que a chegada anima (C) e o que a rolagem anima (R) ficam separados, e a cena soma os dois
  const S = { fx: 0.5, fy: 0.5, ponX: 0, ponY: 0 }, C = { perto: 1, varre: -1, luz: 0, expo: 0.0 }, R = { m: 0, choco: 0 };
  const mix = (a, b, t) => a + (b - a) * t;
  function compoe() {
    const k = C.perto, m = R.m, alto = !deitado();
    S.esc = f.esc * Math.pow(2.15, k) * Math.pow(9, m * m * 0.75 + m * 0.25);
    // chegada: colado nas letras douradas. mergulho: entra pelos docinhos
    const alvoX = mix(0.52, 0.47, m > 0 ? 1 : 0), alvoY = m > 0 ? 0.17 : 0.56, foco = Math.max(k, Math.min(1, m * 1.8));
    const cx = f.x * (1 - foco), cy = f.y * (1 - foco) + (alto ? 0.06 : 0) * k;
    S.x = cx + (0.5 - alvoX) * S.esc * foco; S.y = cy + (alvoY - 0.5) * S.esc * foco;
    S.fx = alvoX; S.fy = alvoY; S.mergulho = m * 0.55 + k * 0.12; S.camX = -0.05 * k + 0.012 * Math.sin(performance.now() / 2600) * (1 - m); S.camY = 0.02 * k + 0.006 * Math.cos(performance.now() / 3100);
    S.nitido = mix(mix(0.72, 0.95, k), 0.55, m); S.desfoque = mix(0.010, 0.045, k) + m * 0.03; S.varre = C.varre + m * 0.6; S.lx = mix(-0.9, -0.55, C.luz) + S.ponX * 9 + m * 0.5; S.ly = 0.75 - m * 0.2; S.lz = 0.95; S.fundo = C.luz; S.expo = C.expo * (1 - Math.max(0, m - 0.72) * 1.6); S.voo = m * 1.5 + (1 - k) * 0.35; S.po = 0.75;
  }
  let cena = null, visivel = true; const choco = filme($('.chocolate'));
  const roda = () => { if (!cena || !noAr || !visivel || R.choco >= 1) return; compoe(); cena.pinta(performance.now()); };
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(sec);
  const roda1 = () => { compoe(); cena.pinta(performance.now()); }; // compila e desenha um quadro escondido, para a passagem não engasgar
  const chega = gsap.timeline({ paused: true })
    .to(C, { expo: 1, duration: 0.7, ease: 'power2.out' }, 0).to(C, { varre: 1.15, duration: 2.1, ease: 'power1.inOut' }, 0.05)
    .to(C, { luz: 1, duration: 1.7, ease: 'power2.inOut' }, 0.45).to(C, { perto: 0, duration: 2.5, ease: 'power3.inOut' }, 0.35);
  estudio($('.estudio'), S).then((e) => {
    if (!e) { // sem placa gráfica: a mesma cena em foto, com a câmera feita em CSS
      caixa.classList.add('sem-gl'); const foto = $('.retaguarda'); foto.style.transformOrigin = deitado() ? '72% 25%' : '45% 27%';
      e = { mede() {}, pinta() { foto.style.transform = `scale(${1 + C.perto * 0.5 + R.m * R.m * 5})`; } }; }
    cena = e; window.__estudio = { S, C, R, compoe, cena };
    caixa.classList.add('com-luz'); if (window.__foto) { C.perto = 0; C.luz = C.expo = 1; C.varre = 0.12; } else if (noAr) chega.play(); else roda1(); gsap.ticker.add(roda);
  }).catch((e) => console.warn('Abertura sem WebGL, usando a foto.', e));
  if (!window.__foto) {
    textos = gsap.timeline({ paused: true });
    if (!temIntro) textos.fromTo('.nav-marca .marca, .frente-marca .marca', { '--r': '-20%' }, { '--r': '120%', duration: 1.3, ease: 'power1.inOut' }, 0.05).fromTo('.nav-marca .marca, .frente-marca .marca', { '--b': '150%' }, { '--b': '-50%', duration: 1.1, ease: 'power1.inOut' }, 1.1);
    textos.from('.abertura h1 .linha > span', { yPercent: 112, rotate: 2.5, duration: 1.05, stagger: 0.09, ease: 'power4.out' }, 0.1).from('.frente .acoes', { y: 24, opacity: 0, duration: 0.7, ease: 'power2.out' }, 0.45);
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && visivel) gsap.to(S, { ponX: (e.clientX / innerWidth - 0.5) * -0.075, ponY: (e.clientY / innerHeight - 0.5) * 0.04, duration: 1.1, ease: 'power2.out', overwrite: 'auto' }); }, { passive: true });
    // roteiro da rolagem, em unidades: mergulho 0 a 1,2, chocolate 1 a 3, assinatura 1,9 a 3, andares 3,4 a 4,2
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.5 } });
    tl.to(R, { m: 1, duration: 1.25, ease: 'power1.in' }, 0)
      .to('.abertura h1 .linha', { x: (i) => (i % 2 ? 1 : -1) * innerWidth * 0.25, y: (i) => (i - 1) * 40, opacity: 0, duration: 0.55, stagger: 0.03, ease: 'power1.in' }, 0.12)
      .to('.frente', { '--veu': 0, duration: 0.6 }, 0.4).to('.frente-marca', { y: -90, opacity: 0, duration: 0.4 }, 0.15).to('.frente .acoes', { y: 70, autoAlpha: 0, duration: 0.4 }, 0.2)
      .fromTo('.chocolate', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 0.95).to(R, { choco: 1, duration: 0.01 }, 1.31)
      .to({ v: 0 }, { v: 1, duration: 2.7, onUpdate() { choco.vai(this.targets()[0].v, deitado()); } }, 0.95)
      .fromTo('.assinatura', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 1.8)
      .fromTo('.marca-filme', { '--r': '-20%' }, { '--r': '120%', duration: 1.15, ease: 'power1.inOut' }, 1.85).fromTo('.marca-filme', { '--b': '150%' }, { '--b': '-50%', duration: 0.75 }, 2.95)
      .fromTo('.assinatura p', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 }, 3.1)
      .fromTo('.marca-filme', { scale: 1.12 }, { scale: 1, duration: 1.9 }, 1.8).to('.assinatura', { scale: 0.94, duration: 0.8 }, 3.75)
      .fromTo('.andares i', { yPercent: (i) => 100 * (3 - i) + 5 }, { yPercent: 0, duration: 0.75, stagger: { each: 0.13, from: 'end' }, ease: 'power2.inOut' }, 3.75)
      .fromTo('.andares i', { scaleX: (i) => 0.42 + i * 0.2 }, { scaleX: 1, duration: 0.45, stagger: { each: 0.1, from: 'end' }, ease: 'power2.in' }, 4.2).to({}, { duration: 0.05 }, 4.86);
  }
  const comeca = () => { noAr = true; if (cena && !window.__foto) chega.play(); temIntro ? gsap.delayedCall(0.8, () => textos?.play()) : textos?.play(); }; window.__foto ? comeca() : intro(comeca);
  let largura = innerWidth; addEventListener('resize', () => { if (innerWidth === largura && deitado() === (f.x > 0)) return; largura = innerWidth; Object.assign(f, quadro()); cena?.mede(); choco.mede(); });
  document.fonts.ready.then(() => { Object.assign(f, quadro()); });
}
