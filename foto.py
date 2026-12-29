"""Portret: uitsnede en zwart-witdruk op botkleur. Gezicht blijft ongemoeid."""
import sys, numpy as np
from PIL import Image, ImageOps, ImageFilter
im = ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB')
im.save('site/jessie-van-vugt.jpg', quality=84, optimize=True, progressive=True)      # origineel, voor zoekmachines
c = im.crop((112, 60, 912, 1024)); c = c.resize((800, int(964 * 800 / 800)), Image.LANCZOS)
g = np.asarray(ImageOps.autocontrast(c.convert('L'), cutoff=(1, .5))).astype(float) / 255
g = np.clip(g, 0, 1) ** .82; g = g + .16 * (g - .5) * (1 - abs(2 * g - 1))
g += np.random.default_rng(1).normal(0, .022, g.shape); g = np.clip(g, 0, 1)[..., None]
a, b = np.array([15, 13, 13]), np.array([244, 239, 230])
Image.fromarray((a + (b - a) * g).astype('uint8')).save('site/jessie-van-vugt-druk.webp', quality=58, method=6)
# tweede portret (lachend), zelfde uitsnede en in kleur: verschijnt op de site als polaroid
if len(sys.argv) > 2:
    k = ImageOps.exif_transpose(Image.open(sys.argv[2])).convert('RGB').crop((112, 60, 912, 1024))
    k.save('site/jessie-van-vugt-lacht.webp', quality=74, method=6)
