"""Foto bij het kennismaken: uitsnede en zwart-witdruk. Zij zelf blijft ongemoeid."""
import sys, numpy as np
from PIL import Image, ImageOps
im = ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB').crop((170, 40, 1642, 1880)).resize((960, 1200), Image.LANCZOS)
g = np.asarray(im).astype(float) @ np.array([.3, .5, .2])
lo, hi = np.percentile(g, (1, 99.5)); g = np.clip((g - lo) / (hi - lo), 0, 1) ** .9
g += np.random.default_rng(1).normal(0, .02, g.shape); g = np.clip(g, 0, 1)[..., None]
a, b = np.array([15, 13, 13]), np.array([244, 239, 230])
Image.fromarray((a + (b - a) * g).astype('uint8')).save('site/jessie-op-de-brug.webp', quality=60, method=6)   # zonder locatiegegevens
# dezelfde foto dichterbij en in kleur: de polaroid
k = ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB').crop((796, 613, 1712, 1716)).resize((800, 964), Image.LANCZOS)
k.save('site/jessie-polaroid.webp', quality=74, method=6)
