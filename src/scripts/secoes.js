// Movimento das seções: cada uma tem um gesto próprio. Sem JavaScript ou com movimento reduzido, tudo já aparece pronto.
import { gsap } from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
const vivo = document.documentElement.classList.contains('vivo'), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// linha de glacê que liga os passos, medida a partir da posição real de cada número
const trilha = document.querySelector('.trilha'), svg = trilha.querySelector('.glace'), linhas = $$('.g-sombra,.g-corpo,.g-luz', svg), bico = svg.querySelector('.g-bico'); let comp = 0, avanco = vivo ? 0 : 1;
function traca() {
  const o = trilha.getBoundingClientRect(), pts = $$('li b', trilha).map((b) => { const r = b.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; }), deitada = pts[3][0] - pts[0][0] > pts[3][1] - pts[0][1];
  svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`); let d = `M${pts[0]}`;
  for (let i = 1; i < 4; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i]; d += deitada ? `C${a + (x - a) * 0.72} ${b},${x - (x - a) * 0.34} ${y},${x} ${y}` : `C${a} ${b + (y - b) * 0.6},${x} ${y - (y - b) * 0.6},${x} ${y}`; }
  linhas.forEach((l) => l.setAttribute('d', d)); comp = linhas[1].getTotalLength(); pinta();
}
function pinta() { linhas.forEach((l) => { l.style.strokeDasharray = comp; l.style.strokeDashoffset = comp * (1 - avanco); }); const p = linhas[1].getPointAtLength(comp * avanco); bico.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(14) scale(${trilha.clientWidth > 800 ? 1 : 0.6})`); $$('li', trilha).forEach((l, i) => l.classList.toggle('feito', avanco >= i / 3 - 0.03)); }
document.fonts.ready.then(traca); addEventListener('resize', traca);
if (vivo) {
  ScrollTrigger.create({ trigger: trilha, start: 'top 72%', end: 'bottom 66%', scrub: true, onUpdate: (s) => { avanco = s.progress; pinta(); } });
  $$('[data-deriva]').forEach((e) => { const v = +e.dataset.deriva; gsap.fromTo(e, { yPercent: -v / 2 }, { yPercent: v / 2, ease: 'none', scrollTrigger: { trigger: e.closest('section,article') || e, start: 'top bottom', end: 'bottom top', scrub: true } }); });
  $$('[data-sobe]').forEach((e) => { const alvo = e.children.length ? e.children : e; gsap.from(alvo, { y: 56, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 88%' } }); });
  $$('.desenho').forEach((s) => { const p = $$('path', s); p.forEach((x) => { const c = Math.max(1, x.getTotalLength()); x.style.strokeDasharray = c + 1; }); gsap.from(p, { strokeDashoffset: (i, x) => x.getTotalLength() + 1, duration: 1.5, stagger: 0.18, ease: 'power2.inOut', scrollTrigger: { trigger: s, start: 'top 85%' } }); });
  gsap.fromTo('.doces', { clipPath: 'inset(0 9% 0 9%)' }, { clipPath: 'inset(0 0% 0 0%)', ease: 'none', scrollTrigger: { trigger: '.doces', start: 'top 95%', end: 'top 30%', scrub: true } });
  gsap.from('.sobre > img', { xPercent: 9, scale: 1.05, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: '.sobre', start: 'top 90%', end: 'top 10%', scrub: true } });
  gsap.from('.final-luz', { opacity: 0.2, scale: 0.5, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top 80%', end: 'top 10%', scrub: true } });
  gsap.from('.rodape-letreiro path', { yPercent: 60, opacity: 0, duration: 0.9, stagger: 0.035, ease: 'power3.out', scrollTrigger: { trigger: '.rodape-letreiro', start: 'top 98%' } });
}
