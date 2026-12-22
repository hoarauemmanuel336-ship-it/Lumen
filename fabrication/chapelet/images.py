"""Du rendu brut aux deux images servies par le site : la grande, pour la
page où l'on prie, et la petite, pour le bloc de l'accueil. Leur nom porte
leur empreinte : le navigateur les garde un an, un nouveau dessin change le
nom. L'image couvre le rectangle CH_VUE de pages/accueil.js."""
import glob, hashlib, io, os, sys
from PIL import Image, ImageFilter
im = Image.frombytes('RGBA', (960, 1728), open(sys.argv[1], 'rb').read())
os.makedirs('racine/images', exist_ok=True)
for f in glob.glob('racine/images/chapelet-*.webp'): os.remove(f)
petit = im.convert('RGBa').resize((180, 324), Image.LANCZOS).convert('RGBA').filter(ImageFilter.UnsharpMask(.6, 60, 0))
for nom, i, q in (('grand', im, 92), ('petit', petit, 88)):
    b = io.BytesIO(); i.save(b, 'WEBP', quality=q, alpha_quality=95, method=6); b = b.getvalue()
    n = f'racine/images/chapelet-{nom}-{hashlib.md5(b).hexdigest()[:8]}.webp'
    open(n, 'wb').write(b); print(n, len(b) // 1024, 'Ko')
