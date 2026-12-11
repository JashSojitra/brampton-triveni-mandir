"""Small numpy signed-distance toolkit for sculpting smooth figures offline."""
import numpy as np


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0.0, 1.0)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def ellipsoid(P, c, r):
    q = [(P[i] - c[i]) / r[i] for i in range(3)]
    k0 = np.sqrt(q[0] ** 2 + q[1] ** 2 + q[2] ** 2)
    k1 = np.sqrt((q[0] / r[0]) ** 2 + (q[1] / r[1]) ** 2 + (q[2] / r[2]) ** 2)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)


def cone(P, a, b, ra, rb):
    """Capsule whose radius tapers from ra at a to rb at b."""
    a = np.asarray(a, float)
    b = np.asarray(b, float)
    ba = b - a
    L2 = float(ba @ ba)
    pa = [P[i] - a[i] for i in range(3)]
    t = np.clip((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / L2, 0, 1)
    d = np.sqrt(sum((pa[i] - ba[i] * t) ** 2 for i in range(3)))
    return d - (ra + (rb - ra) * t)


def chain(P, pts, r, k=0.05):
    """A smooth tube through a list of points; r is a scalar or one radius per point."""
    rs = r if isinstance(r, (list, tuple, np.ndarray)) else [r] * len(pts)
    d = None
    for i in range(len(pts) - 1):
        s = cone(P, pts[i], pts[i + 1], rs[i], rs[i + 1])
        d = s if d is None else smin(d, s, k)
    return d


def torus(P, c, n, R, r):
    n = np.asarray(n, float)
    n = n / np.linalg.norm(n)
    q = [P[i] - c[i] for i in range(3)]
    h = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]
    rad = np.sqrt(np.maximum(sum((q[i] - n[i] * h) ** 2 for i in range(3)), 0))
    return np.sqrt((rad - R) ** 2 + h ** 2) - r


def catmull(pts, n=12):
    """Resample a polyline into a smooth Catmull-Rom curve."""
    pts = np.asarray(pts, float)
    P = np.vstack([pts[0], pts, pts[-1]])
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(pts[-1])
    return np.array(out)
