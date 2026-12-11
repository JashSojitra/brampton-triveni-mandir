"""Sculpt the 50 ft Bhagwan Shiva murti of Badrinaath Ashram, Guyana, as smooth meshes.

Reference: public/img/shiva/finished-day.webp, finished-night.webp, inauguration.webp.
Coordinates: y up, the murti faces +z, feet at y=0, about 13 units to the top of Ganga Ji.
+x is the murti's own left (the hand on the trishul); -x is his right (raised in blessing).
"""
import sys
import numpy as np
import trimesh
import glbq
import fast_simplification
from skimage.measure import marching_cubes
from sdf import smin, smax, ellipsoid, cone, chain, torus, catmull

OUT = sys.argv[1] if len(sys.argv) > 1 else "shiva.glb"
VOX = float(sys.argv[2]) if len(sys.argv) > 2 else 0.035


def grid(lo, hi, vox=VOX):
    xs = [np.arange(lo[i], hi[i] + vox, vox, dtype=np.float32) for i in range(3)]
    X, Y, Z = np.meshgrid(*xs, indexing="ij")
    return [X, Y, Z], np.array(lo, np.float32)


# ---------- the body ----------
SH_R = (-1.62, 9.12, -0.02)  # right shoulder joint
SH_L = (1.62, 9.12, -0.02)
EL_R = (-2.05, 7.55, 0.32)  # right elbow, out and a little forward
WR_R = (-2.2, 9.05, 0.66)  # right wrist, raised
EL_L = (2.2, 7.45, 0.18)
WR_L = (2.6, 8.55, 0.86)  # left wrist, towards the trishul
SHAFT = (2.95, 0.98)  # trishul shaft x, z


def torso(P):
    d = ellipsoid(P, (0, 8.45, 0.0), (1.42, 1.15, 0.78))
    for sx in (-1, 1):
        d = smin(d, ellipsoid(P, (sx * 0.62, 8.72, 0.4), (0.66, 0.5, 0.38)), 0.25)  # pectorals
        d = smin(d, ellipsoid(P, (sx * 1.48, 9.08, 0.0), (0.6, 0.62, 0.58)), 0.3)  # deltoids
        d = smin(d, ellipsoid(P, (sx * 1.08, 8.0, -0.15), (0.5, 0.9, 0.55)), 0.3)  # lats
    d = smin(d, ellipsoid(P, (0, 7.35, 0.1), (1.08, 1.05, 0.7)), 0.35)  # belly
    d = smin(d, ellipsoid(P, (0, 6.55, 0.02), (1.06, 0.7, 0.7)), 0.3)  # waist / hips
    d = smin(d, ellipsoid(P, (0, 9.5, -0.12), (1.1, 0.45, 0.55)), 0.3)  # trapezius
    return d


def hand_open(P, wrist, up=(0.02, 1, 0.08)):
    """The abhaya mudra hand: palm forward, fingers up, thumb out to the side."""
    up = np.array(up) / np.linalg.norm(up)
    w = np.array(wrist)
    palm_c = w + up * 0.42
    d = ellipsoid(P, palm_c, (0.34, 0.42, 0.13))
    # four fingers, slightly fanned
    for i, off in enumerate((-0.2, -0.07, 0.07, 0.2)):
        base = palm_c + up * 0.36 + np.array([off, 0, 0.0])
        ln = (0.42, 0.5, 0.48, 0.36)[i]
        tip = base + np.array([off * 0.25, ln, -0.02])
        d = smin(d, cone(P, base, tip, 0.085, 0.065), 0.06)
    # thumb on the murti's right side (outer edge, -x)
    tb = palm_c + np.array([-0.3, -0.12, 0.04])
    d = smin(d, cone(P, tb, tb + np.array([-0.22, 0.3, 0.08]), 0.1, 0.075), 0.08)
    return d


