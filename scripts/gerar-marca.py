# Gera os tamanhos web da logo e os ícones a partir de identidade/. Uso: python3 scripts/gerar-marca.py
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent; O = R/'public/marca'; O.mkdir(exist_ok=True)
L = Image.open(R/'identidade/logo-mestre.png'); J = Image.open(R/'identidade/chapeu-mestre.png'); F = (36, 4, 16)
tam = lambda i, w: i.resize((w, round(w*i.height/i.width)), Image.LANCZOS)
for w in (360, 720, 1400): tam(L, w).save(O/f'logo-{w}.webp', quality=88, method=6, alpha_quality=95)
f = Image.new('RGB', (1200, 1200), F); a = tam(L, 1000); f.paste(a, (100, (1200-a.height)//2), a); f.save(O/'logo-fundo-bordo.png', optimize=True)
for n, t in (('favicon-32', 32), ('favicon-192', 192), ('apple-touch-icon', 180)):
    g = Image.new('RGB', (768, 768), F); a = tam(J, 700); g.paste(a, (34, (768-a.height)//2), a); g.resize((t, t), Image.LANCZOS).save(R/f'public/{n}.png', optimize=True)
