"""De foto op de brug, van dichtbij en in kleur: de polaroid. Zij zelf blijft ongemoeid."""
import sys
from PIL import Image, ImageOps
k = ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB').crop((796, 613, 1712, 1716)).resize((800, 964), Image.LANCZOS)
k.save('site/jessie-polaroid.webp', quality=74, method=6)
