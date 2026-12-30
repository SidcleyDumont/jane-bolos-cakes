// Vídeos curtos das seções: baixam perto da tela, tocam só enquanto aparecem e podem ser pausados.
const vivo = document.documentElement.classList.contains('vivo'), poupa = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '');
document.querySelectorAll('[data-filme]').forEach((f) => {
  const v = f.querySelector('video'), b = f.querySelector('button'); let quer = vivo && !poupa, perto = false; b.hidden = false; v.muted = true;
  const icone = () => { const p = v.paused; b.classList.toggle('parada', p); b.setAttribute('aria-label', p ? 'Reproduzir o vídeo' : 'Pausar o vídeo'); };
  const aplica = () => { if (quer && perto && !document.hidden) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => icone()); } else v.pause(); };
  v.addEventListener('playing', () => { f.classList.add('tocando'); icone(); }); v.addEventListener('pause', icone);
  v.addEventListener('error', () => { f.classList.remove('tocando'); b.hidden = true; }); // sem vídeo, fica a foto
  b.addEventListener('click', () => { quer = v.paused; perto = true; aplica(); }); document.addEventListener('visibilitychange', aplica);
  new IntersectionObserver(([e]) => { perto = e.isIntersecting; aplica(); }, { threshold: 0.2 }).observe(f); icone();
});
// menu: marca a seção em que a pessoa está e, no celular, traz o item para a vista
const faixa = document.querySelector('.nav ul'), itens = [...faixa.querySelectorAll('a')], alvos = itens.map((a) => document.querySelector(a.getAttribute('href')));
function onde() {
  let i = -1, melhor = -Infinity; alvos.forEach((s, k) => { const r = s.getBoundingClientRect(), t = r.top - innerHeight * 0.4; if (t <= 0 && r.bottom > innerHeight * 0.4 && t > melhor) { melhor = t; i = k; } }); if (innerHeight + scrollY >= document.body.scrollHeight - 4) i = itens.length - 1;
  if (itens[i]?.hasAttribute('aria-current')) return; itens.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  const a = itens[i]; if (a && faixa.scrollWidth > faixa.clientWidth) faixa.scrollTo({ left: a.offsetLeft - faixa.offsetLeft - (faixa.clientWidth - a.offsetWidth) / 2, behavior: vivo ? 'smooth' : 'auto' });
}
let espera = 0; addEventListener('scroll', () => { espera ||= setTimeout(() => { espera = 0; onde(); }, 120); }, { passive: true }); onde();
