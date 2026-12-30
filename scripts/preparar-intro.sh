#!/usr/bin/env bash
# Gera as versões web da abertura a partir de video-original/logo-reveal-vertical.mp4 (o original não é alterado).
# alta: o quadro inteiro, com um pouco de cenário a mais em cima e embaixo, para telas mais compridas que o vídeo não cortarem o prato.
# larga: o quadro inteiro no centro, com o cenário das bordas continuando para os lados, cada vez mais fora de foco, até o bordô. Sem esticar.
set -euo pipefail; cd "$(dirname "$0")/.."; V=video-original/logo-reveal-vertical.mp4; O=public/intro; T=$(mktemp -d); mkdir -p $O
python3 - "$T" <<'P'
import sys, array
T = sys.argv[1]; W, H, F, E = 480, 854, 78, 40; L = 1518; m = (L - W)//2
sv = lambda t: (lambda x: x*x*(3-2*x))(max(0, min(1, t)))
def pgm(n, w, h, f, mx=65535):
    linhas = array.array('H' if mx > 255 else 'B', (f(x, y) for y in range(h) for x in range(w)))
    if mx > 255: linhas.byteswap()
    open(f'{T}/{n}.pgm', 'wb').write(b'P5 %d %d %d\n' % (w, h, mx) + linhas.tobytes())
def espelho(d): r = d % (2*F); return r if r < F else 2*F - 1 - r
lado = [espelho(m - 1 - x) if x < m else W - 1 - espelho(x - m - W) if x >= m + W else x - m for x in range(L)]
pgm('x', L, H, lambda x, y: lado[x]); pgm('y', L, H, lambda x, y: y)
fora = [max(m - x, x - m - W + 1, 0) for x in range(L)]
for n, a, b in (('d1', -6, 16), ('d2', 14, 90), ('d3', 60, 230)): pgm(n, L, H, lambda x, y: round(255*sv((fora[x] - a*(fora[x] > 0 or a > 0))/(b - a)) if fora[x] else 0), 255)
esc = [round(255*(1 - .97*sv((d + 20)/500))) for d in fora]; pgm('e', L, H, lambda x, y: esc[x], 255)
P
X="-an -movflags +faststart -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p"; W="-an -c:v libvpx-vp9 -b:v 0 -row-mt 1 -cpu-used 2 -g 48 -pix_fmt yuv420p"
ALTA="[0:v]split=3[a][b][c];[b]crop=480:40:0:0,vflip,gblur=sigma=3[t];[c]crop=480:40:0:814,vflip,gblur=sigma=3[r];[t][a][r]vstack=3,scale=720:1400:flags=lanczos,cas=0.35,format=yuv420p"
i="-loop 1 -r 24 -i"; LARGA="[0:v]format=gbrp[v];[v][1:v][2:v]remap,format=gbrp,split=4[a][b][c][d];[b]gblur=sigma=7[b1];[c]gblur=sigma=24:steps=2[c1];[d]gblur=sigma=62:steps=3[e1];[3:v]format=gbrp[d1];[4:v]format=gbrp[d2];[5:v]format=gbrp[d3];[a][b1][d1]maskedmerge[p];[p][c1][d2]maskedmerge[u];[u][e1][d3]maskedmerge[q];[6:v]format=gbrp[e];color=0x150309:s=1518x854:r=24,format=gbrp[k];[k][q][e]maskedmerge,scale=1600:900:flags=lanczos,cas=0.3,format=yuv420p"
M="$i $T/x.pgm $i $T/y.pgm $i $T/d1.pgm $i $T/d2.pgm $i $T/d3.pgm $i $T/e.pgm"
ffmpeg -v error -y -i $V -filter_complex "$ALTA" -c:v libx264 -crf 8 -preset ultrafast -an $T/alta.mkv & ffmpeg -v error -y -i $V $M -filter_complex "$LARGA" -t 10 -c:v libx264 -crf 8 -preset ultrafast -an $T/larga.mkv & wait
ffmpeg -v error -y -i $T/alta.mkv $X -crf 28 $O/alta.mp4 & ffmpeg -v error -y -i $T/larga.mkv $X -crf 28 $O/larga.mp4 & ffmpeg -v error -y -i $T/alta.mkv $W -crf 44 $O/alta.webm & ffmpeg -v error -y -i $T/larga.mkv $W -crf 44 $O/larga.webm & wait
for n in larga alta; do ffmpeg -v error -y -ss 8.6 -i $T/$n.mkv -frames:v 1 -c:v libwebp -quality 78 $O/$n.webp; done
