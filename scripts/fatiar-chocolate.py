"""Transforma video-original/chocolate.mp4 nos quadros da abertura. Uso: python3 scripts/fatiar-chocolate.py (precisa de ffmpeg e Pillow)
Para em 5,3 s de proposito: depois disso o video mostra um bolo que nao e da Jane."""
import subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent.parent
def suave(t): t = min(1, max(0, t)); return t * t * (3 - 2 * t)
with tempfile.TemporaryDirectory() as d:
    subprocess.run(["ffmpeg", "-v", "error", "-t", "5.3", "-i", str(R / "video-original/chocolate.mp4"), "-an", "-vf", "fps=18", d + "/%03d.png"], check=True)
    def um(p):
        i = int(p.stem) - 1; im = Image.open(p).convert("RGB")
        im.save(R / f"public/chocolate/largo/{i:03d}.webp", quality=66, method=6)
        cx = 667 + 125 * suave((i - 40) / 45)  # acompanha o fio de chocolate
        im.crop((round(cx - 250), 0, round(cx + 250), 720)).save(R / f"public/chocolate/alto/{i:03d}.webp", quality=64, method=6)
    fs = sorted(Path(d).glob("*.png")); list(ThreadPoolExecutor(4).map(um, fs)); print(len(fs), "quadros")
