// Fotos novas, miniaturas da galeria, fotos dos preços e vídeos da Jane.
// Uso: FFMPEG=caminho node scripts/preparar-materiais.mjs [VIDEO_DA_JANE.mp4]   (sem o vídeo, refaz só as fotos)
import sharp from 'sharp'; import fs from 'fs'; import { execFile } from 'child_process'; import { promisify } from 'util';
const [, , video] = process.argv, roda = promisify(execFile), ff = process.env.FFMPEG || 'ffmpeg', faz = (d) => fs.mkdirSync(d, { recursive: true });
['public/precos', 'public/videos', 'public/fotos/mini'].forEach(faz); const T = [];
for (const n of ['bolo-safari', 'bolo-fazenda', 'mesa-fazenda']) for (const w of [480, 899]) T.push(sharp(`fotos-originais/${n}.jpeg`).rotate().resize({ width: w }).webp({ quality: w > 500 ? 84 : 78 }).toFile(`public/fotos/${n}-${w}.webp`));
for (const w of [480, 960]) T.push(sharp('fotos-originais/bolo-animadinhos.webp').resize({ width: w }).webp({ quality: 82 }).toFile(`public/precos/mini-800-${w}.webp`));
for (const f of fs.readdirSync('fotos-originais').filter((f) => /^(bolo|mesa)-/.test(f))) T.push(sharp('fotos-originais/' + f).rotate().resize(112, 140, { fit: 'cover', position: /safari|fazenda/.test(f) ? 'centre' : 'centre' }).webp({ quality: 72 }).toFile(`public/fotos/mini/${f.replace(/\.\w+$/, '')}.webp`));
for (const w of [480, 960]) T.push(sharp('fotos-originais/mini-nono-ano.jpeg').extract({ left: 0, top: 285, width: 899, height: 1199 }).resize({ width: w, height: w * 4 / 3 }).webp({ quality: 84 }).toFile(`public/precos/mini-500-${w}.webp`)); // o bolo inteiro, na mesma proporção do de 800 g
for (const w of [480, 960]) T.push(sharp('fotos-originais/quilo-sem-topo.jpeg').extract({ left: 0, top: 433, width: 899, height: 1124 }).resize({ width: w, height: w * 5 / 4 }).webp({ quality: 84 }).toFile(`public/precos/quilo-${w}.webp`));
for (const w of [480, 960]) T.push(sharp('fotos-originais/topo-simples.jpeg').extract({ left: 0, top: 335, width: 899, height: 1124 }).resize({ width: w, height: w * 5 / 4 }).webp({ quality: 84 }).toFile(`public/precos/topo-simples-${w}.webp`));
// o original foi gravado espelhado até 82,7 s (o nome aparece ao contrário): desvira. O fim tem legenda embaixo e a marca do editor, que ficam fora do corte
const monta = async (nome, partes) => {
  const fio = partes.map(([a, b, y, vira], i) => `[0:v]trim=${a}:${b},setpts=PTS-STARTPTS,crop=476:596:0:${y}${vira ? ',hflip' : ''},eq=brightness=0.03:saturation=1.06,format=yuv420p,setsar=1,settb=1/30,fps=30[p${i}]`);
  let ant = 'p0', t = partes[0][1] - partes[0][0]; for (let i = 1; i < partes.length; i++) { fio.push(`[${ant}][p${i}]xfade=duration=0.4:offset=${(t - 0.4).toFixed(2)}[x${i}]`); ant = `x${i}`; t += partes[i][1] - partes[i][0] - 0.4; }
  const base = ['-v', 'error', '-y', '-i', video, '-filter_complex', fio.join(';'), '-map', `[${ant}]`, '-an'];
  await roda(ff, [...base, '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-crf', '25', '-preset', 'slow', '-movflags', '+faststart', `public/videos/${nome}.mp4`]); // o webm saiu maior
};
if (video) T.push(monta('jane-confeitando', [[1, 8, 190, 1], [9.5, 15, 190, 1], [16, 19, 190, 1], [22, 25, 190, 1], [82.85, 85.6, 130, 0]]), monta('topo-borboletas', [[79.6, 82.7, 130, 1], [82.85, 85.6, 130, 0]]));
await Promise.all(T);
if (video) await Promise.all([['jane-confeitando', 3], ['topo-borboletas', 4.5]].map(async ([n, t]) => { await roda(ff, ['-v', 'error', '-y', '-ss', String(t), '-i', `public/videos/${n}.mp4`, '-frames:v', '1', `public/videos/${n}.png`]); await sharp(`public/videos/${n}.png`).webp({ quality: 80 }).toFile(`public/videos/${n}.webp`); fs.unlinkSync(`public/videos/${n}.png`); }));
