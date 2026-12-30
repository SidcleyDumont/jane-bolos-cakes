// Eventos de medição. Sem ferramenta instalada (window.gtag) nada é enviado, guardado nem baixado. Nenhum dado pessoal entra aqui.
const envia = (nome, dados) => window.gtag?.('event', nome, dados);
const secao = (e) => e.closest('section[id], footer[id]')?.id || (e.closest('.intro') ? 'filme' : e.closest('.flutuante') ? 'botao-fixo' : e.closest('section')?.classList[0] || e.closest('section')?.getAttribute('aria-labelledby')?.slice(2) || 'pagina');
document.addEventListener('click', (ev) => {
  const a = ev.target.closest?.('a[href]'); if (!a) return; const h = a.href, onde = secao(a);
  if (h.startsWith('https://wa.me/')) envia('clique_whatsapp', { secao: onde, produto: a.closest('.galeria') ? 'galeria: ' + document.querySelector('.galeria-texto [data-legenda]').textContent : a.dataset.wa || 'geral' });
  else if (h.includes('instagram.com')) envia('clique_instagram', { secao: onde }); else if (h.includes('google.com/maps')) envia('clique_mapa', { secao: onde });
});
const vista = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { vista.unobserve(e.target); envia('viu_secao', { secao: e.target.id }); } }), { rootMargin: '-45% 0px -45% 0px' });
for (const id of ['precos', 'cardapio']) vista.observe(document.getElementById(id));
