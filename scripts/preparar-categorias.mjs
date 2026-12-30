// Gera public/categorias (WebP em três larguras) a partir de imagens-ilustrativas. Uso: node scripts/preparar-categorias.mjs
import sharp from 'sharp'; import { mkdir, readdir } from 'node:fs/promises';
const de = new URL('../imagens-ilustrativas/', import.meta.url), para = new URL('../public/categorias/', import.meta.url);
const cam = (u) => decodeURIComponent(u.pathname).replace(/^\/([A-Z]:)/i, '$1');
await mkdir(cam(para), { recursive: true });
for (const f of (await readdir(cam(de))).filter((n) => n.endsWith('.jpg'))) {
  const largura = (await sharp(cam(de) + f).metadata()).width;
  for (const w of [640, 1080, 1600]) if (w <= largura) await sharp(cam(de) + f).resize(w).webp({ quality: 78, effort: 6 }).toFile(`${cam(para)}${f.slice(0, -4)}-${w}.webp`);
}
