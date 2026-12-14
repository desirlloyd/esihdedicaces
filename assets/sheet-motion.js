// Mouvman fèy la (GSAP) :
//  1. Loader : logo a trase ak lank epi kè a ranpli pandan l ap flote (premye vizit nan sesyon an)
//  2. Fèy la poze sou biwo a : liy yo, maj la, washi tape, timb ak plim nan antre youn apre lòt
//  3. « Voye » : fèy la pliye an twa, glise nan yon anvlòp, so sir la tonbe, anvlòp la vole ale
// Tout mouvman yo sèvi ak transform/opacity ; yo pa janm jwe si moun nan mande mwens mouvman.
(() => {
  const root = document.documentElement;
  const intro = window.deskIntro || { loading: false, animate: false, finish() {} };
  const loaderEl = document.getElementById('introLoader');
  const sheet = document.getElementById('notebookPaper');
  const pen = document.querySelector('.pen-stand-aside');
  const pageWrap = document.querySelector('.page-wrapper');
  const gsap = window.gsap;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canAnimate = () => !!gsap && !!sheet && !reduce.matches;

  const finishIntro = () => {
    if (loaderEl) loaderEl.remove();
    root.classList.remove('is-loading');
    if (pageWrap) pageWrap.removeAttribute('aria-busy');
    try { sessionStorage.setItem('dedikas-intro', '1'); } catch (e) { /* mòd prive */ }
    intro.finish();
  };

  // GSAP pa chaje (CDN bloke, san rezo) : paj la parèt dirèkteman
  if (!gsap || !sheet) {
    root.classList.remove('sheet-intro');
    finishIntro();
    return;
  }

  const { random, clamp } = gsap.utils;
  const clamp01 = clamp(0, 1);

  // ---- 2. FÈY LA POZE SOU BIWO A ------------------------------------------
  function playEntrance(short = false) {
    const tapes = [...sheet.querySelectorAll('.washi-tape')];
    const holes = [...sheet.querySelectorAll('.binder-hole')];
    const stamp = sheet.querySelector('.scrapbook-postage-stamp');
    const margin = sheet.querySelector('.notebook-margin-line');
    const mark = sheet.querySelector('.sheet-watermark');
    const parts = [...tapes, ...holes, stamp, margin, mark].filter(Boolean);

    gsap.killTweensOf([sheet, pen, ...parts].filter(Boolean));
    sheet.classList.add('is-animating', 'is-entering');

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete() {
        gsap.set([sheet, ...parts], { clearProps: 'transform,transformOrigin,opacity,visibility' });
        if (pen && !short) gsap.set(pen, { clearProps: 'transform,opacity,visibility' });
        sheet.style.removeProperty('--rules');
        sheet.classList.remove('is-animating', 'is-entering');
      }
    });

    const rise = short ? 80 : Math.min(window.innerHeight * 0.45, 300);
    tl.fromTo(sheet,
      { y: rise, rotation: short ? -4 : -7, scale: 0.96 },
      { y: 0, rotation: -0.25, scale: 1, duration: short ? 0.7 : 0.95, ease: 'back.out(1.2)' }, 0)
      .fromTo(sheet, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power1.out' }, 0)
      // Fèy la fin ateri : tèks fòmilè a kòmanse parèt (animasyon CSS inkSettle)
      .call(() => root.classList.remove('sheet-intro'), null, short ? 0.3 : 0.55)
      .fromTo(sheet, { '--rules': 0 }, { '--rules': 1, duration: 0.7, ease: 'power2.inOut' }, 0.3)
      .from(margin, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.6, ease: 'power2.inOut' }, 0.4)
      .from(holes, { scale: 0, autoAlpha: 0, stagger: 0.08, duration: 0.3, ease: 'back.out(2)' }, 0.5)
      // Washi tape yo vin kole youn apre lòt
      .from(tapes, { scale: 1.5, y: -16, autoAlpha: 0, stagger: 0.15, duration: 0.4, ease: 'back.out(2.2)' }, short ? 0.35 : 0.65)
      .from(stamp, { scale: 0.3, rotation: -25, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)' }, short ? 0.45 : 0.8)
      .from(mark, { autoAlpha: 0, duration: 0.8, ease: 'power1.out' }, 0.7);

    // Plim nan glise soti sou dwat epi l vin poze bò kaye a
    if (pen && !short) {
      tl.fromTo(pen,
        { x: 120, rotation: 22, autoAlpha: 0 },
        { x: 0, rotation: 0, autoAlpha: 1, duration: 1.05, ease: 'back.out(1.3)' }, 0.55);
    }
    return tl;
  }

  // ---- 1. LOADER : LANK NAN KÈ A -------------------------------------------
  function runLoader() {
    if (pageWrap) pageWrap.setAttribute('aria-busy', 'true');
    const floatEl = loaderEl.querySelector('.intro-loader-float');
    const markEl = loaderEl.querySelector('.intro-loader-mark');
    const shadowEl = loaderEl.querySelector('.intro-loader-shadow');
    const labelEl = loaderEl.querySelector('.intro-loader-label');
    const pctEl = loaderEl.querySelector('.intro-loader-pct');
    const backdrop = loaderEl.querySelector('.intro-loader-backdrop');
    const strokes = [...loaderEl.querySelectorAll('.intro-stroke')];
    const level = loaderEl.querySelector('.intro-ink-level');
    const ink = loaderEl.querySelector('.intro-ink');
    const waves = loaderEl.querySelectorAll('.intro-wave');

    // Kè a an premye, answit de liy yo chape soti ladan l (menm lòd ak logo an-tèt la)
    const RANGES = [[0, 0.5], [0.3, 0.78], [0.45, 0.96]];
    const LEVEL_FROM = 194;   // anba kè a (viewBox 256)
    const LEVEL_TO = 58;      // anwo de bò kè a
    const MIN_MS = 1500;      // pou moun nan wè lank lan monte
    const MAX_MS = 5000;      // pa janm bloke paj la pi lontan
    const start = performance.now();

    // Pwogrè reyèl : DOM, polis yo (Fraunces, Caveat), epi tout resous yo
    const steps = {
      dom: document.readyState !== 'loading',
      fonts: !document.fonts,
      load: document.readyState === 'complete'
    };
    if (!steps.dom) document.addEventListener('DOMContentLoaded', () => { steps.dom = true; }, { once: true });
    if (!steps.load) window.addEventListener('load', () => { steps.load = true; }, { once: true });
    if (document.fonts) document.fonts.ready.then(() => { steps.fonts = true; });

    // Flotman : monte/desann ak yon ti balansman ; lonbraj la retresi lè logo a monte
    const loops = [
      gsap.to(floatEl, { y: -14, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.fromTo(floatEl, { rotation: -3 }, { rotation: 3, duration: 2.3, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to(shadowEl, { scaleX: 0.72, opacity: 0.5, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
      gsap.to(waves[0], { x: -128, duration: 1.6, ease: 'none', repeat: -1 }),
      gsap.fromTo(waves[1], { x: -128 }, { x: 0, duration: 2.4, ease: 'none', repeat: -1 })
    ];

    const render = (p) => {
      strokes.forEach((s, i) => {
        const [a, b] = RANGES[i];
        s.style.strokeDashoffset = String(1 - clamp01((p - a) / (b - a)));
      });
      level.setAttribute('transform', `translate(0 ${(LEVEL_FROM - p * (LEVEL_FROM - LEVEL_TO)).toFixed(2)})`);
      pctEl.textContent = String(Math.round(p * 100));
    };

    let shown = 0;
    const tick = () => {
      const elapsed = performance.now() - start;
      const real = elapsed >= MAX_MS
        ? 1
        : 0.1 + (steps.dom ? 0.2 : 0) + (steps.fonts ? 0.3 : 0) + (steps.load ? 0.4 : 0);
      // Lank lan pa janm devanse chajman an (eksepte yon ti avans pou l pa kanpe sèk)
      const target = Math.min(elapsed / MIN_MS, real >= 0.999 ? 1 : real + 0.06);
      shown += (target - shown) * (1 - Math.pow(0.9, gsap.ticker.deltaRatio()));
      if (real >= 0.999 && elapsed >= MIN_MS && shown > 0.995) {
        gsap.ticker.remove(tick);
        render(1);
        exit();
        return;
      }
      render(shown);
    };
    render(0);
    gsap.ticker.add(tick);

    function exit() {
      loops.forEach((t) => t.kill());
      loaderEl.style.pointerEvents = 'none';

      // Kè a bat yon fwa, logo a sispann flote
      gsap.timeline({ onComplete: flyHome })
        .to(floatEl, { y: 0, rotation: 0, duration: 0.35, ease: 'power2.out' }, 0)
        .to([labelEl, shadowEl], { autoAlpha: 0, y: 6, duration: 0.3, ease: 'power1.out' }, 0)
        .to(markEl, {
          keyframes: [
            { scale: 1.14, duration: 0.16, ease: 'power2.out' },
            { scale: 0.95, duration: 0.14, ease: 'power2.in' },
            { scale: 1, duration: 0.24, ease: 'power2.out' }
          ]
        }, 0.05);
    }

    // Logo a vole al poze nan plas li nan an-tèt la ; lank lan absòbe nan papye a
    function flyHome() {
      const brand = document.querySelector('.brand-lockup .brand-mark');
      const from = markEl.getBoundingClientRect();
      const to = brand ? brand.getBoundingClientRect() : null;
      const onScreen = to && to.width > 0 && to.bottom > 0 && to.top < window.innerHeight;
      const tl = gsap.timeline({ onComplete: finishIntro });

      if (onScreen) {
        tl.to(floatEl, {
          x: (to.left + to.width / 2) - (from.left + from.width / 2),
          y: (to.top + to.height / 2) - (from.top + from.height / 2),
          scale: to.width / from.width,
          duration: 0.85,
          ease: 'power3.inOut'
        }, 0);
      } else {
        tl.to(floatEl, { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0);
      }
      tl.to(ink, { opacity: 0, duration: 0.5, ease: 'power1.out' }, 0.2)
        .to(backdrop, { autoAlpha: 0, duration: 0.6, ease: 'power1.inOut' }, 0.15)
        .call(() => playEntrance(), null, 0.25);
    }
  }

  // ---- 3. ANVLÒP SELE A ----------------------------------------------------
  const LOGO_PATHS = [
    'M108.24 100.6 A30.84 30.84 0 1 0 53.68 120.31 L101.65 178.03 A8.57 8.57 0 0 0 114.83 178.03 L162.8 120.31 A30.84 30.84 0 1 0 108.24 100.6',
    'M108.33 69.74 A43.69 43.69 0 0 0 43.8 128.52 L91.77 186.25 A21.42 21.42 0 0 0 124.71 186.25 L206.63 87.67',
    'M107.95 53.02 A56.54 56.54 0 0 0 33.92 136.73 L81.89 194.46 A34.27 34.27 0 0 0 134.6 194.46 L235.13 73.48'
  ];
  const HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21l-1.4-1.3C5.4 15 2 11.9 2 8.1 2 5 4.4 2.6 7.5 2.6c1.7 0 3.4.8 4.5 2.1 1.1-1.3 2.8-2.1 4.5-2.1C19.6 2.6 22 5 22 8.1c0 3.8-3.4 6.9-8.6 11.6L12 21z"/></svg>';

  // So sir : yon wonn ki pa twò pafè (sir koule), ak logo a anprente ladan l
  function sealSvg() {
    const pts = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r = 45 + Math.sin(a * 7) * 1.8 + Math.sin(a * 3 + 1) * 1.2;
      pts.push(`${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`);
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <defs><radialGradient id="postSealWax" cx="36%" cy="30%" r="75%">
        <stop offset="0" stop-color="#e11d48"/><stop offset=".55" stop-color="#9f1239"/><stop offset="1" stop-color="#4c0519"/>
      </radialGradient></defs>
      <path d="M${pts.join(' L')} Z" fill="url(#postSealWax)"/>
      <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(255,228,230,.35)" stroke-width="1.6"/>
      <g transform="translate(50 50) scale(.22) translate(-134 -124)" fill="none" stroke="#ffe4e6" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
        ${LOGO_PATHS.map((d) => `<path d="${d}"/>`).join('')}
      </g>
    </svg>`;
  }

  // Kopi fèy la an 4 panno 3D (ak tèks moun nan te ekri), pou nou ka pliye l tout bon :
  // anwo-goch fiks, anba-goch pliye sou li ; kolòn dwat la (ak anba-dwat) pliye sou goch la.
  function buildFoldPaper(W, H) {
    const realFields = [...sheet.querySelectorAll('input, textarea')];
    const tpl = sheet.cloneNode(true);
    tpl.classList.remove('is-animating', 'is-entering');
    tpl.removeAttribute('style');

    const slice = (ox, oy) => {
      const c = tpl.cloneNode(true);
      c.classList.add('fold-clone');
      c.inert = true;
      Object.assign(c.style, { width: `${W}px`, height: `${H}px`, left: `${-ox}px`, top: `${-oy}px` });
      c.querySelectorAll('input, textarea').forEach((f, i) => {
        const src = realFields[i];
        if (!src) return;
        if (f.type === 'radio' || f.type === 'checkbox') {
          f.name = `fold-${f.name}`;
          f.checked = src.checked;
        } else {
          f.value = src.value;
        }
      });
      return c;
    };
    const el = (cls, css) => {
      const d = document.createElement('div');
      d.className = cls;
      if (css) Object.assign(d.style, css);
      return d;
    };
    const face = (cls, content) => {
      const d = el(`fold-face ${cls}`);
      if (content) d.appendChild(content);
      const dim = document.createElement('i');
      dim.className = 'fold-dim';
      d.appendChild(dim);
      return d;
    };
    const half = { width: `${W / 2}px`, height: `${H / 2}px` };

    const paper = el('fold-paper', { width: `${W}px`, height: `${H}px` });
    const colL = el('fold-col', { ...half, left: '0px', top: '0px' });
    const flapL = el('fold-flap');
    const colR = el('fold-col fold-col-r', { ...half, left: `${W / 2}px`, top: '0px' });
    const flapR = el('fold-flap');

    const tl = face('front', slice(0, 0));
    const blFront = face('front', slice(0, H / 2));
    const blBack = face('back back-x');
    const trFront = face('front', slice(W / 2, 0));
    const trBack = face('back back-y');
    const brFront = face('front', slice(W / 2, H / 2));
    const brBack = face('back back-x');

    flapL.append(blFront, blBack);
    flapR.append(brFront, brBack);
    colL.append(tl, flapL);
    colR.append(trFront, trBack, flapR);
    paper.append(colL, colR);

    const dim = (f) => f.querySelector('.fold-dim');
    return {
      paper, colL, colR, flaps: [flapL, flapR],
      dims: {
        fold1In: [dim(blFront), dim(brFront)],
        fold1Out: [dim(blBack), dim(brBack)],
        fold2In: [dim(trFront), dim(brBack)],
        fold2Out: [dim(trBack)]
      }
    };
  }

  function playSend({ onHidden } = {}) {
    if (!canAnimate()) return Promise.resolve(false);
    let hiddenDone = false;
    const hidden = () => {
      if (hiddenDone) return;
      hiddenDone = true;
      if (typeof onHidden === 'function') onHidden();
    };

    return new Promise((resolve) => {
      let overlay = null;
      try {
        const r = sheet.getBoundingClientRect();
        const W = sheet.offsetWidth;
        const H = sheet.offsetHeight;
        const vh = window.innerHeight;
        const vw = document.documentElement.clientWidth;

        // Fèy la leve, li vin nan mitan ekran an nan yon gwosè ki antre nèt
        const s = Math.min(1, (vw * 0.86) / W, (vh * 0.66) / H);
        const startLeft = r.left + r.width / 2 - W / 2;
        const startTop = r.top + r.height / 2 - H / 2;
        const liftX = vw / 2 - (startLeft + W / 2);
        const liftY = vh * 0.4 - (startTop + H / 2);

        // Anvlòp la : pi ba sou ekran an ; lèt pliye a (an 4) antre ladan l kouche
        const envW = Math.round(Math.min(300, vw * 0.66));
        const envH = Math.round(envW * 0.64);
        const envLeft = vw / 2 - envW / 2;
        const envTop = Math.min(vh * 0.7 - envH / 2, vh - envH - 16);
        const flapH = envH * 0.56;
        const letterTop = envH * 0.14;
        const letterH = envH * 0.78;
        const letterW = Math.min(envW * 0.88, letterH * (H / W));
        const letterLeft = (envW - letterW) / 2;
        const sealSize = envW * 0.22;
        const sealTop = flapH - sealSize * 0.62;

        overlay = document.createElement('div');
        overlay.className = 'post-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.innerHTML = `
          <div class="post-env" style="left:${envLeft}px;top:${envTop}px;width:${envW}px;height:${envH}px">
            <div class="post-env-back"></div>
            <div class="post-env-flap" style="height:${flapH}px"></div>
            <div class="post-env-letter" style="left:${letterLeft}px;top:${letterTop}px;width:${letterW}px;height:${letterH}px"></div>
            <div class="post-env-front"></div>
            <div class="post-env-seal" style="left:${(envW - sealSize) / 2}px;top:${sealTop}px;width:${sealSize}px;height:${sealSize}px">${sealSvg()}</div>
          </div>`;
        const fold = buildFoldPaper(W, H);
        Object.assign(fold.paper.style, { left: `${startLeft}px`, top: `${startTop}px` });
        overlay.appendChild(fold.paper);   // fèy la pase devan anvlòp la
        document.body.appendChild(overlay);

        const env = overlay.querySelector('.post-env');
        const flap = overlay.querySelector('.post-env-flap');
        const letter = overlay.querySelector('.post-env-letter');
        const seal = overlay.querySelector('.post-env-seal');
        const { paper, colL, colR, flaps, dims } = fold;

        sheet.classList.add('is-animating');
        gsap.set(paper, { autoAlpha: 0, rotation: -0.25, transformOrigin: '50% 50%' });
        // Ti dekalaj z pou kouch pliye yo pa goumen ak sa ki anba yo
        gsap.set(flaps, { z: 1, transformOrigin: '50% 0%' });
        gsap.set(colR, { z: 2, transformOrigin: '0% 50%' });
        gsap.set(flap, { rotationX: 180, zIndex: 1 });
        gsap.set([letter, seal], { autoAlpha: 0 });
        gsap.set(env, { autoAlpha: 0, y: 50, scale: 0.92 });

        const finalCx = envLeft + letterLeft + letterW / 2;
        const finalCy = envTop + letterTop + letterH / 2;

        // 1. Kopi 3D a pran plas vrè fèy la (menm kote, menm gwosè) ; fòmilè a vide anba l
        const takeSheet = () => {
          gsap.set(paper, { autoAlpha: 1 });
          gsap.set(sheet, { autoAlpha: 0 });
          gsap.set(sheet, { clearProps: 'transform,transformOrigin' });
          hidden();
        };

        // 2. Fèy pliye an 4 la vin yon sèl ti lèt plat nan kouch anvlòp la
        const takeLetter = () => {
          const q = colL.getBoundingClientRect();
          gsap.set(letter, {
            autoAlpha: 1,
            zIndex: 6,
            x: q.left + q.width / 2 - finalCx,
            y: q.top + q.height / 2 - finalCy,
            rotation: 90,
            scaleX: q.height / letterW,
            scaleY: q.width / letterH
          });
          gsap.set(paper, { autoAlpha: 0 });
        };

        const splashDots = Array.from({ length: 7 }, () => {
          const d = document.createElement('span');
          d.className = 'post-splash';
          env.appendChild(d);
          return d;
        });
        const sx = envW / 2 - 4;
        const sy = sealTop + sealSize / 2 - 4;

        const spawnHeart = () => {
          const h = document.createElement('span');
          h.className = 'post-heart';
          h.innerHTML = HEART_SVG;
          const size = random(12, 22);
          h.style.width = h.style.height = `${size}px`;
          overlay.appendChild(h);
          const ex = envLeft + envW / 2 + gsap.getProperty(env, 'x');
          const ey = envTop + envH / 2 + gsap.getProperty(env, 'y');
          gsap.set(h, { x: ex - size / 2, y: ey - size / 2, rotation: random(-30, 30), scale: 0.3 });
          gsap.to(h, { x: `+=${random(-36, 36)}`, y: `+=${random(10, 50)}`, scale: 1, rotation: `+=${random(-40, 40)}`, duration: 0.9, ease: 'power1.out' });
          gsap.to(h, { opacity: 0, duration: 0.45, delay: 0.45, onComplete: () => h.remove() });
        };

        let entrance = null;
        const tl = gsap.timeline({
          onComplete: async () => {
            if (entrance) await entrance;
            gsap.delayedCall(1, () => overlay && overlay.remove());
            resolve(true);
          }
        });

        const FOLD = 0.8;          // yon pli
        const F1 = 1.0;            // premye pli : anba monte sou anwo
        const F2 = F1 + FOLD + 0.3; // dezyèm pli : dwat vin sou goch
        const ENV = F2 + FOLD + 0.1;
        const IN = ENV + 0.45;      // lèt la ale nan anvlòp la
        const SEAL = IN + 1.05;     // klapè a fèmen

        tl
          // Kout tanpon : fèy la peze yon ti kras
          .to(sheet, { scale: 0.985, duration: 0.09, ease: 'power2.out' }, 0)
          .to(sheet, { scale: 1, duration: 0.14, ease: 'power2.out' }, 0.09)
          .call(takeSheet, null, 0.24)
          // Fèy la leve soti sou biwo a, li vin nan mitan
          .to(paper, { x: liftX, y: liftY, scale: s, rotation: -1.5, duration: 0.65, ease: 'power2.inOut' }, 0.26)

          // PLI 1 : mwatye anba a vire monte sou mwatye anwo a
          .to(flaps, { rotationX: 180, duration: FOLD, ease: 'power2.inOut' }, F1)
          .to(dims.fold1In, { opacity: 0.32, duration: FOLD / 2, ease: 'power1.in' }, F1)
          .fromTo(dims.fold1Out, { opacity: 0.32 }, { opacity: 0, duration: FOLD / 2, ease: 'power1.out', immediateRender: false }, F1 + FOLD / 2)
          // ti fèy la rete nan mitan pandan l ap pliye
          .to(paper, { y: liftY + (H * s) / 4, rotation: 1, duration: 0.55, ease: 'power2.inOut' }, F1 + FOLD * 0.55)

          // PLI 2 : kolòn dwat la vire sou kolòn goch la
          .to(colR, { rotationY: -180, duration: FOLD, ease: 'power2.inOut' }, F2)
          .to(dims.fold2In, { opacity: 0.28, duration: FOLD / 2, ease: 'power1.in' }, F2)
          .fromTo(dims.fold2Out, { opacity: 0.28 }, { opacity: 0, duration: FOLD / 2, ease: 'power1.out', immediateRender: false }, F2 + FOLD / 2)
          .to(paper, { x: liftX + (W * s) / 4, rotation: 0, duration: 0.55, ease: 'power2.inOut' }, F2 + FOLD * 0.55)
          // Ti peze sou pli yo, tankou yon dwèt ki make yo
          .to(paper, { scale: s * 0.97, duration: 0.12, ease: 'power1.out', yoyo: true, repeat: 1 }, F2 + FOLD + 0.02)

          // Anvlòp la parèt anba a, klapè a louvri
          .to(env, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.6)' }, ENV - 0.2)
          .call(takeLetter, null, ENV + 0.3)
          // Lèt pliye a vire kouche epi l vin anwo ouvèti anvlòp la...
          .to(letter, { x: 0, y: -envH * 0.95, rotation: 0, scaleX: 1, scaleY: 1, duration: 0.6, ease: 'power2.inOut' }, IN - 0.13)
          .set(letter, { zIndex: 2 }, IN + 0.5)
          // ...answit li glise antre nan pòch la
          .to(letter, { y: 0, duration: 0.42, ease: 'power2.in' }, IN + 0.52)

          // Fèmen klapè a (li pase devan lèt la lè l fin vire mwatye)
          .to(flap, { rotationX: 0, duration: 0.36, ease: 'power2.inOut' }, SEAL)
          .set(flap, { zIndex: 4 }, SEAL + 0.18)
          // So sir la tonbe
          .fromTo(seal, { scale: 2.4, rotation: -20, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.22, ease: 'power4.in' }, SEAL + 0.4)
          .to(seal, { scaleX: 1.12, scaleY: 0.88, duration: 0.07, yoyo: true, repeat: 1, ease: 'power1.out' }, SEAL + 0.62)
          .fromTo(splashDots,
            { x: sx, y: sy, scale: 0.4, opacity: 1 },
            {
              x: (i) => sx + Math.cos((i / 7) * Math.PI * 2 + 0.4) * random(26, 44),
              y: (i) => sy + Math.sin((i / 7) * Math.PI * 2 + 0.4) * random(26, 44),
              scale: () => random(0.5, 1.2),
              duration: 0.45,
              ease: 'power3.out',
              immediateRender: false
            }, SEAL + 0.62)
          .to(splashDots, { opacity: 0, duration: 0.25 }, SEAL + 0.82)
          .to(env, { keyframes: { x: [0, -3, 3, -2, 0] }, duration: 0.22, ease: 'none' }, SEAL + 0.62)
          // Anvlòp la vole al nan bwat sekrè a, li kite yon tras ti kè dèyè l
          .to(env, { x: vw * 0.32, y: -(envTop + envH * 1.4), rotation: 14, scale: 0.42, duration: 0.95, ease: 'power2.in' }, SEAL + 1.05)
          .to(env, { autoAlpha: 0, duration: 0.25 }, SEAL + 1.75)
          .call(() => { entrance = playEntrance(true); }, null, SEAL + 1.35);

        for (let i = 0; i < 9; i++) tl.call(spawnHeart, null, SEAL + 1.1 + i * 0.08);
      } catch (err) {
        console.error('Animasyon anvlòp la pa mache :', err);
        if (overlay) overlay.remove();
        gsap.set(sheet, { clearProps: 'transform,transformOrigin,opacity,visibility' });
        sheet.classList.remove('is-animating');
        hidden();
        resolve(false);
      }
    });
  }

  // Erè : fèy la fè « non » ak tèt li
  function playError() {
    if (!canAnimate()) return;
    sheet.classList.add('is-animating');
    gsap.to(sheet, {
      keyframes: { rotation: [-0.25, -1.6, 1.1, -0.9, 0.4, -0.25] },
      duration: 0.6,
      ease: 'power1.inOut',
      onComplete() {
        gsap.set(sheet, { clearProps: 'transform' });
        sheet.classList.remove('is-animating');
      }
    });
  }

  window.sheetMotion = { canAnimate, playSend, playError };

  // ---- DEMARAJ -------------------------------------------------------------
  if (intro.loading && loaderEl && canAnimate()) {
    // Logo an-tèt la p ap desine tèt li : se logo loader a ki vin poze sou li
    const lockup = document.querySelector('.brand-lockup.is-drawing');
    if (lockup) lockup.classList.remove('is-drawing');
    runLoader();
  } else {
    finishIntro();
    if (root.classList.contains('sheet-intro') && canAnimate()) playEntrance();
    else root.classList.remove('sheet-intro');
  }
})();
