"""Generate the three Kaye Dedikas concept marks (monoline parallel strokes).

Geometry is built from lines and circular arcs in math coordinates (y up),
offset analytically (an arc offset is an arc, a line offset is a line), then
flipped to SVG coordinates. Run: python gen_concepts.py <out-dir>
"""
import math, sys, os

GAP = 15.0      # distance between parallel strokes
STROKE = 7.5    # stroke width
INK = "#000"

# ---------- path model ----------------------------------------------------
# line: ("L", p0, p1)      arc: ("A", center, r, a0, a1)  (radians; a1>a0 = CCW)

def seg_len(s):
    if s[0] == "L":
        return math.dist(s[1], s[2])
    return abs(s[4] - s[3]) * s[2]

def seg_pt(s, t):  # t in [0,1]
    if s[0] == "L":
        (x0, y0), (x1, y1) = s[1], s[2]
        return (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)
    c, r, a0, a1 = s[1], s[2], s[3], s[4]
    a = a0 + (a1 - a0) * t
    return (c[0] + r * math.cos(a), c[1] + r * math.sin(a))

def trim(s, t0, t1):
    if s[0] == "L":
        return ("L", seg_pt(s, t0), seg_pt(s, t1))
    c, r, a0, a1 = s[1], s[2], s[3], s[4]
    return ("A", c, r, a0 + (a1 - a0) * t0, a0 + (a1 - a0) * t1)

def offset(path, d):
    """Offset to the RIGHT of travel by d (outward for a CCW path)."""
    out = []
    for s in path:
        if s[0] == "L":
            (x0, y0), (x1, y1) = s[1], s[2]
            L = math.dist(s[1], s[2]); ux, uy = (x1 - x0) / L, (y1 - y0) / L
            nx, ny = uy, -ux
            out.append(("L", (x0 + nx * d, y0 + ny * d), (x1 + nx * d, y1 + ny * d)))
        else:
            c, r, a0, a1 = s[1], s[2], s[3], s[4]
            rr = r + d if a1 > a0 else r - d
            out.append(("A", c, rr, a0, a1))
    return out

def sub(path, s0, s1):
    """Sub-path between arc-lengths s0 and s1 (negative s1 = from end)."""
    total = sum(seg_len(s) for s in path)
    if s1 is None: s1 = total
    if s1 < 0: s1 = total + s1
    out, acc = [], 0.0
    for s in path:
        L = seg_len(s)
        a, b = acc, acc + L
        lo, hi = max(a, s0), min(b, s1)
        if hi > lo + 1e-9:
            out.append(trim(s, (lo - a) / L, (hi - a) / L))
        acc = b
    return out

def outer_tangent(A, r1, B, r2):
    """Normal (outward, right of travel) of the hull tangent from circle A to B, CCW."""
    D = (B[0] - A[0], B[1] - A[1]); L = math.hypot(*D)
    e = (D[0] / L, D[1] / L); er = (e[1], -e[0])
    sa = (r1 - r2) / L; ca = math.sqrt(1 - sa * sa)
    n = (ca * er[0] + sa * e[0], ca * er[1] + sa * e[1])
    return math.atan2(n[1], n[0]), (A[0] + r1 * n[0], A[1] + r1 * n[1]), (B[0] + r2 * n[0], B[1] + r2 * n[1])

def norm_ccw(a0, a1):
    while a1 <= a0: a1 += 2 * math.pi
    return a1

# ---------- svg output ----------------------------------------------------
def to_svg_d(path, H):
    f = lambda p: (round(p[0], 2), round(H - p[1], 2))
    d, cur = [], None
    for s in path:
        p0 = f(seg_pt(s, 0)); p1 = f(seg_pt(s, 1))
        if cur is None or math.dist(cur, p0) > 0.05:
            d.append(f"M{p0[0]} {p0[1]}")
        if s[0] == "L":
            d.append(f"L{p1[0]} {p1[1]}")
        else:
            r = round(s[2], 2); sweep_ang = s[4] - s[3]
            large = 1 if abs(sweep_ang) > math.pi else 0
            sweep = 0 if sweep_ang > 0 else 1   # CCW in math = CCW on screen after flip -> sweep 0
            if abs(sweep_ang) >= 2 * math.pi - 1e-6:
                raise ValueError("full circle")
            d.append(f"A{r} {r} 0 {large} {sweep} {p1[0]} {p1[1]}")
        cur = p1
    return " ".join(d)

