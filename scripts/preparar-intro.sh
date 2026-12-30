#!/usr/bin/env bash
# Gera as versões web da abertura a partir de video-original/logo-reveal-vertical.mp4 (o original não é alterado).
# alta: o quadro inteiro, com um pouco de cenário a mais em cima e embaixo, para telas mais compridas que o vídeo não cortarem o prato.
# larga: o quadro inteiro no centro, com o cenário das bordas continuando para os lados, cada vez mais fora de foco, até o bordô. Sem esticar.
set -euo pipefail; cd "$(dirname "$0")/.."; ffmpeg() { "${FFMPEG:-ffmpeg}" "$@"; }; V=video-original/logo-reveal-vertical.mp4; O=public/intro; T=$(mktemp -d); mkdir -p $O
# máscaras para continuar o cenário dos lados (larga)
node - "$(cygpath -m "$T" 2>/dev/null || echo "$T")" <<'P'
const T = process.argv[2], fs = require('fs'), W = 480, H = 854, F = 78, L = 1518, m = (L - W) / 2;
const sv = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
function pgm(n, f, mx = 65535) {
  const p = mx > 255 ? 2 : 1, b = Buffer.alloc(L * H * p);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) p === 2 ? b.writeUInt16BE(f(x, y), (y * L + x) * 2) : (b[y * L + x] = f(x, y));
  fs.writeFileSync(`${T}/${n}.pgm`, Buffer.concat([Buffer.from(`P5 ${L} ${H} ${mx}\n`), b]));
}
const espelho = (d) => { const r = d % (2 * F); return r < F ? r : 2 * F - 1 - r; };
const lado = Array.from({ length: L }, (_, x) => x < m ? espelho(m - 1 - x) : x >= m + W ? W - 1 - espelho(x - m - W) : x - m);
pgm('x', (x) => lado[x]); pgm('y', (x, y) => y);
const fora = Array.from({ length: L }, (_, x) => Math.max(m - x, x - m - W + 1, 0));
for (const [n, a, b] of [['d1', -6, 16], ['d2', 14, 90], ['d3', 60, 230]]) pgm(n, (x) => fora[x] ? Math.round(255 * sv((fora[x] - a) / (b - a))) : 0, 255);
pgm('e', (x) => Math.round(255 * (1 - 0.97 * sv((fora[x] + 20) / 500))), 255);
P
X="-an -movflags +faststart -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p"; W="-an -c:v libvpx-vp9 -b:v 0 -row-mt 1 -cpu-used 2 -g 48 -pix_fmt yuv420p"
ALTA="[0:v]split=3[a][b][c];[b]crop=480:40:0:0,vflip,gblur=sigma=3[t];[c]crop=480:40:0:814,vflip,gblur=sigma=3[r];[t][a][r]vstack=3,scale=720:1400:flags=lanczos,cas=0.35,format=yuv420p"
i="-loop 1 -r 24 -i"; LARGA="[0:v]format=gbrp[v];[v][1:v][2:v]remap,format=gbrp,split=4[a][b][c][d];[b]gblur=sigma=7[b1];[c]gblur=sigma=24:steps=2[c1];[d]gblur=sigma=62:steps=3[e1];[3:v]format=gbrp[d1];[4:v]format=gbrp[d2];[5:v]format=gbrp[d3];[a][b1][d1]maskedmerge[p];[p][c1][d2]maskedmerge[u];[u][e1][d3]maskedmerge[q];[6:v]format=gbrp[e];color=0x150309:s=1518x854:r=24,format=gbrp[k];[k][q][e]maskedmerge,scale=1600:900:flags=lanczos,cas=0.3,format=yuv420p"
M="$i $T/x.pgm $i $T/y.pgm $i $T/d1.pgm $i $T/d2.pgm $i $T/d3.pgm $i $T/e.pgm"
ffmpeg -v error -y -i $V -filter_complex "$ALTA" -c:v libx264 -crf 8 -preset ultrafast -an $T/alta.mkv & ffmpeg -v error -y -i $V $M -filter_complex "$LARGA" -t 10 -c:v libx264 -crf 8 -preset ultrafast -an $T/larga.mkv & wait
# A passagem para o site começa em 7 s (data/abertura-video.js), então os arquivos guardam só os primeiros 7,8 s: o resto seria baixado sem nunca aparecer.
# "leve" é o mesmo filme em quadro menor, usado só quando o navegador avisa que a rede é lenta.
D=7.8
vp9() { ffmpeg -v error -y -t $D -i $T/$1.mkv -vf scale=$2:-2:flags=lanczos $W -crf $3 -pass 1 -passlogfile $T/p-$4 -f null - && ffmpeg -v error -y -t $D -i $T/$1.mkv -vf scale=$2:-2:flags=lanczos $W -auto-alt-ref 1 -lag-in-frames 25 -crf $3 -pass 2 -passlogfile $T/p-$4 $O/$4.webm; }
h264() { ffmpeg -v error -y -t $D -i $T/$1.mkv -vf scale=$2:-2:flags=lanczos $X -crf $3 $O/$4.mp4; }
vp9 alta 720 45 alta & vp9 larga 1600 45 larga & vp9 alta 480 50 alta-leve & vp9 larga 1072 50 larga-leve & wait
h264 alta 720 29 alta & h264 larga 1600 29 larga & h264 alta 480 30 alta-leve & h264 larga 1072 30 larga-leve & wait
for n in larga alta; do ffmpeg -v error -y -ss 8.6 -i $T/$n.mkv -frames:v 1 -c:v libwebp -quality 78 $O/$n.webp; done
