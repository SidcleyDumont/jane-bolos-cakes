// Direção do filme de abertura. A chegada toca sozinha; depois a rolagem conduz a câmera, nos dois sentidos.
import { gsap } from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { estudio } from './estudio.js'; import { filme } from './chocolate.js'; import { boloVivo } from './bolo-vivo.js'; import { intro, introFim, temIntro } from './intro.js';
gsap.registerPlugin(ScrollTrigger); gsap.ticker.lagSmoothing(1200, 300); ScrollTrigger.config({ ignoreMobileResize: true });
const sec = document.querySelector('.abertura'), $ = (s) => sec.querySelector(s), nav = document.querySelector('.nav');
const vivo = document.documentElement.classList.contains('vivo'), caixa = $('.cena');
// com movimento, a cena fica presa e o título sai antes: a barra só fecha no fim da Hero. Parada, a Hero rola de verdade e passaria por baixo da logo: a barra fecha assim que a página sai do topo
if (vivo) new IntersectionObserver(([e]) => nav.classList.toggle('solida', !e.isIntersecting), { rootMargin: '-60px 0px 0px' }).observe(sec);
else { const fecha = () => nav.classList.toggle('solida', scrollY > 8); addEventListener('scroll', fecha, { passive: true }); fecha(); }
// enquadramento final do bolo: centro e largura do vídeo, em pixels da cena. No celular ele ocupa o vão entre a logo e o título
const deitado = () => caixa.clientWidth / caixa.clientHeight > 1.15, bolo = $('.bolo-vivo'), PROP = 686 / 1080;
function quadro() {
  const w = caixa.clientWidth, h = caixa.clientHeight; let f;
  if (deitado()) f = { l: Math.min(w * 0.68, h * 1.36), cy: h * 0.53 }, f.cx = Math.max(w * 0.715, w - f.l * 0.46);
  else { const m = $('.frente-marca'), topo = m.offsetTop + m.offsetHeight + $('.frente').offsetTop, /* sem os deslocamentos da rolagem */ pe = $('.aviso-bolo').offsetTop + $('.frente').offsetTop, l = Math.min(w * 1.36, ((pe - topo) * 1.4) / PROP); f = { l, cx: w * 0.5, cy: topo + (pe - topo) * 0.5 - l * PROP * 0.08 }; }
  bolo.style.setProperty('--bl', f.l + 'px'); bolo.style.setProperty('--bx', f.cx + 'px'); bolo.style.setProperty('--by', f.cy + 'px'); return f;
}
if (!vivo) { quadro(); document.fonts.ready.then(quadro); addEventListener('resize', quadro); }
if (!vivo) intro(() => {});
// quem pede movimento reduzido vê a página parada, e só assiste ao filme se quiser: o clique recarrega com o movimento ligado, uma vez
if (!vivo) try {
  sessionStorage.getItem('assistir'); const ver = $('.assistir'); ver.hidden = false;
  ver.addEventListener('click', () => { sessionStorage.setItem('assistir', '1'); scrollTo(0, 0); if (location.hash) history.replaceState(null, '', location.pathname + location.search); location.reload(); });
} catch { /* sem armazenamento, o botão não aparece */ }
if (vivo || window.__foto) {
  let noAr = false, textos = null; // a chegada espera o filme da marca, quando ele toca
  const f = quadro();
  // o que a chegada anima (C) e o que a rolagem anima (R) ficam separados, e a cena soma os dois
  const S = { ponX: 0, ponY: 0 }, C = { perto: 1, luz: 0, expo: 0 }, R = { m: 0, choco: 0 }, video = boloVivo(bolo);
  let de = { cx: f.cx, cy: f.cy, l: f.l * 1.3 }; // de onde o bolo chega: do lugar em que estava na abertura, quando ela toca
  const mix = (a, b, t) => a + (b - a) * t;
  function compoe() {
    const k = C.perto, m = R.m, w = caixa.clientWidth, h = caixa.clientHeight, foco = Math.min(1, m * 1.8);
    const l = f.l * Math.pow(de.l / f.l, k) * Math.pow(5, m * m * 0.75 + m * 0.25);
    // mergulho: a câmera entra pela cobertura de chocolate
    const cx = mix(mix(f.cx, de.cx, k), w * 0.5, foco) + S.ponX * h * 0.3 * (1 - m), cy = mix(mix(f.cy, de.cy, k), h * 0.5 - 0.04 * l * PROP, foco) + S.ponY * h * 0.3 * (1 - m);
    bolo.style.transform = `translate(-50%, -50%) translate(${(cx - f.cx).toFixed(2)}px, ${(cy - f.cy).toFixed(2)}px) scale(${(l / f.l).toFixed(4)})`; bolo.style.opacity = C.expo;
    S.esc = (l * 0.62) / h; S.x = (cx - w * 0.5) / h - S.ponX * 0.5; S.y = 0.5 - cy / h + S.ponY * 0.5; S.fundo = C.luz; S.expo = C.expo * (1 - Math.max(0, m - 0.72) * 1.6); S.voo = m * 1.5 + (1 - k) * 0.35; S.po = 0.75;
  }
  let cena = null, visivel = true; const choco = filme($('.chocolate'));
  const roda = () => { const ativo = noAr && visivel && R.choco < 1; video.toca(ativo && !document.hidden); if (!ativo) return; compoe(); cena?.pinta(performance.now()); };
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(sec);
  const chega = gsap.timeline({ paused: true })
    .to(C, { expo: 1, duration: temIntro ? 0.25 : 0.8, ease: 'power2.out' }, 0).to(C, { luz: 1, duration: 1.7, ease: 'power2.inOut' }, 0.2).to(C, { perto: 0, duration: temIntro ? 1.9 : 2.2, ease: 'power3.inOut' }, temIntro ? 0.2 : 0);
  // o vídeo só é pedido depois da página pronta. Em rede lenta, espera a abertura terminar de baixar
  const pede = () => { const lenta = navigator.connection?.downlink < 4; lenta ? introFim.then(() => video.carrega()) : setTimeout(() => video.carrega(), 300); }; document.readyState === 'complete' ? pede() : addEventListener('load', pede, { once: true });
  bolo.style.animation = 'none'; compoe(); gsap.ticker.add(roda);
  estudio($('.estudio'), S).then((e) => { if (!e) return; cena = e; compoe(); cena.pinta(performance.now()); caixa.classList.add('com-luz'); }).catch((e) => console.warn('Fundo sem WebGL, usando o gradiente.', e));
  if (!window.__foto) {
    textos = gsap.timeline({ paused: true });
    if (!temIntro) textos.fromTo('.nav-marca .marca, .frente-marca .marca', { '--r': '-20%' }, { '--r': '120%', duration: 1.3, ease: 'power1.inOut' }, 0.05).fromTo('.nav-marca .marca, .frente-marca .marca', { '--b': '150%' }, { '--b': '-50%', duration: 1.1, ease: 'power1.inOut' }, 1.1);
    textos.from('.abertura h1 .linha > span', { yPercent: 112, rotate: 2.5, duration: 1.05, stagger: 0.09, ease: 'power4.out' }, 0.1).from('.frente .acoes > *', { y: 24, opacity: 0, duration: 0.7, ease: 'power2.out' }, 0.45);
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && visivel) gsap.to(S, { ponX: (e.clientX / innerWidth - 0.5) * -0.075, ponY: (e.clientY / innerHeight - 0.5) * 0.04, duration: 1.1, ease: 'power2.out', overwrite: 'auto' }); }, { passive: true });
    // roteiro da rolagem, em unidades: mergulho 0 a 1,2, chocolate 1 a 3, assinatura 1,9 a 3, andares 3,4 a 4,2
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.5 } });
    tl.to(R, { m: 1, duration: 1.25, ease: 'power1.in' }, 0)
      .to('.abertura h1 .linha', { x: (i) => (i % 2 ? 1 : -1) * Math.min(28, innerWidth * 0.02), y: (i) => -34 - i * 6, opacity: 0, duration: 0.3, stagger: 0.025, ease: 'power1.inOut' }, 0.06) // sai antes de o bolo chegar ao centro, sem passar da borda
      .to('.frente', { '--veu': 0, duration: 0.6 }, 0.4).to('.frente-marca', { y: -12, opacity: 0, duration: 0.4 }, 0.15).to('.frente .acoes', { y: 70, autoAlpha: 0, duration: 0.4 }, 0.2)
      .fromTo('.chocolate', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 0.95).to(R, { choco: 1, duration: 0.01 }, 1.31)
      .to({ v: 0 }, { v: 1, duration: 2.7, onUpdate() { choco.vai(this.targets()[0].v, deitado()); } }, 0.95)
      .fromTo('.assinatura', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 1.8)
      .fromTo('.marca-filme', { '--r': '-20%' }, { '--r': '120%', duration: 1.15, ease: 'power1.inOut' }, 1.85).fromTo('.marca-filme', { '--b': '150%' }, { '--b': '-50%', duration: 0.75 }, 2.95)
      .fromTo('.assinatura p', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 }, 3.1)
      .fromTo('.marca-filme', { scale: 1.12 }, { scale: 1, duration: 1.9 }, 1.8).to('.assinatura', { scale: 0.94, duration: 0.8 }, 3.75)
      .fromTo('.andares i', { yPercent: (i) => 100 * (3 - i) + 5 }, { yPercent: 0, duration: 0.75, stagger: { each: 0.13, from: 'end' }, ease: 'power2.inOut' }, 3.75)
      .fromTo('.andares i', { scaleX: (i) => 0.42 + i * 0.2 }, { scaleX: 1, duration: 0.45, stagger: { each: 0.1, from: 'end' }, ease: 'power2.in' }, 4.2).to({}, { duration: 0.05 }, 4.86);
  }
  const comeca = (onde) => { if (onde) { const r = caixa.getBoundingClientRect(); de = { cx: onde.cx - r.left, cy: onde.cy - r.top, l: onde.l }; } noAr = true; window.__foto ? chega.progress(1) : chega.play(); temIntro ? gsap.delayedCall(0.8, () => textos?.play()) : textos?.play(); }; intro(comeca);
  let largura = innerWidth, lado = deitado(); addEventListener('resize', () => { if (innerWidth === largura && deitado() === lado) return; lado = deitado(); largura = innerWidth; Object.assign(f, quadro()); if (noAr) de = { cx: f.cx, cy: f.cy, l: f.l * 1.3 }; cena?.mede(); choco.mede(); });
  document.fonts.ready.then(() => { Object.assign(f, quadro()); });
}
