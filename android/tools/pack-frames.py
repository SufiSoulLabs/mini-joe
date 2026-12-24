"""Crops every animation to its own tight box (so Joe blocks as little of the screen as possible) and writes WebP + index.txt."""
import glob, os, re, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/joe-frames'
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../app/src/main/assets/' + (sys.argv[2] if len(sys.argv) > 2 else 'joe')); os.makedirs(dst, exist_ok=True)
for f in glob.glob(dst + '/*'): os.remove(f)
FPS = dict(walkl=22, walkr=22, talk=10, wave=12, laugh=14, sip=4, dangle=9, write=6, study=6, fly=20, hover=12, hero=12, power=13, drop=20, land=15, rise=20, dashl=33, dashr=33, clingl=8, clingr=8, diya=9, three=10, tostretch=20, tothink=20, tosip=20, tonamaste=20, tohero=20, tosit=20)
K = 2.8; FEET_X, FEET_Y = 150 * K, 240 * K
groups = {}
for f in glob.glob(src + '/*.png'):
    n, i = re.match(r'(\w+)_(\d+)\.png', os.path.basename(f)).groups(); groups.setdefault(n, {})[int(i)] = Image.open(f).convert('RGBA')
if 'hero' in groups:   # one Joe becomes three: two more step out of him, made of light at first. 0-5 out, 6-13 standing (loops), then 5-0 back
    def ghost(im, light, a):
        g = Image.blend(im, Image.merge('RGBA', [im.getchannel('A').point(lambda v, c=c: c) for c in (255, 214, 130)] + [im.getchannel('A')]), light); g.putalpha(im.getchannel('A').point(lambda v: int(v * a))); return g
    hero = groups['hero']; out = {}
    for i in range(14):
        k = min(1, (i + 1) / 6); e = 1 - (1 - k) ** 2; c = Image.new('RGBA', (int(560 * K), hero[0].height)); mid = int(130 * K)
        for side, pose in ((-1, 'namaste'), (1, 'think')):
            c.alpha_composite(ghost(groups[pose][0], .85 * (1 - k), .35 + .65 * k), (mid + int(side * 84 * K * e), 0))
        c.alpha_composite(hero[i * 2 % 16], (mid, 0)); out[i] = c
    groups['three'] = out
lines = []; jobs = []; pool = ThreadPoolExecutor(os.cpu_count())   # Pillow lets go of the lock while it compresses
for n, fr in sorted(groups.items()):
    feet = FEET_X + (130 * K if n == 'three' else 0)
    boxes = [im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox() for im in fr.values()]
    x0, y0 = min(b[0] for b in boxes) - 1, min(b[1] for b in boxes) - 1; x1, y1 = max(b[2] for b in boxes) + 1, max(b[3] for b in boxes) + 1
    for i, im in fr.items(): jobs.append(pool.submit(im.crop((x0, y0, x1, y1)).save, f'{dst}/{n}_{i}.webp', quality=90, alpha_quality=90, method=4))
    lines.append(f'{n} {len(fr)} {x1-x0} {y1-y0} {feet-x0:.0f} {FEET_Y-y0:.0f} {FPS.get(n, 1)}')
for j in jobs: j.result()
open(dst + '/index.txt', 'w').write('\n'.join(lines) + '\n'); print('\n'.join(lines))