def bbox(paths):
    xs, ys = [], []
    for p in paths:
        for s in p:
            for i in range(41):
                x, y = seg_pt(s, i / 40); xs.append(x); ys.append(y)
    return min(xs), min(ys), max(xs), max(ys)

def write_svg(name, paths, out_dir, pad_ratio=0.08, title=""):
    x0, y0, x1, y1 = bbox(paths)
    h = STROKE / 2
    x0 -= h; y0 -= h; x1 += h; y1 += h
    side = max(x1 - x0, y1 - y0) * (1 + 2 * pad_ratio)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    # optical centre: nudge the mark slightly above geometric centre
    cy -= side * 0.01
    s = 256 / side
    # map: X = (x - cx)*s + 128 ; Y = (cy - y)*s + 128
    scaled = []
    for p in paths:
        q = []
        for seg in p:
            if seg[0] == "L":
                q.append(("L", ((seg[1][0] - cx) * s, (seg[1][1] - cy) * s), ((seg[2][0] - cx) * s, (seg[2][1] - cy) * s)))
            else:
                q.append(("A", ((seg[1][0] - cx) * s, (seg[1][1] - cy) * s), seg[2] * s, seg[3], seg[4]))
        scaled.append(q)
    ds = [to_svg_d([(sg[0], *[(pt[0] + 128, pt[1] + 128) if isinstance(pt, tuple) else pt for pt in sg[1:]]) for sg in p], 256) for p in scaled]
    body = "\n".join(f'    <path d="{d}"/>' for d in ds)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="{title}">
  <title>{title}</title>
  <g fill="none" stroke="{INK}" stroke-width="{round(STROKE * s, 2)}" stroke-linecap="round" stroke-linejoin="round">
{body}
  </g>
