# Makes 480px-wide copies of every photo in img/ (into img/sm/) for phones.
import os
from PIL import Image
here = os.path.join(os.path.dirname(__file__), '..', 'img')
out = os.path.join(here, 'sm'); os.makedirs(out, exist_ok=True)
n = 0
for f in os.listdir(here):
    if not f.endswith('.webp'): continue
    src, dst = os.path.join(here, f), os.path.join(out, f)
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): continue
    im = Image.open(src)
    if im.width > 480: im = im.resize((480, round(im.height * 480 / im.width)), Image.LANCZOS)
    im.save(dst, 'WEBP', quality=74, method=6); n += 1
print('small images made:', n)
