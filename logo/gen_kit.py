"""Final symbol masters for ESIH Dedikas (direction A, 'Kè ki pale')."""
import os, sys
import gen_concepts as g

OUT = sys.argv[1] if len(sys.argv) > 1 else "kit/master"
os.makedirs(OUT, exist_ok=True)
BRAND = "#9f1239"

def build(name, ink, gap, stroke, n, starts, tails, pad=0.08):
    g.GAP, g.STROKE, g.INK = gap, stroke, ink
    g.write_svg(name, g.concept_heart(n, starts, tails), OUT, pad_ratio=pad, title="ESIH Dedikas")

# primary: heart + two escaping lines
build("esih-dedikas-symbol.svg", BRAND, 15.0, 7.5, 3, (0, 40, 66), (0, 62, 96))
build("esih-dedikas-symbol-black.svg", "#000000", 15.0, 7.5, 3, (0, 40, 66), (0, 62, 96))
# reversed (on dark): strokes thinned ~7% to counter irradiation
build("esih-dedikas-symbol-reversed.svg", "#ffffff", 15.0, 7.0, 3, (0, 40, 66), (0, 62, 96))
# small-size cut (<= 32 px): one escaping line, heavier stroke, wider gap
build("esih-dedikas-symbol-small.svg", BRAND, 24.0, 13.0, 2, (0, 40), (0, 70), pad=0.04)
print("ok")
