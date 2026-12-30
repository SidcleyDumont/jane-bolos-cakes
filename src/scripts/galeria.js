const g = document.querySelector('[data-galeria]'), q = (s) => g.querySelector(s), qa = (s) => [...g.querySelectorAll(s)];
const palco = q('[data-palco]'), slides = qa('[data-slide]'), minis = qa('[data-ir]'), dlg = q('[data-ampliada]'), grande = q('[data-ampliada-img]'), pausa = q('[data-pausa]'), legendas = qa('[data-legenda]'), quero = q('.galeria-texto .ligacao');
const N = slides.length, TEMPO = 4000, ESPERA = 6000, mq = matchMedia('(prefers-reduced-motion: reduce)');
// movimento reduzido: não passa sozinho nem desliza, a não ser que a pessoa tenha pedido movimento em "Assistir à abertura"
const calmo = { get matches() { return mq.matches && !document.documentElement.classList.contains('quer-movimento'); } };
let pos = 0, alvo = 0, quadro = 0, visivel = false, parada = calmo.matches, foco = false, ate = 0, relogio = 0, salto = null, vez = 0;
const mod = (n) => ((n % N) + N) % N;
const carrega = (i) => { const im = slides[mod(i)].querySelector('img'); if (im.dataset.src) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; delete im.dataset.srcset; } };
const pronta = (i) => { const im = slides[mod(i)].querySelector('img'); return !im.dataset.src && im.complete; };
function desenha() {
  // salto: miniatura distante. A foto da tela faz o papel da vizinha da escolhida, e as do meio não aparecem
  slides.forEach((s, i) => { let d = salto?.de === i ? salto.em - pos : salto?.tapa === i ? N : mod(i - pos + N / 2) - N / 2; const fora = Math.abs(d) >= 1; if (s.hidden !== fora) s.hidden = fora; if (!fora) { s.style.setProperty('--d', d.toFixed(4)); s.style.zIndex = d > 0 ? 2 : 1; } });
}
let antes = 0; // o passo segue o tempo real: mesma velocidade em tela de 60 ou 120 Hz e em aparelho lento
function anda(t) { const dt = antes ? Math.min(60, t - antes) : 16.7; antes = t; const d = alvo - pos; if (Math.abs(d) < 0.001 || calmo.matches) { pos = alvo = mod(alvo); salto = null; quadro = antes = 0; } else { pos += d * (1 - Math.exp(-dt * 0.00468)); quadro = requestAnimationFrame(anda); } desenha(); }
function marca() {
  const i = mod(Math.round(alvo)), s = slides[i];
  [i, i + 1, i - 1].forEach(carrega); legendas.forEach((l) => { if (l.textContent !== s.dataset.legendaTexto) { l.textContent = s.dataset.legendaTexto; if (!calmo.matches) l.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }); } }); g.classList.toggle('clara', s.dataset.claro === '1');
  quero.href = s.dataset.waBolo;
  const m = minis[i], tira = m.closest('ol'); tira.scrollTo({ left: m.parentNode.offsetLeft - (tira.clientWidth - m.offsetWidth) / 2, behavior: calmo.matches ? 'auto' : 'smooth' });
  slides.forEach((x, k) => x.tabIndex = k === i ? 0 : -1);
  minis.forEach((m, k) => k === i ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current'));
  if (dlg.open) { grande.src = s.dataset.grande; grande.alt = s.querySelector('img').alt; }
}
const assenta = () => { if (salto) { pos = alvo; salto = null; desenha(); } };
// a foto só entra depois de carregada (no máximo 2,5 s de espera): nunca passa uma cena vazia
function vai(n) {
  alvo = n; marca(); arma(); const v = ++vez, move = () => { if (v === vez && !arr) quadro ||= requestAnimationFrame(anda); };
  if (pronta(n)) move(); else Promise.race([slides[mod(n)].querySelector('img').decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 2500))]).then(move);
}
function ir(i) {
  assenta(); const a = Math.round(alvo), d = mod(i - a + N / 2) - N / 2;
  if (Math.abs(d) > 1 && !calmo.matches) { cancelAnimationFrame(quadro); quadro = antes = 0; const de = mod(Math.round(pos)); pos = a + d - Math.sign(d); salto = de === mod(pos) || de === i ? null : { de, em: pos, tapa: mod(pos) }; desenha(); }
  vai(a + d);
}
const passo = (d) => { assenta(); vai(Math.round(alvo) + d); };
function arma() { clearTimeout(relogio); if (parada || !visivel || foco || arr || dlg.open || document.hidden) return; relogio = setTimeout(passa, Math.max(TEMPO, ate - Date.now())); }
function passa() { const n = Math.round(alvo) + 1; carrega(n); if (pronta(n)) passo(1); else relogio = setTimeout(passa, 300); } // rede lenta: espera a próxima foto
const mexeu = () => { ate = Date.now() + ESPERA; arma(); };
let arr = null, arrastou = false;
palco.addEventListener('pointerdown', (e) => { if (e.button) return; assenta(); cancelAnimationFrame(quadro); quadro = antes = 0; arr = { x: e.clientX, y: e.clientY, p: pos, t: e.timeStamp, ativo: false }; arrastou = false; arma(); });
addEventListener('pointermove', (e) => { if (!arr) return; const d = e.clientX - arr.x; if (!arr.ativo && Math.abs(d) > 7) { arr.ativo = arrastou = true; palco.classList.add('arrasta'); [1, -1].forEach((k) => carrega(Math.round(arr.p) + k)); } if (arr.ativo) { pos = arr.p - Math.max(-0.98, Math.min(0.98, d / palco.clientWidth)); desenha(); } });
const solta = (e) => { if (!arr) return; const a = arr; arr = null; palco.classList.remove('arrasta'); const d = e.clientX - a.x, v = d / Math.max(1, e.timeStamp - a.t); mexeu(); vai(a.ativo && e.type === 'pointerup' && (Math.abs(d) > palco.clientWidth * 0.18 || Math.abs(v) > 0.4) ? Math.round(a.p) - Math.sign(d) : Math.round(a.p)); };
addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
slides.forEach((s) => { s.addEventListener('dragstart', (e) => e.preventDefault()); s.addEventListener('click', () => { if (arrastou) { arrastou = false; return; } dlg.showModal(); marca(); arma(); }); });
qa('[data-anterior]').forEach((b) => b.addEventListener('click', () => { mexeu(); passo(-1); }));
qa('[data-proximo]').forEach((b) => b.addEventListener('click', () => { mexeu(); passo(1); }));
minis.forEach((m, i) => m.addEventListener('click', () => { mexeu(); ir(i); }));
g.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); mexeu(); passo(d); } });
const icone = () => { pausa.classList.toggle('parada', parada); pausa.setAttribute('aria-label', parada ? 'Retomar a troca automática' : 'Pausar a troca automática'); };
pausa.addEventListener('click', () => { parada = !parada; ate = 0; icone(); arma(); });
q('[data-fechar]').addEventListener('click', () => dlg.close()); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { mexeu(); slides[mod(Math.round(alvo))].focus({ preventScroll: true }); });
// mouse em movimento sobre a galeria pausa; cursor esquecido parado não trava mais o ciclo
g.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) { ate = Math.max(ate, Date.now() + TEMPO); arma(); } });
g.addEventListener('focusin', (e) => { foco = e.target.matches(':focus-visible'); arma(); }); g.addEventListener('focusout', () => { foco = false; arma(); });
document.addEventListener('visibilitychange', arma); mq.addEventListener('change', () => { parada = calmo.matches; icone(); arma(); });
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) [0, 1, -1].forEach((k) => carrega(Math.round(alvo) + k)); arma(); }, { threshold: 0.4 }).observe(palco);
icone(); desenha();
