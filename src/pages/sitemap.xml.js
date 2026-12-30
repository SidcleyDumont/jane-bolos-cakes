import { site } from '../data/negocio.js'; import { galeria, precos } from '../data/conteudo.js';
// uma página só, com as fotos reais dos bolos para a busca de imagens. Vazio enquanto indexar for false
const fotos = [...galeria.map((g) => `/fotos/${g.foto}-${g.quadro ? 899 : 1440}.webp`), ...[...precos.porQuilo, ...precos.minis].filter((p) => p.real).map((p) => `/precos/${p.foto}-960.webp`)];
export const GET = () => new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${site.indexar ? `<url><loc>${site.url}/</loc>\n${fotos.map((f) => `<image:image><image:loc>${site.url}${f}</image:loc></image:image>`).join('\n')}\n</url>\n` : ''}</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
