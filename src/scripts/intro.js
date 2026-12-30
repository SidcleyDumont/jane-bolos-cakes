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
  // onde a logo está no filme original (480x854) a cada meio segundo, de 3 s a 9 s: x, y e largura, medidos quadro a quadro. A câmera recua, então muda com o tempo
  const TRILHO = [[21.3, 34.6, 459.4], [31.3, 50.5, 438.4], [39.3, 63.7, 421.4], [45.8, 74.7, 407.4], [51.8, 84.3, 395.1], [56.5, 92.3, 385.1], [60.4, 99, 376.9], [64.1, 104.9, 369.5], [67, 109.8, 363.7], [69.2, 114.2, 358.9], [71.4, 118.1, 354.1], [73.7, 121.7, 349.6], [75, 124.6, 345.9]];
  // o mesmo ponto nos quadros da web: alto (720x1400) e largo (1600x900)
  function ondeEsta(e) {
    const alto = v.dataset.quadro === v.dataset.quadroAlto, i = Math.min(12, Math.max(0, ((quadroFixo ? 8.6 : v.currentTime) - 3) * 2)), n = Math.min(11, Math.floor(i)), [ox, oy, ow] = TRILHO[n].map((a, j) => a + (TRILHO[n + 1][j] - a) * (i - n)),
      [nw, nh, k, dx, dy] = alto ? [720, 1400, 1.5, 0, 60] : [1600, 900, 900 / 854, 547, 0], x = dx + ox * k, y = dy + oy * k, w = ow * k, r = e.getBoundingClientRect(), s = r.width / r.height > 1.7779 ? r.height / nh : Math.max(r.width / nw, r.height / nh);
    return { x: r.left + (r.width - nw * s) * 0.5 + x * s, y: r.top + (r.height - nh * s) * 0.5 + y * s, w: w * s, bolo: ondeBolo((X) => r.left + (r.width - nw * s) * 0.5 + (dx + X * k) * s, (Y) => r.top + (r.height - nh * s) * 0.5 + (dy + Y * k) * s, k * s) };
  }
  // o vídeo da Hero é este mesmo bolo: centro e largura que ele teria aqui, para continuar do mesmo ponto. Escala e descida medidas a cada meio segundo, de 5 s a 9 s
  const BOLO = [[1.1925, 50.4], [1.1563, 40.1], [1.125, 31.5], [1.0975, 24.4], [1.075, 18.4], [1.055, 13.3], [1.0388, 9.3], [1.0263, 5.9], [1.0138, 3.3]];
  function ondeBolo(X, Y, z) {
    const t = quadroFixo ? 8.6 : v.currentTime; if (t < 5) return null; const i = Math.min(8, (t - 5) * 2), n = Math.min(7, Math.floor(i)), [e, d] = BOLO[n].map((a, j) => a + (BOLO[n + 1][j] - a) * (i - n));
    return { cx: X(240), cy: Y(680 + d - 28 * e), l: 580 * e * z };
  }
  const limite = +caixa.dataset.limite; let saindo = false, quadroFixo = false; const ouvintes = new AbortController(), o = { signal: ouvintes.signal, passive: true };
  // enquanto o filme cobre a tela, o gesto de rolar só pula a abertura. Sem isto a página corre escondida e a pessoa cai no meio do mergulho
  const segura = new AbortController(); for (const g of ['wheel', 'touchmove']) addEventListener(g, (e) => { if (e.cancelable && !e.ctrlKey && !(e.touches?.length > 1)) e.preventDefault(); }, { passive: false, signal: segura.signal });
  function sai(rapido) {
    if (saindo) return; saindo = true; ouvintes.abort(); clearInterval(vigia); clearTimeout(prazo); const k = rapido ? 0.6 : 1;
    caixa.style.pointerEvents = 'none'; const naPular = document.activeElement === pular;
    v.pause(); tela.style.transition = 'none'; const cena = tela.firstElementChild; gsap.killTweensOf(cena); const de = ondeEsta(cena), alvo = [...document.querySelectorAll('.nav-marca .marca, .frente-marca .marca')].find((e) => e.getClientRects().length), p = { t: 0 };
    // a logo do voo é fixa na tela: se a página rolar antes do pouso, ela se dissolve onde está e a definitiva assume, para nunca ficar grande por cima da cena seguinte
    let solta = false; const larga = () => {
      if (solta || scrollY < innerHeight * 0.02) return; solta = true; gsap.ticker.remove(larga); gsap.killTweensOf([logo, p]);
      raiz.classList.remove('logo-voando'); logo.style.display = 'block'; gsap.to(logo, { opacity: 0, duration: 0.22, ease: 'power1.out', onComplete: () => logo.remove() }); gsap.fromTo(alvo, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.1, clearProps: 'opacity' });
    };
    const segue = () => { const a = alvo.getBoundingClientRect(), t = p.t; gsap.set(logo, { x: de.x + (a.left - de.x) * t, y: de.y + (a.top - de.y) * t - Math.sin(t * Math.PI) * innerHeight * 0.03, scale: 1 + (a.width / de.w - 1) * t }); };
    logo.style.width = de.w + 'px'; raiz.classList.add('logo-voando'); segue(); gsap.ticker.add(larga);
    const b = ondeEsta(cena); brilho.style.setProperty('--x', b.x + b.w * 0.45 + 'px'); brilho.style.setProperty('--y', b.y + b.w * 0.16 + 'px'); brilho.style.setProperty('--t', b.w * 1.5 + 'px');
    // a logo recortada entra exatamente sobre a do filme, a cena vira o bolo real em volta dela e a logo pousa no lugar da marca
    gsap.timeline({ onComplete() { v.removeAttribute('src'); v.load(); raiz.classList.remove('com-intro', 'intro-toca'); caixa.remove(); avisa(); } })
      .to(caixa.querySelectorAll('.intro-pular'), { autoAlpha: 0, duration: 0.2 }, 0).fromTo(logo, { opacity: 0 }, { opacity: 1, duration: 0.3 * k }, 0)
      .fromTo(brilho, { opacity: 0, scale: 0.8 }, { opacity: 0.55, scale: 1, duration: 0.5 * k, ease: 'power1.in' }, 0.05 * k).to(tela, { opacity: 0, duration: 0.75 * k, ease: 'power1.inOut' }, 0.3 * k)
      .call(() => comeca(de.bolo), null, 0.4 * k).to(brilho, { opacity: 0, scale: 1.25, duration: 0.8 * k, ease: 'power1.out' }, 0.6 * k).to(caixa, { opacity: 0, duration: 0.8 * k, ease: 'power1.inOut' }, 0.5 * k)
      .call(() => segura.abort(), null, 0.8 * k) // a cena já apareceu: a rolagem é liberada
      .to(p, { t: 1, duration: 1.35 * k, ease: 'power3.inOut', onUpdate: segue }, 0.95 * k)
      .call(() => { gsap.ticker.remove(larga); if (solta) return; raiz.classList.remove('logo-voando'); logo.remove(); gsap.fromTo(alvo, { '--b': '150%' }, { '--b': '-50%', duration: 1.1, ease: 'power1.inOut' }); }, null, 2.3 * k + 0.02);
    if (naPular) document.querySelector('.pular').focus({ preventScroll: true }), document.querySelector('.pular').blur();
  }
  // vídeo recusado ou com erro: a última cena entra em foto, com a mesma passagem
  function semVideo() {
    if (saindo || quadroFixo) return; quadroFixo = true; clearInterval(vigia); clearTimeout(prazo); const im = new Image(); im.alt = '';
    const limite = setTimeout(() => sai(true), 2000); im.onerror = () => sai(true);
    im.onload = () => { if (saindo) return; clearTimeout(limite); v.replaceWith(im); raiz.classList.add('intro-toca'); gsap.fromTo(im, { scale: 1.06 }, { scale: 1, duration: 2.4, ease: 'power2.out' }); setTimeout(sai, Math.max(300, Math.min(2300, limite - performance.now()))); }; im.src = v.dataset.quadro;
  }
  // rede lenta: não começou no prazo, ou travou no meio, o site abre
  const prazo = setTimeout(() => { if (!v.currentTime) sai(true); }, Math.max(0, +caixa.dataset.espera - performance.now()));
  let antes = 0, parado = 0; const vigia = setInterval(() => {
    if (document.hidden) return; if (v.currentTime >= +caixa.dataset.fim || performance.now() >= limite) return sai(); parado = v.currentTime > 0 && v.currentTime === antes ? parado + 1 : 0; antes = v.currentTime; if (parado > 14) v.paused ? v.play().catch(semVideo) : sai(true); if (parado > 24) sai(true); }, 100);
  v.addEventListener('ended', () => sai(), o); v.addEventListener('error', semVideo, o); v.addEventListener('falhou', semVideo, o); if (v.error || v.dataset.falhou) semVideo();
  pular.addEventListener('click', () => sai(true), o); addEventListener('wheel', () => sai(true), o); addEventListener('touchmove', () => sai(true), o);
  addEventListener('keydown', (e) => { if (['Escape', 'ArrowDown', 'PageDown', 'End'].includes(e.key)) sai(true); }, o);
  addEventListener('focusin', (e) => { if (!caixa.contains(e.target)) sai(true); }, o);
}
