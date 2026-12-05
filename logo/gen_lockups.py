"""Wordmark + lockups for ESIH Dedikas. Text is converted to outlines (no live <text>).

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
KERN = {("D", "e"): -8, ("k", "a"): -8}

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

def symbol_inner(name="esih-dedikas-symbol.svg"):
    src = open(os.path.join(OUT, name), encoding="utf-8").read()
    m = re.search(r"(<g .*?</g>)", src, re.S)
    return m.group(1)

def write(name, w, h, parts):
    # round coordinates to 1 decimal: invisible at any size, ~half the file weight
    parts = [re.sub(r"-?\d+\.\d+", lambda m: f"{float(m.group()):.1f}".rstrip("0").rstrip("."), p) if "<path" in p and "scale(" not in p else p for p in parts]
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.1f} {h:.1f}" role="img" aria-label="ESIH Dedikas">\n  <title>ESIH Dedikas</title>\n' + "\n".join(parts) + "\n</svg>\n"
    open(os.path.join(OUT, name), "w", encoding="utf-8").write(svg)

def recolor(g, ink):
    return re.sub(r'stroke="#[0-9a-fA-F]+"', f'stroke="{ink}"', g)

def build(ink_sym, ink_text, ink_small, suffix):
    """Two-tier wordmark read top to bottom: small spaced 'ESIH' over a large 'Dedikas'."""
    sym = recolor(symbol_inner(), ink_sym)
    T1, T2 = 100.0, 34.0
    tr2 = 300.0                       # letterspacing for ESIH (font units)
    x0, y0, x1, y1 = ink_bounds("Dedikas", T1)
    e0, ey0, e1, ey1 = ink_bounds("ESIH", T2, tr2)
    h1, eh = y1 - y0, ey1 - ey0       # ink heights (Dedikas includes no descender)
    w_word, ew = x1 - x0, e1 - e0
    gap = h1 * 0.30
    block_h = eh + gap + h1

    def text_block(align_center):
        ex = (w_word - ew) / 2 - e0 if align_center else -e0 + 4
        dS, _ = text_path("ESIH", T2, ex, -ey0, tr2)
        dB, _ = text_path("Dedikas", T1, -x0, eh + gap - y0)
        return (f'<path fill="{ink_small}" d="{dS}"/>', f'<path fill="{ink_text}" d="{dB}"/>')

    # ---- wordmark only -------------------------------------------------
    pS, pB = text_block(False)
    write(f"esih-dedikas-wordmark{suffix}.svg", w_word, block_h, ["  " + pS, "  " + pB])

    # ---- horizontal lockup: symbol canvas = 1.55 x text block ---------
    S = block_h * 1.55
    k = S / 256.0
    tx = S * 1.12
    ty = (S - block_h) / 2 + S * 0.03
    parts = [f'  <g transform="scale({k:.4f})">{sym}</g>',
             f'  <g transform="translate({tx:.2f} {ty:.2f})">{pS}{pB}</g>']
    write(f"esih-dedikas-horizontal{suffix}.svg", tx + w_word + S * 0.02, S, parts)

    # ---- stacked lockup ------------------------------------------------
    pS, pB = text_block(True)
    S2 = w_word * 0.78
    k2 = S2 / 256.0
    W = w_word * 1.1
    sx = (W - S2) / 2
    ty2 = S2 * 1.0
    tx2 = (W - w_word) / 2
    parts = [f'  <g transform="translate({sx:.2f} 0) scale({k2:.4f})">{sym}</g>',
             f'  <g transform="translate({tx2:.2f} {ty2:.2f})">{pS}{pB}</g>']
    write(f"esih-dedikas-stacked{suffix}.svg", W, ty2 + block_h + S2 * 0.05, parts)

if __name__ == "__main__":
    build(BRAND, INK_DARK, BRAND, "")          # full colour: ESIH in the symbol's bordeaux
    build("#000000", "#000000", "#000000", "-black")
    build("#ffffff", "#ffffff", "#ffffff", "-white")
    print("ok")
