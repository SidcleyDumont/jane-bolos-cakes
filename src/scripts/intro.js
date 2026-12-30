// Fim do filme da marca e passagem para a página: a logo se solta do filme, a cena vira o bolo real e a logo pousa no lugar da marca no site.
import { gsap } from 'gsap';
const raiz = document.documentElement;
export const temIntro = raiz.classList.contains('com-intro');
let avisa; export const introFim = new Promise((ok) => { avisa = ok; }); // cumprida quando a passagem termina
if (!temIntro) avisa();
export function intro(comeca) {
  if (!temIntro) return comeca();
  window.__intro = 1; const caixa = document.querySelector('.intro'), tela = caixa.querySelector('.intro-tela'), v = caixa.querySelector('video'), brilho = caixa.querySelector('.intro-brilho'), pular = caixa.querySelector('button.intro-pular');
  const logo = document.querySelector('.intro-logo'); logo.src = logo.dataset.src;
  // posição da logo dentro do filme no instante da passagem, medida na extração. Quadros alto (720x1400) e largo (1600x900)
  function ondeEsta(e) {
    const alto = v.dataset.quadro === v.dataset.quadroAlto, [nw, nh, x, y, w] = alto ? [720, 1400, 113.0999984741211, 247.8000030517578, 517.7000122070312] : [1600, 900, 626.4000244140625, 132.10000610351562, 363.70001220703125], r = e.getBoundingClientRect(), s = r.width / r.height > 1.7779 ? r.height / nh : Math.max(r.width / nw, r.height / nh);
    return { x: r.left + (r.width - nw * s) * 0.5 + x * s, y: r.top + (r.height - nh * s) * 0.5 + y * s, w: w * s };
  }
  let saindo = false, quadroFixo = false; const ouvintes = new AbortController(), o = { signal: ouvintes.signal, passive: true };
  function sai(rapido) {
    if (saindo) return; saindo = true; ouvintes.abort(); clearInterval(vigia); clearTimeout(prazo); const k = rapido ? 0.6 : 1;
    caixa.style.pointerEvents = 'none'; const naPular = document.activeElement === pular;
    v.pause(); tela.style.transition = 'none'; const cena = tela.firstElementChild; gsap.killTweensOf(cena); const de = ondeEsta(cena), alvo = [...document.querySelectorAll('.nav-marca .marca, .frente-marca .marca')].find((e) => e.getClientRects().length), p = { t: 0 };
    const segue = () => { const a = alvo.getBoundingClientRect(), t = p.t; gsap.set(logo, { x: de.x + (a.left - de.x) * t, y: de.y + (a.top - de.y) * t - Math.sin(t * Math.PI) * innerHeight * 0.03, scale: 1 + (a.width / de.w - 1) * t }); };
    logo.style.width = de.w + 'px'; raiz.classList.add('logo-voando'); segue();
    const b = ondeEsta(cena); brilho.style.setProperty('--x', b.x + b.w * 0.45 + 'px'); brilho.style.setProperty('--y', b.y + b.w * 0.16 + 'px'); brilho.style.setProperty('--t', b.w * 1.5 + 'px');
    // a logo recortada entra exatamente sobre a do filme, a cena vira o bolo real em volta dela e a logo pousa no lugar da marca
    gsap.timeline({ onComplete() { v.removeAttribute('src'); v.load(); raiz.classList.remove('com-intro', 'intro-toca'); caixa.remove(); avisa(); } })
      .to(caixa.querySelectorAll('.intro-pular'), { autoAlpha: 0, duration: 0.2 }, 0).fromTo(logo, { opacity: 0 }, { opacity: 1, duration: 0.3 * k }, 0)
      .fromTo(brilho, { opacity: 0, scale: 0.8 }, { opacity: 0.55, scale: 1, duration: 0.5 * k, ease: 'power1.in' }, 0.05 * k).to(tela, { opacity: 0, duration: 0.75 * k, ease: 'power1.inOut' }, 0.3 * k)
      .call(comeca, null, 0.4 * k).to(brilho, { opacity: 0, scale: 1.25, duration: 0.8 * k, ease: 'power1.out' }, 0.6 * k).to(caixa, { opacity: 0, duration: 0.8 * k, ease: 'power1.inOut' }, 0.5 * k)
      .to(p, { t: 1, duration: 1.35 * k, ease: 'power3.inOut', onUpdate: segue }, 0.95 * k)
      .call(() => { raiz.classList.remove('logo-voando'); logo.remove(); gsap.fromTo(alvo, { '--b': '150%' }, { '--b': '-50%', duration: 1.1, ease: 'power1.inOut' }); }, null, 2.3 * k + 0.02);
    if (naPular) document.querySelector('.pular').focus({ preventScroll: true }), document.querySelector('.pular').blur();
  }
  // vídeo recusado ou com erro: a última cena entra em foto, com a mesma passagem
  function semVideo() {
    if (saindo || quadroFixo) return; quadroFixo = true; clearInterval(vigia); clearTimeout(prazo); const im = new Image(); im.alt = '';
    const limite = setTimeout(() => sai(true), 2000); im.onerror = () => sai(true);
    im.onload = () => { if (saindo) return; clearTimeout(limite); v.replaceWith(im); raiz.classList.add('intro-toca'); gsap.fromTo(im, { scale: 1.06 }, { scale: 1, duration: 2.4, ease: 'power2.out' }); setTimeout(sai, 2300); }; im.src = v.dataset.quadro;
  }
  // rede lenta: não começou no prazo, ou travou no meio, o site abre
  const prazo = setTimeout(() => { if (!v.currentTime) sai(true); }, Math.max(0, +caixa.dataset.espera - performance.now()));
  let antes = 0, parado = 0; const vigia = setInterval(() => {
    if (document.hidden) return; if (v.currentTime >= +caixa.dataset.fim) return sai(); parado = v.currentTime > 0 && v.currentTime === antes ? parado + 1 : 0; antes = v.currentTime; if (parado > 14) v.paused ? v.play().catch(semVideo) : sai(true); if (parado > 24) sai(true); }, 100);
  v.addEventListener('ended', () => sai(), o); v.addEventListener('error', semVideo, o); v.addEventListener('falhou', semVideo, o); if (v.error || v.dataset.falhou) semVideo();
  pular.addEventListener('click', () => sai(true), o); addEventListener('wheel', () => sai(true), o); addEventListener('touchmove', () => sai(true), o);
  addEventListener('keydown', (e) => { if (['Escape', 'ArrowDown', 'PageDown', 'End'].includes(e.key)) sai(true); }, o);
  addEventListener('focusin', (e) => { if (!caixa.contains(e.target)) sai(true); }, o);
}
