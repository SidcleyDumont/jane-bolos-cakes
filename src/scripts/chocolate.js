// Quadros do vídeo desenhados num canvas. Carrega primeiro poucos quadros espalhados e depois completa.
const suave = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
import { introFim } from './intro.js';
export function filme(caixa) {
  const tela = caixa.querySelector('canvas'), cx = tela.getContext('2d', { alpha: false }), N = +caixa.dataset.quadros;
  const alto = matchMedia('(max-aspect-ratio: 1/1)').matches, pasta = alto ? 'alto' : 'largo', im = Array(N);
  let quer = 0, feito = -1, pc = false, rolou = 0, pacote = null;
  const perto = (i) => { for (let d = 0; d < N; d++) { if (im[i - d]?.ok) return i - d; if (im[i + d]?.ok) return i + d; } return -1; };
  function desenha(forca) {
    const i = perto(quer); if (i < 0 || (i === feito && !forca)) return; feito = i;
    const f = im[i], W = tela.width, H = tela.height, s = Math.max(W / f.width, H / f.height) * (pc && !alto ? 1.2 : 1), w = f.width * s, h = f.height * s;
    const fio = alto ? 0.5 : 0.52 + 0.14 * suave((i - 40) / 45), alvo = pc && !alto ? 0.68 : 0.5;
    cx.drawImage(f, Math.min(0, Math.max(W - w, W * alvo - w * fio)), (H - h) * 0.55, w, h);
  }
  const aplica = () => { quer = Math.round(rolou * (N - 1)); desenha(); };
  function mede() { const k = Math.min(devicePixelRatio, 1.5); tela.width = Math.round(caixa.clientWidth * k); tela.height = Math.round(caixa.clientHeight * k); desenha(true); }
  const pega = (i) => new Promise((ok) => { if (im[i]) return ok(); const x = im[i] = new Image(); x.onload = () => { x.ok = true; if (Math.abs(i - quer) < 9) desenha(); ok(); }; x.onerror = ok; x.src = pacote ? 'data:image/webp;base64,' + pacote[i] : `${caixa.dataset.base ?? '/chocolate/'}${pasta}/${String(i).padStart(3, '0')}.webp`; });
  async function carrega() {
    if (caixa.dataset.pacote) pacote = await (await fetch(`${caixa.dataset.pacote}${pasta}.json`)).json(); // tudo em um arquivo, usado só na prévia
    const ordem = []; for (const p of [12, 6, 3, 1]) for (let i = 0; i < N; i += p) if (!ordem.includes(i)) ordem.push(i);
    await Promise.all(Array.from({ length: 6 }, async () => { while (ordem.length) await pega(ordem.shift()); }));
  }
  mede();
  // só depois da primeira tela pronta
  const depois = () => introFim.then(() => setTimeout(carrega, 600)); document.readyState === 'complete' ? depois() : addEventListener('load', depois, { once: true });
  return { mede, vai(p, ehPc) { if (pc !== ehPc) { pc = ehPc; feito = -1; } rolou = Math.min(1, Math.max(0, p)); aplica(); } };
}