</svg>
'''
    with open(os.path.join(out_dir, name), "w", encoding="utf-8") as fh:
        fh.write(svg)

def tail_arc(base_center, base_r, a_depart, d, Rbig, sweep_len):
    """Clockwise tail leaving a CCW arc (centre base_center, radius base_r+d) at angle a_depart.
    All tails share one centre so they stay parallel."""
    n = (math.cos(a_depart), math.sin(a_depart))
    C = (base_center[0] + (base_r + Rbig) * n[0], base_center[1] + (base_r + Rbig) * n[1])
    R = Rbig - d
    a0 = a_depart + math.pi
    return ("A", C, R, a0, a0 - sweep_len / R)

# ---------- concept A: Kè ki pale (heart whose outer lines fly out) --------
def heart_spine(r=36.0, F=(0.0, -84.0), rf=10.0):
    Cl, Cr = (-r, 0.0), (r, 0.0)
    aL, _, _ = outer_tangent(Cl, r, F, rf)
    aF2, _, _ = outer_tangent(F, rf, Cr, r)
    aL_end = norm_ccw(0.0, aL)
    pL = (Cl[0] + r * math.cos(aL_end), Cl[1] + r * math.sin(aL_end))
    aF1 = math.atan2(math.sin(aL), math.cos(aL))
    aF2n = aF2
    while aF2n <= aF1: aF2n += 2 * math.pi
    pR = (Cr[0] + r * math.cos(aF2n), Cr[1] + r * math.sin(aF2n))
    return [
        ("A", Cl, r, 0.0, aL_end),
        ("L", pL, (F[0] + rf * math.cos(aF1), F[1] + rf * math.sin(aF1))),
        ("A", F, rf, aF1, aF2n),
        ("L", (F[0] + rf * math.cos(aF2n), F[1] + rf * math.sin(aF2n)), pR),
        ("A", Cr, r, aF2n, norm_ccw(aF2n, math.pi)),
    ]

def straight_tail(path, extra):
    """Extend the last line segment of path forward by `extra`."""
    s = path[-1]
    (x0, y0), (x1, y1) = s[1], s[2]
    L = math.dist(s[1], s[2]); ux, uy = (x1 - x0) / L, (y1 - y0) / L
    return path[:-1] + [("L", (x0, y0), (x1 + ux * extra, y1 + uy * extra))]

def concept_heart(n_lines=3, starts=(0, 40, 66), tails=(0, 62, 96)):
    spine = heart_spine()
    paths = [spine]
    for k in range(1, n_lines):
        d = k * GAP
        off = offset(spine[:4], d)          # left lobe .. right straight side
        p = sub(off, starts[k], None)
        paths.append(straight_tail(p, tails[k]))
    return paths

# ---------- concept B: Kaye ki dewoule (spiral unrolling into ruled lines) --
def concept_scroll(n_outer=2, half_turns=4, line_len=(70, 98, 60), starts_deg=(None, 165, 140)):
    g = GAP
    r0 = g * 0.55
    c0, c1 = (0.0, 0.0), (g / 2, 0.0)
    spine, r = [], r0
    for i in range(half_turns):
        if i % 2 == 0:
            spine.append(("A", c0, r, 0.0, math.pi))
        else:
            last = i == half_turns - 1
            spine.append(("A", c1, r, math.pi, 1.5 * math.pi if last else 2 * math.pi))
        r += g / 2
    R_last = r - g / 2
    y = c1[1] - R_last
    spine.append(("L", (c1[0], y), (c1[0] + line_len[0], y)))
    paths = [spine]
    for k in range(1, n_outer + 1):
        R = R_last + k * g
        a0 = math.radians(starts_deg[k])
        yk = c1[1] - R
        paths.append([("A", c1, R, a0, 1.5 * math.pi),
                      ("L", (c1[0], yk), (c1[0] + line_len[k], yk))])
    return paths

# ---------- concept C: D flourish (monogram for Dedikas) --------------------
def concept_d(n_lines=3, starts=(0, 30, 54), tails=(0, 58, 92), dep_deg=-35):
    h, rc, stem_x = 62.0, 12.0, -40.0
    R = h
    bc = (stem_x + 26.0, 0.0)
    spine = [
        ("L", (stem_x, h - rc), (stem_x, -h + rc)),
        ("A", (stem_x + rc, -h + rc), rc, math.pi, 1.5 * math.pi),
        ("L", (stem_x + rc, -h), (bc[0], -h)),
        ("A", bc, R, -0.5 * math.pi, 0.5 * math.pi),
        ("L", (bc[0], h), (stem_x + rc, h)),
        ("A", (stem_x + rc, h - rc), rc, 0.5 * math.pi, math.pi),
    ]
    paths = [spine]
    a = math.radians(dep_deg)
    for k in range(1, n_lines):
        d = k * GAP
        off = offset(spine[:3], d)
        off.append(("A", bc, R + d, -0.5 * math.pi, a))
        p = sub(off, starts[k], None)
        P = (bc[0] + (R + d) * math.cos(a), bc[1] + (R + d) * math.sin(a))
        t = (-math.sin(a), math.cos(a))
        p.append(("L", P, (P[0] + t[0] * tails[k], P[1] + t[1] * tails[k])))
        paths.append(p)
    return paths

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    os.makedirs(out, exist_ok=True)
    write_svg("a-ke-ki-pale.svg", concept_heart(), out, title="Kaye Dedikas - Kè ki pale")
    write_svg("b-kaye-dewoule.svg", concept_scroll(), out, title="Kaye Dedikas - Kaye ki dewoule")
    write_svg("c-d-flourish.svg", concept_d(), out, title="Kaye Dedikas - D")
    print("ok")
