import sys, numpy as np
from PIL import Image
def find(path):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(int)
    m = (a[..., 0] < 44) & (a[..., 1] < 34) & (a[..., 2] < 30) & (a[..., 0] >= a[..., 2])
    ys, xs = np.nonzero(m)
    # keep the densest column band (Joe's hair+beard)
    hist = np.bincount(xs, minlength=a.shape[1]); cx = int(np.argmax(np.convolve(hist, np.ones(60), 'same')))
    sel = np.abs(xs - cx) < 120; ys2, xs2 = ys[sel], xs[sel]
    top, bot = ys2.min(), ys2.max(); cx = int(np.median(xs2))
    return im, cx, top, bot
def crop(path, out, size=520, body=False):
    im, cx, top, bot = find(path)
    h = (bot - top)
    if body: box = (cx - 330, top - 60, cx + 330, top - 60 + 1100)
    else: box = (cx - size // 2, top - 40, cx + size // 2, top - 40 + size)
    im.crop(box).save(out)
if __name__ == '__main__':
    crop(sys.argv[1], sys.argv[2], body=len(sys.argv) > 3)
