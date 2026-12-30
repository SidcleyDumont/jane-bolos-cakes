// Gera public/heroi (vídeo em loop do bolo e foto de reserva) a partir de video-original/logo-reveal-vertical.mp4, que não é alterado.
// O filme recua a câmera sem parar; aqui cada quadro é compensado para o bolo ficar parado e o loop não dar salto. A logo fica fora do recorte.
// Uso: node scripts/preparar-heroi.mjs   (FFMPEG=caminho/ffmpeg, se ele não estiver no PATH)
import sharp from 'sharp'; import { execFileSync } from 'node:child_process'; import { mkdtempSync, mkdirSync, readdirSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url)), ff = (...a) => execFileSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' });
const INI = 6, DUR = 3.95, LENTO = 1.65, FUSAO = 1.2, W = 1080, H = 686; // recorte no quadro de 9,75 s: x -50 a 530, y 468 a 836
// movimento medido do bolo, de 5,75 s a 9,75 s, a cada 0,25 s: escala e descida em torno do ponto (240, 680)
const ESC = [1.14, 1.125, 1.1113, 1.0975, 1.0863, 1.075, 1.065, 1.055, 1.0475, 1.0388, 1.0325, 1.0263, 1.02, 1.0138, 1.0088, 1.0037, 1], DY = [35.63, 31.5, 27.75, 24.38, 21.13, 18.38, 15.63, 13.25, 11.25, 9.25, 7.63, 5.88, 4.5, 3.25, 2.13, 1, 0];
// curva suave (polinômio de 4º grau por mínimos quadrados), para não tremer entre as medidas
function curva(v) { const n = 5, A = Array.from({ length: n }, () => Array(n + 1).fill(0)); v.forEach((y, i) => { const x = i / 16; for (let r = 0; r < n; r++) { for (let c = 0; c < n; c++) A[r][c] += x ** (r + c); A[r][n] += y * x ** r; } });
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= k * A[i][c]; } }
  return (t) => A.reduce((s, l, i) => s + (l[n] / l[i]) * ((t - 5.75) / 4) ** i, 0); }
const esc = curva(ESC), dy = curva(DY), T = mkdtempSync(join(tmpdir(), 'heroi-')), O = join(raiz, 'public/heroi'); mkdirSync(O, { recursive: true });
ff('-ss', String(INI), '-t', String(DUR), '-i', join(raiz, 'video-original/logo-reveal-vertical.mp4'), '-an', join(T, 'a%03d.png'));
const fs = readdirSync(T).filter((f) => f[0] === 'a').sort(), M = 170, B = 60;
// fora do quadro original, o cenário continua espelhado e desfocado
const den = Buffer.from(`<svg width="${480 + 2 * M}" height="${854 + B}"><defs><linearGradient id="g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect x="${M}" width="480" height="${854 + B}" fill="url(#g)"/></svg>`);
await Promise.all([0, 1, 2, 3].map(async (z) => { for (let i = z; i < fs.length; i += 4) {
  const t = INI + i / 24, s = esc(t), largo = await sharp(join(T, fs[i])).extend({ left: M, right: M, bottom: B, extendWith: 'mirror' }).png().toBuffer();
  const nitido = await sharp(largo).ensureAlpha().composite([{ input: den, blend: 'dest-in' }]).png().toBuffer(), q = await sharp(largo).blur(9).composite([{ input: nitido }]).removeAlpha().png().toBuffer();
  const k = (2 * W) / 580 / s, lw = Math.round((480 + 2 * M) * k), lh = Math.round((854 + B) * k), x = Math.round((M + 240 + (-50 - 240) * s) * k), y = Math.round((680 + dy(t) + (468 - 680) * s) * k);
  const g = await sharp(q).resize(lw, lh, { kernel: 'lanczos3', fit: 'fill' }).extract({ left: x, top: y, width: 2 * W, height: 2 * H }).png({ compressionLevel: 1 }).toBuffer(); await sharp(g).resize(W, H).png({ compressionLevel: 1 }).toFile(join(T, `b${String(i).padStart(3, '0')}.png`)); } }));
// mais lento, com quadros intermediários, e fim fundido no começo
const total = (fs.length / 24) * LENTO, fim = total - FUSAO, mestre = join(T, 'm.mkv');
ff('-framerate', '24', '-i', join(T, 'b%03d.png'), '-filter_complex', `[0:v]setpts=${LENTO}*PTS,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,cas=0.35,split[a][b];[a]trim=${FUSAO}:${total.toFixed(3)},setpts=PTS-STARTPTS[p];[b]trim=0:${FUSAO},setpts=PTS-STARTPTS[q];[p][q]xfade=transition=fade:duration=${FUSAO - 0.1}:offset=${(fim - FUSAO).toFixed(3)},format=yuv420p`, '-c:v', 'libx264', '-crf', '8', '-preset', 'fast', mestre);
ff('-ss', '0', '-i', mestre, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', join(O, 'bolo.webp'));
for (const [n, w, q9, q4] of [['bolo', W, 38, 25], ['bolo-p', 720, 38, 26]]) {
  ff('-i', mestre, '-an', '-vf', `scale=${w}:-2:flags=lanczos`, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(q9), '-row-mt', '1', '-cpu-used', '2', '-g', '60', '-pix_fmt', 'yuv420p', join(O, n + '.webm'));
  ff('-i', mestre, '-an', '-vf', `scale=${w}:-2:flags=lanczos`, '-c:v', 'libx264', '-crf', String(q4), '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(O, n + '.mp4'));
}
rmSync(T, { recursive: true });