def fist(P, wrist):
    """The left hand closed round the trishul shaft."""
    c = np.array([SHAFT[0] - 0.08, wrist[1] + 0.3, SHAFT[1]])
    d = ellipsoid(P, c, (0.34, 0.42, 0.36))
    for i in range(4):  # knuckles wrapping the front of the shaft
        y = c[1] + 0.27 - i * 0.18
        d = smin(d, ellipsoid(P, (SHAFT[0] + 0.05, y, SHAFT[1] + 0.2), (0.17, 0.1, 0.14)), 0.06)
    return smin(d, cone(P, wrist, c, 0.27, 0.3), 0.15)


def head(P):
    d = ellipsoid(P, (0, 10.78, 0.05), (0.6, 0.8, 0.7))
    d = smin(d, ellipsoid(P, (0, 10.38, 0.22), (0.46, 0.38, 0.48)), 0.2)  # jaw
    d = smin(d, ellipsoid(P, (0, 10.22, 0.38), (0.24, 0.16, 0.22)), 0.12)  # chin
    for sx in (-1, 1):
        d = smin(d, ellipsoid(P, (sx * 0.3, 10.62, 0.55), (0.2, 0.15, 0.15)), 0.1)  # cheeks
        d = smax(d, -ellipsoid(P, (sx * 0.24, 10.84, 0.74), (0.17, 0.08, 0.1)), 0.06)  # eye sockets
        d = smin(d, ellipsoid(P, (sx * 0.24, 10.83, 0.66), (0.15, 0.06, 0.07)), 0.03)  # closed lids
        d = smin(d, ellipsoid(P, (sx * 0.6, 10.72, 0.0), (0.08, 0.2, 0.14)), 0.05)  # ears
    d = smin(d, ellipsoid(P, (0, 11.0, 0.6), (0.4, 0.14, 0.14)), 0.12)  # brow ridge
    d = smin(d, cone(P, (0, 10.96, 0.72), (0, 10.6, 0.86), 0.06, 0.1), 0.06)  # nose
    d = smin(d, ellipsoid(P, (0, 10.58, 0.84), (0.13, 0.07, 0.08)), 0.05)  # nostrils
    d = smin(d, ellipsoid(P, (0, 10.4, 0.75), (0.17, 0.05, 0.07)), 0.04)  # lips
    return d


def skin(P):
    d = torso(P)
    d = smin(d, cone(P, (0, 9.3, -0.05), (0, 10.2, 0.05), 0.44, 0.38), 0.25)  # neck
    d = smin(d, head(P), 0.12)
    # right arm: upper arm hangs out to the side, forearm raised
    d = smin(d, cone(P, SH_R, EL_R, 0.5, 0.38), 0.2)
    d = smin(d, ellipsoid(P, ((SH_R[0] + EL_R[0]) / 2 - 0.05, (SH_R[1] + EL_R[1]) / 2 + 0.1, 0.12), (0.36, 0.55, 0.36)), 0.15)  # bicep
    d = smin(d, cone(P, EL_R, WR_R, 0.4, 0.27), 0.14)
    d = smin(d, hand_open(P, WR_R), 0.1)
    # left arm: forearm up and forward to the shaft
    d = smin(d, cone(P, SH_L, EL_L, 0.5, 0.38), 0.2)
    d = smin(d, cone(P, EL_L, WR_L, 0.4, 0.27), 0.14)
    d = smin(d, fist(P, WR_L), 0.1)
    # legs below the robe, and feet
    for sx in (-1, 1):
        hip, knee, ankle = (sx * 0.5, 5.9, 0.0), (sx * 0.62, 3.25, 0.12), (sx * 0.62, 0.55, 0.0)
        d = smin(d, cone(P, hip, knee, 0.6, 0.52), 0.2)
        d = smin(d, cone(P, knee, ankle, 0.52, 0.36), 0.15)
        d = smin(d, ellipsoid(P, (sx * 0.65, 2.3, -0.2), (0.44, 0.8, 0.4)), 0.2)  # calf
        d = smin(d, ellipsoid(P, (sx * 0.64, 0.24, 0.38), (0.32, 0.24, 0.66)), 0.15)  # foot
    # Ganga Ji, a small face rising from the top of the jata
    d = np.minimum(d, ellipsoid(P, (0, 12.52, 0.06), (0.2, 0.25, 0.2)))
    d = np.minimum(d, cone(P, (0, 12.2, 0.02), (0, 12.35, 0.04), 0.13, 0.12))
    return d


