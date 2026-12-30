import { site } from '../data/negocio.js';
// sem Disallow mesmo com indexar: false. O Google precisa abrir a página para ler o "noindex" dela
export const GET = () => new Response(`User-agent: *\nAllow: /\n${site.indexar ? `\nSitemap: ${site.url}/sitemap.xml\n` : ''}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
