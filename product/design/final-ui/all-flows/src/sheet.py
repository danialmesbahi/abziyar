# make side-by-side contact sheets of a flow screenshot: python3 sheet.py name
import sys, math
from PIL import Image
name = sys.argv[1]; scale = float(sys.argv[2]) if len(sys.argv) > 2 else 0.6
im = Image.open(f'shots/{name}.png'); w, h = im.size
im = im.resize((int(w * scale), int(h * scale)), Image.LANCZOS)
w, h = im.size; H = 2000
strips = [im.crop((0, i * H, w, min(h, (i + 1) * H))) for i in range(math.ceil(h / H))]
out = []
for i in range(0, len(strips), 2):
    pair = strips[i:i + 2]
    c = Image.new('RGB', (w * len(pair), H), 'white')
    for j, st in enumerate(pair): c.paste(st, ((len(pair) - 1 - j) * w, 0))
    fn = f'shots/{name}_s{i//2}.png'; c.save(fn); out.append(fn)
print(' '.join(out))