def skirt(P):
    """Tiger-skin robe from the waist to below the knee, hem ragged and longer on his right."""
    X, Y, Z = P
    ang = np.arctan2(X, Z)
    rho = np.sqrt(X ** 2 + ((Z - 0.04) / 0.74) ** 2)
    t = np.clip((7.0 - Y) / 4.6, 0, 1)
    r = 1.2 + 0.48 * t ** 1.2
    side = (rho - r - 0.03 * np.sin(Y * 7 + ang * 9) * t) * 0.78
    hem = 2.75 - 0.75 * np.exp(-((ang + 1.05) ** 2) / 0.18) + 0.12 * np.sin(ang * 8) + 0.06 * np.sin(ang * 21)
    d = np.maximum(side, np.maximum(Y - 7.05, hem - Y))
    # the hem is a thin cut edge; round it a little
    return d


def sash(P):
    """Pink waist sash with its knot on his left hip, and a dark leather strap crossing the robe."""
    X, Y, Z = P
    rho = np.sqrt(X ** 2 + ((Z - 0.04) / 0.74) ** 2)
    band = np.sqrt(np.maximum(np.abs(rho - 1.2) - 0.06, 0) ** 2 + np.maximum(np.abs(Y - 6.82) - 0.2, 0) ** 2) - 0.06
    knot = ellipsoid(P, (1.0, 6.78, 0.62), (0.26, 0.22, 0.2))
    tail1 = cone(P, (1.02, 6.7, 0.66), (1.22, 5.55, 0.78), 0.14, 0.09)
    tail2 = cone(P, (1.0, 6.7, 0.62), (0.86, 5.7, 0.88), 0.12, 0.08)
    return smin(smin(band, knot, 0.08), np.minimum(tail1, tail2), 0.06)


def upper_skin(P):
    """The tiger skin over his chest: a diagonal band from his right shoulder widening over the belly."""
    X, Y, Z = P
    a = np.array([-0.85, 9.7])
    b = np.array([0.35, 6.75])
    ba = b - a
    t = np.clip(((X - a[0]) * ba[0] + (Y - a[1]) * ba[1]) / (ba @ ba), 0, 1)
    dist = np.sqrt((X - (a[0] + ba[0] * t)) ** 2 + (Y - (a[1] + ba[1] * t)) ** 2)
    w = 0.32 + 0.95 * t ** 1.2
    band = dist - w - 0.02 * np.sin(Y * 18)
    return np.maximum(torso(P) - 0.07, band)


SNAKE = catmull(
    [
        (-1.32, 10.42, 0.02),
        (-1.18, 10.05, -0.1),
        (-0.9, 9.82, -0.22),
        (-0.48, 9.72, -0.42),
        (0.0, 9.68, -0.56),
        (0.5, 9.7, -0.4),
        (0.72, 9.6, 0.05),
        (0.55, 9.42, 0.55),
        (0.12, 9.05, 0.84),
        (-0.28, 8.5, 0.9),
        (-0.62, 7.92, 0.82),
        (-0.9, 7.38, 0.7),
        (-1.0, 7.05, 0.62),
    ],
    10,
)


