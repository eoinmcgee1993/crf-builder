#!/usr/bin/env python3
"""Put each range design on the photographed jersey, front and back.

Needs numpy, scipy and Pillow. Run it after build-range.py, whose textures and
marks it uses:  python3 brand/build-worn.py

The back is left clear below the mark: apparel.html draws the rider's name and
number there.
"""
import importlib.util
import pathlib

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

HERE = pathlib.Path(__file__).parent
spec = importlib.util.spec_from_file_location("rng", HERE / "build-range.py")
rng = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rng)

GARMENT = rng.PUB / "garment"
SIZE = (672, 720)


def cut_out(photo):
    """The jersey is blue-white on a neutral grey, so hue finds it where
    brightness cannot. A smooth backdrop is fitted from the border first."""
    a = photo.astype(float)
    h, w, _ = a.shape
    y, x = np.mgrid[0:h, 0:w] / max(h, w)
    edge = np.zeros((h, w), bool)
    edge[:14] = edge[:, :14] = edge[:, -14:] = edge[-10:] = True
    terms = np.stack([np.ones_like(x), x, y, x * y, x ** 2, y ** 2], -1)
    off = np.zeros_like(a)
    for c in range(3):
        k, *_ = np.linalg.lstsq(terms[edge], a[..., c][edge], rcond=None)
        off[..., c] = a[..., c] - terms @ k
    hue = a[..., 2] - a[..., 0]
    m = (nd.gaussian_filter(np.abs(off).mean(-1), 1.0) > 5) | (
        nd.gaussian_filter(hue - np.median(hue[edge]), 1.6) > 2.2)
    m = nd.binary_fill_holes(nd.binary_closing(m, iterations=3))
    m = nd.binary_opening(m, iterations=3)
    lab, n = nd.label(m)
    m = lab == 1 + np.argmax(nd.sum(m, lab, range(1, n + 1)))
    # Smooth the outline, then pull it in a pixel so no pale rim shows.
    m = nd.gaussian_filter(m.astype(float), 3.2) > 0.56
    return np.clip(nd.gaussian_filter(m.astype(float), 0.9) * 1.5 - 0.4, 0, 1)


def fabric(photo, alpha):
    """Folds and weave as 0 (deep crease) to 1 (lit), with the photo's broad
    lighting kept but its near-white range opened up."""
    g = photo.astype(float).mean(-1)
    lo, hi = np.percentile(g[alpha > 0.95], [1.5, 99])
    return np.clip((g - lo) / (hi - lo), 0, 1)


def artwork(texture, opacity, view):
    rng.W, rng.H = SIZE
    img = rng.base(texture, opacity)
    if view == "front":
        if texture:
            rng.scrim(img, 0.505, 0.30, 0.60, 0.20)
        rng.place(img, rng.MARKS / "wordmark.png", 0.47, 0.505, 0.29)
        rng.place(img, rng.MARKS / "kanji.png", 0.075, 0.505, 0.405)
    else:
        if texture:
            rng.scrim(img, 0.50, 0.16, 0.44, 0.13)
            rng.scrim(img, 0.50, 0.46, 0.50, 0.40, strength=0.72)
        rng.place(img, rng.MARKS / "wordmark.png", 0.36, 0.50, 0.16)
    return np.asarray(img).astype(float)


def backdrop():
    w, h = SIZE
    y, x = np.mgrid[0:h, 0:w]
    r = np.hypot((x - w / 2) / w, (y - h * 0.42) / h)
    t = np.clip(r / 0.75, 0, 1)[..., None]
    return np.array([74, 78, 90.0]) * (1 - t) + np.array([27, 29, 35.0]) * t


def main():
    for view in ("front", "back"):
        photo = np.asarray(Image.open(GARMENT / f"jersey-{view}.jpg").convert("RGB").resize(SIZE, Image.LANCZOS))
        alpha = cut_out(photo)
        f = fabric(photo, alpha)[..., None]
        a = alpha[..., None]
        shadow = nd.gaussian_filter(np.roll(alpha, 14, 0), 16)[..., None]
        ground = backdrop() * (1 - 0.55 * shadow)
        for did, _label, tex, op in rng.DESIGNS:
            art = artwork(tex, op, view)
            # Folds darken the print; a sheen lifts black cloth so it still
            # reads as cloth and not as a hole in the picture.
            cloth = art * (0.42 + 0.66 * f) + np.array([32, 33, 40.0]) * f ** 1.4
            out = ground * (1 - a) + cloth * a
            im = Image.fromarray(np.clip(out, 0, 255).astype("uint8"))
            im.save(rng.OUT / f"{did}-worn-{view}.jpg", quality=86)
            if view == "front":
                im.resize((224, 240), Image.LANCZOS).save(rng.OUT / f"{did}-worn-thumb.jpg", quality=84)
        print("  built", view)


if __name__ == "__main__":
    main()
