// Vídeo do bolo na Hero: carrega depois do essencial, pausa fora da tela e deixa a foto no lugar se não puder tocar.
export function boloVivo(caixa) {
  const v = caixa.querySelector('video'), c = navigator.connection || {}; let quer = false, pedido = false;
  const poupa = c.saveData || /2g/.test(c.effectiveType || ''), safari = /iP(hone|ad)|^((?!chrom|android).)*safari/i.test(navigator.userAgent);
  const leve = Math.max(caixa.offsetWidth * Math.min(devicePixelRatio, 2), 0) < 760 || (c.downlink && c.downlink < 1.5);
  v.addEventListener('playing', () => caixa.classList.add('tocando')); v.addEventListener('error', () => { caixa.classList.remove('tocando'); v.removeAttribute('src'); quer = false; });
  const aplica = () => { if (quer && v.getAttribute('src')) v.play().catch(() => {}); else v.pause(); }; // reprodução negada: fica a foto
  return {
    carrega() { if (pedido || poupa) return; pedido = true; v.muted = true; v.src = v.dataset[leve ? 'p' : 'g'] + (!safari && v.canPlayType('video/webm; codecs="vp9"') ? '.webm' : '.mp4'); v.preload = 'auto'; aplica(); },
    toca(sim) { if (sim === quer) return; quer = sim; aplica(); },
  };
}
