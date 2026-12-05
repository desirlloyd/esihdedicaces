// Fon vivan pataje pa index.html ak admin.html (dekorasyon sèlman, aria-hidden).
(() => {
  const heart = '<svg viewBox="0 0 256 256" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M112.48 96.28 A36.18 36.18 0 1 0 48.47 119.4 L104.75 187.12 A10.05 10.05 0 0 0 120.2 187.12 L176.48 119.4 A36.18 36.18 0 1 0 112.48 96.28"/><path d="M123.68 59.0 A60.3 60.3 0 1 0 29.92 134.82 L86.2 202.53 A34.17 34.17 0 0 0 138.75 202.53 L239.99 80.72"/></g></svg>';
  const hearts = [
    { x: "6%", s: 20, d: 22, delay: -2 },
    { x: "18%", s: 14, d: 26, delay: -15 },
    { x: "34%", s: 24, d: 30, delay: -8 },
    { x: "52%", s: 16, d: 24, delay: -19 },
    { x: "67%", s: 22, d: 28, delay: -4 },
    { x: "80%", s: 14, d: 21, delay: -12 },
    { x: "92%", s: 18, d: 27, delay: -22 }
  ];
  const layer = document.createElement("div");
  layer.className = "desk-motion";
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML =
    '<div class="desk-blob b1"></div><div class="desk-blob b2"></div><div class="desk-blob b3"></div><div class="desk-blob b4"></div>' +
    '<svg class="desk-threads" viewBox="0 0 1000 1000" preserveAspectRatio="none">' +
    '<path pathLength="1" d="M-40 220 C 180 120, 260 360, 470 260 S 820 80, 1040 210"/>' +
    '<path pathLength="1" d="M-40 640 C 160 560, 300 780, 520 690 S 860 520, 1040 620"/>' +
    '<path pathLength="1" d="M-40 900 C 220 820, 380 980, 600 880 S 900 760, 1040 840"/>' +
    "</svg>" +
    hearts.map((h) => `<span class="desk-heart" style="--x:${h.x};--s:${h.s}px;--d:${h.d}s;--delay:${h.delay}s">${heart}</span>`).join("");
  document.body.prepend(layer);
})();
