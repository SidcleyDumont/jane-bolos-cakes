"""Leva os recortes (PNG com transparencia, feitos com rembg a partir de fotos-originais) para public/bolos.
Uso: python3 scripts/preparar-recortes.py PASTA. So tira o fundo: nada e redesenhado no bolo."""
import sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = Path(__file__).resolve().parent.parent; O = R / "public/bolos"; O.mkdir(exist_ok=True)
def um(p):
    src = Image.open(p).convert("RGBA"); a = np.asarray(src.getchannel("A")).astype(float)
    a = np.clip((a - 60) * 255 / 170, 0, 255); l, k = nd.label(a > 40); z = nd.sum(a > 40, l, range(1, k + 1))
    a = np.where(np.isin(l, [i + 1 for i, s in enumerate(z) if s > 2500]), a, 0); a = nd.gaussian_filter(nd.grey_erosion(a, 3), .7)
    src.putalpha(Image.fromarray(a.astype("uint8"))); im = src.crop(src.getchannel("A").point(lambda v: 255 if v > 30 else 0).getbbox())
    for h in (700, 1300): im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save(O / f"{p.stem}-{h}.webp", quality=82, method=5)
    return f"{p.stem} {im.width} {im.height}"
if __name__ == "__main__":
    print("\n".join(ThreadPoolExecutor(4).map(um, sorted(Path(sys.argv[1]).glob("*.png")))))
