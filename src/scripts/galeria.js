const g = document.querySelector('[data-galeria]'), q = (s) => g.querySelector(s), qa = (s) => [...g.querySelectorAll(s)];
const palco = q('[data-palco]'), slides = qa('[data-slide]'), minis = qa('[data-ir]'), dlg = q('[data-ampliada]'), grande = q('[data-ampliada-img]'), pausa = q('[data-pausa]'), legendas = qa('[data-legenda]'), quero = q('.galeria-texto .ligacao');
const N = slides.length, TEMPO = 4000, ESPERA = 6000, calmo = matchMedia('(prefers-reduced-motion: reduce)');
let pos = 0, alvo = 0, quadro = 0, visivel = false, parada = calmo.matches, foco = false, ate = 0, relogio = 0, mouse = false;
const mod = (n) => ((n % N) + N) % N;
const carrega = (i) => { const im = slides[mod(i)].querySelector('img'); if (im.dataset.src) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; delete im.dataset.srcset; } };
function desenha() {
  slides.forEach((s, i) => { let d = mod(i - pos + N / 2) - N / 2; const fora = Math.abs(d) >= 1; if (s.hidden !== fora) s.hidden = fora; if (!fora) { s.style.setProperty('--d', d.toFixed(4)); s.style.zIndex = d > 0 ? 2 : 1; } });
}
function anda() { const d = alvo - pos; if (Math.abs(d) < 0.001 || calmo.matches) { pos = alvo = mod(alvo); quadro = 0; } else { pos += d * 0.075; quadro = requestAnimationFrame(anda); } desenha(); }
function marca() {
  const i = mod(Math.round(alvo)), s = slides[i];
  [i, i + 1, i - 1].forEach(carrega); legendas.forEach((l) => { if (l.textContent !== s.dataset.legendaTexto) { l.textContent = s.dataset.legendaTexto; if (!calmo.matches) l.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }); } }); g.classList.toggle('clara', s.dataset.claro === '1');
  quero.href = s.dataset.waBolo;
  const m = minis[i], tira = m.closest('ol'); tira.scrollTo({ left: m.parentNode.offsetLeft - (tira.clientWidth - m.offsetWidth) / 2, behavior: calmo.matches ? 'auto' : 'smooth' });
  slides.forEach((x, k) => x.tabIndex = k === i ? 0 : -1);
  minis.forEach((m, k) => k === i ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current'));
  if (dlg.open) { grande.src = s.dataset.grande; grande.alt = s.querySelector('img').alt; }
}
function vai(n) { alvo = n; marca(); quadro ||= requestAnimationFrame(anda); arma(); }
const ir = (i) => { let d = mod(i - Math.round(alvo) + N / 2) - N / 2; vai(Math.round(alvo) + d); };
function arma() { clearTimeout(relogio); if (parada || !visivel || foco || mouse || arr || dlg.open || document.hidden) return; relogio = setTimeout(() => vai(Math.round(alvo) + 1), Math.max(TEMPO, ate - Date.now())); }
const mexeu = () => { ate = Date.now() + ESPERA; arma(); };
let arr = null, arrastou = false;
palco.addEventListener('pointerdown', (e) => { if (e.button) return; cancelAnimationFrame(quadro); quadro = 0; arr = { x: e.clientX, y: e.clientY, p: pos, t: e.timeStamp, ativo: false }; arrastou = false; arma(); });
addEventListener('pointermove', (e) => { if (!arr) return; const d = e.clientX - arr.x; if (!arr.ativo && Math.abs(d) > 7) { arr.ativo = arrastou = true; palco.classList.add('arrasta'); [1, -1].forEach((k) => carrega(Math.round(arr.p) + k)); } if (arr.ativo) { pos = arr.p - Math.max(-0.98, Math.min(0.98, d / palco.clientWidth)); desenha(); } });
const solta = (e) => { if (!arr) return; const a = arr; arr = null; palco.classList.remove('arrasta'); const d = e.clientX - a.x, v = d / Math.max(1, e.timeStamp - a.t); mexeu(); vai(a.ativo && e.type === 'pointerup' && (Math.abs(d) > palco.clientWidth * 0.18 || Math.abs(v) > 0.4) ? Math.round(a.p) - Math.sign(d) : Math.round(a.p)); };
addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
slides.forEach((s) => { s.addEventListener('dragstart', (e) => e.preventDefault()); s.addEventListener('click', () => { if (arrastou) { arrastou = false; return; } dlg.showModal(); marca(); arma(); }); });
qa('[data-anterior]').forEach((b) => b.addEventListener('click', () => { mexeu(); vai(Math.round(alvo) - 1); }));
qa('[data-proximo]').forEach((b) => b.addEventListener('click', () => { mexeu(); vai(Math.round(alvo) + 1); }));
minis.forEach((m, i) => m.addEventListener('click', () => { mexeu(); ir(i); }));
g.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); mexeu(); vai(Math.round(alvo) + d); } });
const icone = () => { pausa.classList.toggle('parada', parada); pausa.setAttribute('aria-label', parada ? 'Retomar a troca automática' : 'Pausar a troca automática'); };
pausa.addEventListener('click', () => { parada = !parada; ate = 0; icone(); arma(); });
q('[data-fechar]').addEventListener('click', () => dlg.close()); dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { mexeu(); slides[mod(Math.round(alvo))].focus({ preventScroll: true }); });
palco.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { mouse = true; arma(); } }); palco.addEventListener('pointerleave', () => { mouse = false; arma(); });
g.addEventListener('focusin', (e) => { foco = e.target.matches(':focus-visible'); arma(); }); g.addEventListener('focusout', () => { foco = false; arma(); });
document.addEventListener('visibilitychange', arma); calmo.addEventListener('change', () => { parada = calmo.matches; icone(); arma(); });
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) [0, 1, -1].forEach((k) => carrega(Math.round(alvo) + k)); arma(); }, { threshold: 0.4 }).observe(palco);
icone(); desenha();
