"""Wordmark + lockups for Kaye Dedikas ESIH. Text is converted to outlines (no live <text>).

Fraunces (SIL OFL 1.1) is instanced at a fixed design: wght 620, opsz 72, SOFT 50, WONK 0.
Run: python gen_lockups.py
"""
import os, re
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "kit", "fonts", "Fraunces.ttf")
OUT = os.path.join(HERE, "kit", "master")
BRAND, INK_DARK = "#9f1239", "#4c0519"

_vf = TTFont(FONT)
font = instantiateVariableFont(_vf, {"wght": 620, "opsz": 72, "SOFT": 50, "WONK": 0})
gs = font.getGlyphSet()
cmap = font.getBestCmap()
UPM = font["head"].unitsPerEm
CAP = font["OS/2"].sCapHeight or 700

# optical kerning tweaks (font units), checked by eye on renders
KERN = {("K", "a"): -30, ("a", "y"): -10, ("y", "e"): -12, ("D", "e"): -8, ("k", "a"): -8}

def text_path(text, size, x=0.0, y=0.0, tracking=0.0):
    """Return (svg path d, width) for text with baseline at y (SVG coords)."""
    s = size / UPM
    pen = SVGPathPen(gs)
    cx = 0.0
    prev = None
    for ch in text:
        if ch == " ":
            cx += gs[cmap[32]].width * 0.92 + tracking
            prev = None
            continue
        gname = cmap[ord(ch)]
        if prev:
            cx += KERN.get((prev, ch), 0)
        tp = TransformPen(pen, (s, 0, 0, -s, x + cx * s, y))
        gs[gname].draw(tp)
        cx += gs[gname].width + tracking
        prev = ch
    width = (cx - tracking) * s
    return pen.getCommands(), width

def ink_bounds(text, size, tracking=0.0):
    """Ink bounds (SVG coords, baseline at y=0) using a BoundsPen."""
    s = size / UPM
    bp = BoundsPen(gs)
    cx, prev = 0.0, None
    for ch in text:
        if ch == " ":
            cx += gs[cmap[32]].width * 0.92 + tracking; prev = None; continue
        gname = cmap[ord(ch)]
        if prev: cx += KERN.get((prev, ch), 0)
        gs[gname].draw(TransformPen(bp, (s, 0, 0, -s, cx * s, 0)))
        cx += gs[gname].width + tracking; prev = ch
    return bp.bounds

def symbol_inner(name="kaye-dedikas-symbol.svg"):
    src = open(os.path.join(OUT, name), encoding="utf-8").read()
    m = re.search(r"(<g .*?</g>)", src, re.S)
    return m.group(1)

def write(name, w, h, parts):
    # round coordinates to 1 decimal: invisible at any size, ~half the file weight
    parts = [re.sub(r"-?\d+\.\d+", lambda m: f"{float(m.group()):.1f}".rstrip("0").rstrip("."), p) if "<path" in p and "scale(" not in p else p for p in parts]
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" role="img" aria-label="Kaye Dedikas ESIH">\n  <title>Kaye Dedikas ESIH</title>\n' + "\n".join(parts) + "\n</svg>\n"
    open(os.path.join(OUT, name), "w", encoding="utf-8").write(svg)

def recolor(g, ink):
    return re.sub(r'stroke="#[0-9a-fA-F]+"', f'stroke="{ink}"', g)

def build(ink_sym, ink_text, suffix):
    sym = recolor(symbol_inner(), ink_sym)
    # ---- wordmark only -------------------------------------------------
    T1, T2 = 100.0, 34.0
    x0, y0, x1, y1 = ink_bounds("Kaye Dedikas", T1)
    d1, _ = text_path("Kaye Dedikas", T1, -x0, -y0)
    h1 = y1 - y0
    tr2 = 260.0  # letterspacing for ESIH (font units)
    e0, ey0, e1, ey1 = ink_bounds("ESIH", T2, tr2)
    gap = h1 * 0.34
    ew = e1 - e0
    w_word = x1 - x0
    d2, _ = text_path("ESIH", T2, -e0, h1 + gap - ey0, tr2)
    write(f"kaye-dedikas-wordmark{suffix}.svg", w_word, h1 + gap + (ey1 - ey0),
          [f'  <path fill="{ink_text}" d="{d1}"/>', f'  <path fill="{ink_text}" d="{d2}"/>'])

    # ---- horizontal lockup: symbol height = 1.55 x text block ---------
    block_h = h1 + gap + (ey1 - ey0)
    S = block_h * 1.55            # symbol canvas size (symbol has ~8% padding)
    k = S / 256.0
    space = S * 0.14
    tx = S + space
    ty = (S - block_h) / 2 + S * 0.03
    parts = [f'  <g transform="scale({k:.4f})">{sym}</g>',
             f'  <g transform="translate({tx:.2f} {ty:.2f})"><path fill="{ink_text}" d="{d1}"/><path fill="{ink_text}" d="{d2}"/></g>']
    write(f"kaye-dedikas-horizontal{suffix}.svg", tx + w_word + S * 0.02, S, parts)

    # ---- stacked lockup ------------------------------------------------
    S2 = w_word * 0.62
    k2 = S2 / 256.0
    W = w_word * 1.08
    sx = (W - S2) / 2
    ty2 = S2 + S2 * 0.02
    tx2 = (W - w_word) / 2
    # centre ESIH under the name
    d2c, _ = text_path("ESIH", T2, (w_word - ew) / 2 - e0, h1 + gap - ey0, tr2)
    parts = [f'  <g transform="translate({sx:.2f} 0) scale({k2:.4f})">{sym}</g>',
             f'  <g transform="translate({tx2:.2f} {ty2:.2f})"><path fill="{ink_text}" d="{d1}"/><path fill="{ink_text}" d="{d2c}"/></g>']
    write(f"kaye-dedikas-stacked{suffix}.svg", W, ty2 + block_h + S2 * 0.04, parts)

if __name__ == "__main__":
    build(BRAND, INK_DARK, "")                 # full colour
    build("#000000", "#000000", "-black")
    build("#ffffff", "#ffffff", "-white")
    print("ok")
