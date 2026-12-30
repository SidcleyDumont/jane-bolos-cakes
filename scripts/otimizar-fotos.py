"""Gera public/fotos a partir de fotos-originais (a pasta reservadas nunca entra). Uso: python3 scripts/otimizar-fotos.py"""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent
for f in sorted((R / "fotos-originais").glob("*.webp")):
    im = Image.open(f).convert("RGB")
    if f.stem == "doces-forminha-rosa":  # remove o resto de legenda dos stories no topo
        im = im.crop((0, 24, im.width, im.height))
    for w in (640, 1080, 1440) if f.stem == "doces-forminha-rosa" else (1440,):
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(R / f"public/fotos/{f.stem}-{w}.webp", quality=80 if w < 1440 else 84, method=6)