def dark(P):
    """Snake, rudraksha mala and bracelets, hair and jata: the dark parts."""
    X, Y, Z = P
    n = len(SNAKE)
    rs = [0.07 + 0.075 * np.sin(np.pi * min(1, i / (n * 0.25))) if i < n * 0.25 else 0.145 - 0.07 * max(0, (i - n * 0.8) / (n * 0.2)) for i in range(n)]
    d = chain(P, SNAKE, rs, 0.03)
    # scales: a gentle ripple along the body
    d = d + 0.012 * np.sin(X * 40) * np.sin(Y * 40) * np.sin(Z * 40)
    d = smin(d, ellipsoid(P, (-1.34, 10.5, 0.06), (0.16, 0.22, 0.1)), 0.05)  # raised hood
    # rudraksha mala beside the snake
    beads = SNAKE[n // 3 :: 2] + np.array([0.28, 0.02, 0.06])
    for p in beads:
        d = np.minimum(d, ellipsoid(P, p, (0.075, 0.075, 0.075)))
    # bracelets: two on each wrist, one band on each upper arm
    for wr, el in ((WR_R, EL_R), (WR_L, EL_L)):
        ax = np.array(wr) - np.array(el)
        ax = ax / np.linalg.norm(ax)
        for k in (0.22, 0.42):
            c = np.array(wr) - ax * k
            d = np.minimum(d, torus(P, c, ax, 0.31, 0.06))
    for sh, el in ((SH_R, EL_R), (SH_L, EL_L)):
        c = np.array(sh) * 0.55 + np.array(el) * 0.45
        ax = np.array(el) - np.array(sh)
        d = np.minimum(d, torus(P, c, ax, 0.44, 0.075))
    # hair: a cap above the hairline, locks falling to the shoulders, and the tall jata
    cap = ellipsoid(P, (0, 10.95, -0.08), (0.67, 0.74, 0.76))
    region = np.minimum(11.06 - Y + 0.25 * np.maximum(0, -Z), Z - 0.05)  # above hairline or behind the ears
    hair = np.maximum(cap, region)
    for sx in (-1, 1):
        hair = smin(hair, cone(P, (sx * 0.56, 10.75, -0.18), (sx * 0.98, 9.25, -0.3), 0.26, 0.32), 0.12)
        hair = smin(hair, cone(P, (sx * 0.4, 10.6, -0.45), (sx * 0.6, 9.3, -0.55), 0.3, 0.32), 0.12)
    hair = smin(hair, cone(P, (0, 10.7, -0.55), (0, 9.35, -0.62), 0.42, 0.45), 0.15)
    jata = ellipsoid(P, (0, 11.5, -0.1), (0.6, 0.4, 0.58))
    jata = smin(jata, ellipsoid(P, (0, 11.85, -0.08), (0.46, 0.32, 0.44)), 0.1)
    jata = smin(jata, ellipsoid(P, (0, 12.1, -0.06), (0.3, 0.22, 0.3)), 0.08)
    jata = jata + 0.02 * np.sin(Y * 30 + np.arctan2(X, Z) * 3)
    hair = smin(hair, jata, 0.12)
    hair = hair + 0.012 * np.sin(np.arctan2(X, Z) * 40 + Y * 6)  # strands
    return np.minimum(d, hair)


def gold(P):
    """Earrings, the crescent moon's mount, and Ganga Ji's crown."""
    d = None
    for sx in (-1, 1):
        e = torus(P, (sx * 0.64, 10.42, 0.05), (1, 0, 0.2 * sx), 0.17, 0.045)
        d = e if d is None else np.minimum(d, e)
    d = np.minimum(d, cone(P, (0, 12.7, 0.06), (0, 12.95, 0.06), 0.16, 0.03))
    d = np.minimum(d, torus(P, (0, 12.68, 0.06), (0, 1, 0), 0.17, 0.035))
    return d


def moon(P):
    """The crescent moon in his hair, on his left side."""
    c = np.array([0.58, 11.55, 0.12])
    full = ellipsoid(P, c, (0.06, 0.26, 0.26))
    bite = ellipsoid(P, c + np.array([0, 0.1, 0.07]), (0.1, 0.24, 0.24))
    return smax(full, -bite, 0.02)


# ---------- colour ----------
BLUE = np.array([0.06, 0.5, 0.95])
PALM = np.array([0.93, 0.56, 0.52])
PEACH = np.array([0.96, 0.78, 0.66])
ORANGE = np.array([0.8, 0.42, 0.15])
SPOT = np.array([0.2, 0.11, 0.07])
PINK = np.array([0.9, 0.48, 0.42])
LEATHER = np.array([0.35, 0.2, 0.13])
DARK = np.array([0.17, 0.17, 0.19])
HAIR = np.array([0.08, 0.08, 0.1])
WHITE = np.array([0.98, 0.97, 0.94])
RED = np.array([0.85, 0.15, 0.12])


def colour_skin(v):
    X, Y, Z = v.T
    c = np.tile(BLUE, (len(v), 1))
    # palm and fingers of the raised hand are painted pink on the inside, as on the murti
    palm = (X < -1.8) & (Y > 9.25) & (Z > 0.6)
    c[palm] = PALM
    c[Y > 12.15] = PEACH  # Ganga Ji
    # face markings (tripundra, eyes, lips) are drawn by the shader in the site so they stay crisp
    # subtle shading: a little darker under the chin and in the creases
    shade = 1 - 0.12 * np.clip((9.9 - Y) * 2, 0, 1) * (Y > 9.3)
    return np.clip(c * shade[:, None], 0, 1)


def colour_robe(v):
    X, Y, Z = v.T
    ang = np.arctan2(X, Z)
    c = np.tile(ORANGE, (len(v), 1))
    c *= (0.85 + 0.15 * np.sin(Y * 11 + ang * 6))[:, None]
    # leopard spots and the leather strap are drawn by the shader in the site
    # darker fur at the hem
    c *= (1 - 0.25 * np.clip((3.2 - Y) / 1.0, 0, 1))[:, None]
    return np.clip(c, 0, 1)


def colour_flat(col):
    return lambda v: np.tile(col, (len(v), 1))


def colour_dark(v):
    X, Y, Z = v.T
    c = np.tile(HAIR, (len(v), 1))
    snake_zone = (Y < 10.6) & ((Z > 0.2) | (np.abs(X) > 0.95) | (Y < 9.9))
    c[snake_zone] = DARK
    return c


# ---------- meshing ----------
def mesh(fn, lo, hi, target, colour, smooth=8, vox=VOX):
    P, origin = grid(lo, hi, vox)
    vol = fn(P).astype(np.float32)
    verts, faces, _, _ = marching_cubes(vol, 0.0, spacing=(vox, vox, vox))
    verts += origin
    m = trimesh.Trimesh(verts, faces, process=True)
    trimesh.smoothing.filter_taubin(m, iterations=smooth)
    if len(m.faces) > target:
        v, f = fast_simplification.simplify(m.vertices, m.faces, 1 - target / len(m.faces))
        m = trimesh.Trimesh(v, f, process=True)
    m.visual.vertex_colors = np.hstack([(np.power(np.clip(colour(m.vertices), 0, 1), 2.2) * 255).astype(np.uint8), np.full((len(m.vertices), 1), 255, np.uint8)])
    print(f"{fn.__name__}: {len(m.faces)} faces")
    return m


parts = {
    "skin": mesh(skin, (-3.1, -0.05, -1.3), (3.4, 13.1, 1.6), 56000, colour_skin),
    "robe": mesh(lambda P: np.minimum(skirt(P), upper_skin(P)), (-1.9, 1.7, -1.4), (1.9, 9.9, 1.5), 32000, colour_robe, vox=0.028),
    "sash": mesh(sash, (-1.5, 5.3, -1.1), (1.5, 7.2, 1.2), 5000, colour_flat(PINK), smooth=4),
    "dark": mesh(dark, (-2.9, 6.7, -1.3), (2.9, 12.7, 1.2), 26000, colour_dark),
    "gold": mesh(gold, (-0.9, 10.1, -0.4), (0.9, 13.3, 0.5), 2500, colour_flat(np.array([0.9, 0.7, 0.22])), smooth=3, vox=0.02),
    "moon": mesh(moon, (0.3, 11.1, -0.3), (0.85, 12.0, 0.55), 1200, colour_flat(WHITE), smooth=3, vox=0.02),
}
skin.__name__ = "skin"

glbq.write(OUT, [(n, m.vertices, m.faces, m.visual.vertex_colors[:, :3] / 255.0) for n, m in parts.items()])
print("wrote", OUT)
