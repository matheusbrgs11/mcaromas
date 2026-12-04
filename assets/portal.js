/* A porta do jardim
   Abertura da página inicial: muro de pedra com hera, porta de madeira de duas folhas,
   luz dourada vazando pelas frestas e vagalumes. Ao abrir, a porta gira para dentro,
   a luz invade a cena e a câmera atravessa o vão até a página principal.
   Tudo é desenhado por código (canvas + CSS 3D), sem imagens externas. */
(() => {
  'use strict';
  const root = document.documentElement;
  const waiters = [];
  const api = window.MCPortal = { active: false, onDone(cb) { api.active ? waiters.push(cb) : cb(); } };
  if (!root.classList.contains('pt-pre')) return;
  api.active = true;
  try { history.replaceState(history.state, '', location.pathname + location.hash); } catch {}
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  root.classList.add('pt-lock');

  /* ---------- utilitários ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeIn = t => t * t * t;
  function rng(seed) {
    return () => {
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function noise2(seed) {
    const r = rng(seed), P = new Uint8Array(512), G = new Float32Array(256);
    const perm = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    for (let i = 0; i < 512; i++) P[i] = perm[i & 255];
    for (let i = 0; i < 256; i++) G[i] = r();
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const a = G[P[P[X] + Y]], b = G[P[P[X + 1] + Y]], c = G[P[P[X] + Y + 1]], d = G[P[P[X + 1] + Y + 1]];
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }
  function fbm(n, x, y, o) {
    let s = 0, a = .5, f = 1, norm = 0;
    for (let i = 0; i < o; i++) { s += a * n(x * f, y * f); norm += a; a *= .5; f *= 2.03; }
    return s / norm;
  }
  function archPath(c, x, y, w, h) {
    c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2);
    c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath();
  }
  const K = Math.min(devicePixelRatio || 1, 1.5);

  /* ---------- DOM ---------- */
  const el = document.createElement('div');
  el.id = 'portal';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Entrada do jardim Maria Clara Aromas');
  el.innerHTML = `
    <div class="pt-scene">
      <div class="pt-door">
        <div class="pt-light"></div>
        <div class="pt-leaf l"><i class="pt-edge"></i><i class="pt-key"></i></div>
        <div class="pt-leaf r"><i class="pt-edge"></i></div>
        <i class="pt-seam"></i><i class="pt-sill"></i>
      </div>
      <canvas class="pt-wall"></canvas>
      <div class="pt-spill"></div>
      <div class="pt-rays"></div>
      <canvas class="pt-fg"></canvas>
    </div>
    <canvas class="pt-fx"></canvas>
    <div class="pt-ui">
      <span class="pt-eyebrow">Maria Clara Aromas</span>
      <p class="pt-title">Existe um jardim <em>atrás desta porta</em></p>
    </div>
    <div class="pt-cta">
      <button class="pt-open" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/></svg>Abrir a porta</button>
      <span class="pt-hint">ou toque na porta</span>
    </div>
    <button class="pt-skip" type="button">Pular</button>`;
  document.body.appendChild(el);
  const $ = s => el.querySelector(s);
  const scene = $('.pt-scene'), door = $('.pt-door'), wall = $('.pt-wall'), fg = $('.pt-fg'), fx = $('.pt-fx');
  const leafL = $('.pt-leaf.l'), leafR = $('.pt-leaf.r'), light = $('.pt-light'), seam = $('.pt-seam'), sill = $('.pt-sill');
  const spill = $('.pt-spill'), rays = $('.pt-rays'), ui = $('.pt-ui'), cta = $('.pt-cta'), key = $('.pt-key');

  /* ---------- geometria ---------- */
  let G;
  function layout() {
    const vw = innerWidth, vh = innerHeight;
    let doorW = Math.min(vh * .62 * .58, vw * .6);
    const doorH = doorW / .58, bottom = vh * .87, top = bottom - doorH, cx = vw / 2;
    const R = doorW / 2, rev = doorW * .045, ring = doorW * .17;
    const inW = doorW - 2 * rev, inH = doorH - rev, r = inW / 2;
    const s = clamp(doorW / 320, .55, 1.4);
    G = { vw, vh, doorW, doorH, bottom, top, cx, R, rev, ring, inW, inH, r, inTop: top + rev, inLeft: cx - inW / 2, cy: top + R, s,
      ox: cx, oy: top + rev + inH * .6 };
  }

  /* ---------- madeira das folhas ---------- */
  function woodLeaf(w, h, seed, right) {
    const W = Math.ceil(w * K), H = Math.ceil(h * K);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const img = x.createImageData(W, H), d = img.data;
    const r = rng(seed), n1 = noise2(seed + 1), n2 = noise2(seed + 2), n3 = noise2(seed + 3);
    const planks = 3, pw = w / planks;
    const par = Array.from({ length: planks }, () => ({
      tone: .86 + r() * .26, off: r() * 90, grey: r() * .35,
      knots: Array.from({ length: 1 + (r() * 2 | 0) }, () => ({ x: pw * (.25 + r() * .5), y: h * (.2 + r() * .7), r: (5 + r() * 6) }))
    }));
    const L = [128, 86, 54], D = [52, 32, 19], GR = [112, 104, 94], DIRT = [46, 50, 30];
    let p = 0;
    for (let Y = 0; Y < H; Y++) {
      const ys = Y / K;
      for (let X = 0; X < W; X++, p += 4) {
        const xs = X / K, i = Math.min(planks - 1, xs / pw | 0), lx = xs - i * pw, P = par[i];
        let t = (xs + (fbm(n1, xs * .012 + P.off, ys * .0022, 3) - .5) * 34) * .55;
        let kdark = 1;
        for (const k of P.knots) {
          const dx = lx - k.x, dy = (ys - k.y) * .38, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < k.r * 4) {
            const wgt = Math.exp(-dist / (k.r * 1.3));
            t = lerp(t, dist * 1.1 + P.off, wgt);
            if (dist < k.r * .5) kdark = Math.min(kdark, .42 + dist / (k.r * .5) * .45);
          }
        }
        const ring = .5 + .5 * Math.sin(t + fbm(n2, xs * .05, ys * .012, 2) * 4);
        const lines = ring * ring * ring;
        const fiber = fbm(n3, xs * .9, ys * .025, 2);
        let v = P.tone * (.6 + .28 * fiber - .34 * lines + .2 * (fbm(n2, xs * .02 + 40, ys * .004, 2) - .5));
        v = clamp(v, 0, 1.1);
        let cr = D[0] + (L[0] - D[0]) * v, cg = D[1] + (L[1] - D[1]) * v, cb = D[2] + (L[2] - D[2]) * v;
        const gm = clamp((fbm(n3, xs * .006 + P.off, ys * .004, 3) - .36) / .3) * (.45 + P.grey);
        const gv = .62 + .45 * v;
        cr = lerp(cr, GR[0] * gv, gm * .7); cg = lerp(cg, GR[1] * gv, gm * .7); cb = lerp(cb, GR[2] * gv, gm * .7);
        let m = (.84 + .16 * Math.sin(Math.PI * lx / pw)) * kdark;
        if (lx < 1.4 || lx > pw - 1.4) m *= .22;
        else if (lx < 3.2) m *= 1.16;
        else if (lx > pw - 4) m *= .72;
        const by = ys / h;
        if (by > .84) {
          const f = (by - .84) / .16 * (.4 + .6 * fbm(n1, xs * .05, ys * .05, 2));
          cr = lerp(cr, DIRT[0], f * .6); cg = lerp(cg, DIRT[1], f * .6); cb = lerp(cb, DIRT[2], f * .6);
        }
        const hinge = right ? (w - xs) : xs;
        m *= .78 + .22 * clamp(hinge / 30) ;
        m *= (.9 + .14 * (1 - by)) * .8;
        d[p] = cr * m; d[p + 1] = cg * m; d[p + 2] = cb * m; d[p + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
    x.scale(K, K);
    const s = G.s;
    // ferragens: tiras de dobradiça em ferro forjado
    x.save();
    if (right) { x.translate(w, 0); x.scale(-1, 1); }
    const strapYs = [G.r + (h - G.r) * .1, h * .83];
    for (const sy of strapYs) {
      const t0 = 13 * s, len = w * .84;
      x.save();
      x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 5 * s; x.shadowOffsetY = 3 * s;
      x.beginPath();
      x.moveTo(-2, sy - t0 / 2); x.lineTo(len, sy - t0 * .3); x.arc(len + t0 * .45, sy, t0 * .55, Math.PI * 1.25, Math.PI * .75);
      x.lineTo(len, sy + t0 * .3); x.lineTo(-2, sy + t0 / 2); x.closePath();
      const gr = x.createLinearGradient(0, sy - t0 / 2, 0, sy + t0 / 2);
      gr.addColorStop(0, '#4a443e'); gr.addColorStop(.25, '#2b2724'); gr.addColorStop(1, '#100e0d');
      x.fillStyle = gr; x.fill(); x.restore();
      for (let i = 0; i < 26; i++) {
        x.fillStyle = `rgba(${120 + r() * 40},${55 + r() * 25},${25 + r() * 15},${.18 + r() * .25})`;
        x.beginPath(); x.ellipse(r() * len, sy + (r() - .5) * t0 * .7, (1 + r() * 3) * s, (.6 + r() * 1.4) * s, 0, 0, 7); x.fill();
      }
      for (let rx = 16 * s; rx < len; rx += 34 * s) rivet(x, rx, sy, 2.7 * s);
      rivet(x, len + t0 * .45, sy, 3 * s);
      // gonzo
      const kg = x.createLinearGradient(-6 * s, 0, 6 * s, 0);
      kg.addColorStop(0, '#0d0c0b'); kg.addColorStop(.45, '#4b4540'); kg.addColorStop(1, '#141210');
      x.fillStyle = kg; x.fillRect(-4 * s, sy - 15 * s, 9 * s, 30 * s);
    }
    // cravos ao longo das tábuas
    for (let i = 0; i < 3; i++) for (const ny of [h * .5, h * .62]) rivet(x, pw * i + pw / 2, ny, 2.2 * s, true);
    x.restore();
    // puxador de argola (folha direita) e espelho de fechadura (folha esquerda)
    const free = right ? 26 * s : w - 26 * s, hy = h * .56;
    if (right) {
      x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 4 * s; x.shadowOffsetY = 2 * s;
      const bp = x.createRadialGradient(free - 3 * s, hy - 3 * s, 1, free, hy, 11 * s);
      bp.addColorStop(0, '#57504a'); bp.addColorStop(1, '#141211');
      x.fillStyle = bp; x.beginPath(); x.arc(free, hy, 10 * s, 0, 7); x.fill(); x.restore();
      x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 6 * s; x.shadowOffsetX = 2 * s; x.shadowOffsetY = 5 * s;
      x.strokeStyle = '#1b1816'; x.lineWidth = 4 * s; x.beginPath(); x.ellipse(free, hy + 15 * s, 13 * s, 15 * s, 0, 0, 7); x.stroke(); x.restore();
      x.strokeStyle = 'rgba(160,150,140,.55)'; x.lineWidth = 1.1 * s; x.beginPath(); x.ellipse(free, hy + 15 * s, 13 * s, 15 * s, 0, Math.PI * 1.05, Math.PI * 1.6); x.stroke();
      rivet(x, free, hy, 3 * s);
    } else {
      x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 4 * s; x.shadowOffsetY = 2 * s;
      const pg = x.createLinearGradient(free - 8 * s, 0, free + 8 * s, 0);
      pg.addColorStop(0, '#1a1715'); pg.addColorStop(.4, '#4d4640'); pg.addColorStop(1, '#151311');
      x.fillStyle = pg; x.beginPath(); x.roundRect(free - 8 * s, hy - 18 * s, 16 * s, 36 * s, 7 * s); x.fill(); x.restore();
      x.fillStyle = '#050403'; x.beginPath(); x.arc(free, hy - 3 * s, 3 * s, 0, 7);
      x.moveTo(free - 2 * s, hy - 1 * s); x.lineTo(free - 3.2 * s, hy + 8 * s); x.lineTo(free + 3.2 * s, hy + 8 * s); x.lineTo(free + 2 * s, hy - 1 * s); x.fill();
      rivet(x, free, hy - 13 * s, 1.8 * s); rivet(x, free, hy + 13 * s, 1.8 * s);
      key.style.left = free + 'px'; key.style.top = (hy + 1 * s) + 'px';
    }
    // sombra de recuo no topo e luz fria do anoitecer
    const sh = x.createLinearGradient(0, 0, 0, h);
    sh.addColorStop(0, 'rgba(0,0,0,.45)'); sh.addColorStop(.12, 'rgba(0,0,0,.08)'); sh.addColorStop(.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.35)');
    x.fillStyle = sh; x.fillRect(0, 0, w, h);
    return c.toDataURL('image/jpeg', .9);
  }
  function rivet(x, px, py, rad, square) {
    const g = x.createRadialGradient(px - rad * .4, py - rad * .4, rad * .1, px, py, rad);
    g.addColorStop(0, '#8a8178'); g.addColorStop(.5, '#3a3531'); g.addColorStop(1, '#0d0c0b');
    x.fillStyle = 'rgba(0,0,0,.45)';
    x.beginPath(); square ? x.rect(px - rad + 1, py - rad + 1.4, rad * 2, rad * 2) : x.arc(px + .8, py + 1.2, rad, 0, 7); x.fill();
    x.fillStyle = g; x.beginPath(); square ? x.rect(px - rad, py - rad, rad * 2, rad * 2) : x.arc(px, py, rad, 0, 7); x.fill();
  }

  /* ---------- muro de pedra ---------- */
  function stone(c, r, pts, bx, by, bw, bh, tone) {
    c.save();
    c.beginPath();
    const n = pts.length;
    c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    }
    c.closePath();
    const hue = 26 + r() * 18, sat = 9 + r() * 16, lig = (tone || 1) * (31 + r() * 21);
    c.fillStyle = `hsl(${hue},${sat}%,${lig}%)`; c.fill();
    c.clip();
    const g = c.createLinearGradient(bx, by, bx + bw * .5, by + bh);
    g.addColorStop(0, 'rgba(255,238,214,.2)'); g.addColorStop(.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.38)');
    c.fillStyle = g; c.fillRect(bx - 4, by - 4, bw + 8, bh + 8);
    c.restore();
  }
  function rectStone(c, r, x, y, w, h, gap, tone) {
    const j = () => (r() - .5) * gap * 1.6;
    const ch = Math.min(w, h) * (.06 + r() * .1);
    const pts = [
      [x + gap + ch + j(), y + gap + j()], [x + w - gap - ch + j(), y + gap + j()], [x + w - gap + j(), y + gap + ch + j()],
      [x + w - gap + j(), y + h - gap - ch + j()], [x + w - gap - ch + j(), y + h - gap + j()], [x + gap + ch + j(), y + h - gap + j()],
      [x + gap + j(), y + h - gap - ch + j()], [x + gap + j(), y + gap + ch + j()]
    ];
    stone(c, r, pts, x, y, w, h, tone);
  }
  function drawWall() {
    const { vw, vh, s, cx, cy, R, ring, top, bottom, doorW, rev, inW, inH, inTop, inLeft } = G;
    wall.width = Math.ceil(vw * K); wall.height = Math.ceil(vh * K);
    const c = wall.getContext('2d'); c.scale(K, K);
    const r = rng(11);
    c.fillStyle = '#1f1d1a'; c.fillRect(0, 0, vw, vh);
    const gap = 3.2 * s;
    let y = -r() * 30 * s;
    while (y < bottom + 20 * s) {
      const rh = (32 + r() * 24) * s;
      let x = -r() * 90 * s;
      while (x < vw) { const sw = (64 + r() * 96) * s; rectStone(c, r, x, y, sw, rh, gap); x += sw; }
      y += rh;
    }
    // chão: soleira, caminho e terra
    const gy = bottom;
    const gg = c.createLinearGradient(0, gy, 0, vh);
    gg.addColorStop(0, '#1d2219'); gg.addColorStop(1, '#0c100b');
    c.fillStyle = gg; c.fillRect(0, gy, vw, vh - gy);
    for (let i = 0; i < 3; i++) {
      const py = gy + (18 + i * 24) * s * (1 + i * .25), pwid = (R * 1.5 - i * 6 * s) * (1 + i * .35), ph = (9 + i * 4) * s;
      c.save(); c.beginPath(); c.ellipse(cx + (r() - .5) * 14 * s, py, pwid / 2, ph, 0, 0, 7);
      c.fillStyle = `hsl(32,${8 + r() * 6}%,${30 - i * 3}%)`; c.fill(); c.clip();
      const pg = c.createLinearGradient(0, py - ph, 0, py + ph); pg.addColorStop(0, 'rgba(255,236,210,.22)'); pg.addColorStop(1, 'rgba(0,0,0,.4)');
      c.fillStyle = pg; c.fillRect(cx - pwid, py - ph, pwid * 2, ph * 2); c.restore();
    }
    // arco: massa, aduelas e ombreiras
    const Ro = R + ring;
    c.fillStyle = '#1c1a17';
    archPath(c, cx - Ro, top - ring, Ro * 2, bottom - top + ring); c.fill();
    const N = 13;
    for (let i = 0; i < N; i++) {
      const a0 = Math.PI + i * Math.PI / N, a1 = a0 + Math.PI / N, ga = gap / R;
      const ro = (i === (N - 1) / 2 ? Ro * 1.05 : Ro) - gap * .6, ri = R + gap * .4;
      const pts = [
        [cx + Math.cos(a0 + ga) * ri, cy + Math.sin(a0 + ga) * ri], [cx + Math.cos(a0 + ga) * ro, cy + Math.sin(a0 + ga) * ro],
        [cx + Math.cos((a0 + a1) / 2) * (ro + 2 * s), cy + Math.sin((a0 + a1) / 2) * (ro + 2 * s)],
        [cx + Math.cos(a1 - ga) * ro, cy + Math.sin(a1 - ga) * ro], [cx + Math.cos(a1 - ga) * ri, cy + Math.sin(a1 - ga) * ri]
      ];
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      stone(c, r, pts, Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1.12);
    }
    for (const side of [-1, 1]) {
      let jy = cy; let i = 0;
      while (jy < bottom - 2) {
        const bh = Math.min((bottom - cy) / 5, bottom - jy), bw = ring * (i % 2 ? 1 : 1.32);
        const x0 = side < 0 ? cx - R - bw : cx + R;
        rectStone(c, r, x0, jy, bw, bh, gap, 1.1);
        jy += bh; i++;
      }
    }
    // soleira de pedra
    c.save(); c.beginPath(); c.roundRect(cx - Ro - 6 * s, bottom - 2 * s, (Ro + 6 * s) * 2, 13 * s, 3 * s);
    c.fillStyle = '#5b544b'; c.fill(); c.clip();
    const sg = c.createLinearGradient(0, bottom - 2 * s, 0, bottom + 11 * s); sg.addColorStop(0, 'rgba(255,240,220,.3)'); sg.addColorStop(.3, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.5)');
    c.fillStyle = sg; c.fillRect(0, bottom - 3 * s, vw, 16 * s); c.restore();
    // recuo do vão (espessura do muro)
    c.save();
    archPath(c, cx - R, top, doorW, bottom - top);
    c.fillStyle = '#26221d'; c.fill(); c.clip();
    const rg = c.createLinearGradient(cx - R, 0, cx + R, 0);
    rg.addColorStop(0, 'rgba(0,0,0,.55)'); rg.addColorStop(.1, 'rgba(0,0,0,.15)'); rg.addColorStop(.9, 'rgba(0,0,0,.15)'); rg.addColorStop(1, 'rgba(0,0,0,.6)');
    c.fillStyle = rg; c.fillRect(cx - R, top, doorW, bottom - top);
    c.restore();

    // textura (grão da pedra) e musgo, em meia resolução
    const hw = Math.ceil(vw / 2), hh = Math.ceil(vh / 2);
    const gC = document.createElement('canvas'), mC = document.createElement('canvas');
    gC.width = mC.width = hw; gC.height = mC.height = hh;
    const gI = gC.getContext('2d').createImageData(hw, hh), mI = mC.getContext('2d').createImageData(hw, hh);
    const n1 = noise2(21), n2 = noise2(22), n3 = noise2(23);
    let p = 0;
    for (let Y = 0; Y < hh; Y++) for (let X = 0; X < hw; X++, p += 4) {
      const wx = X * 2, wy = Y * 2;
      const gv = clamp(.9 + 1.05 * (fbm(n1, wx * .035, wy * .035, 4) - .5) + .45 * (n3(wx * .45, wy * .45) - .5), 0, 1) * 255;
      gI.data[p] = gI.data[p + 1] = gI.data[p + 2] = gv; gI.data[p + 3] = 255;
      const dx = (wx - cx) / (Ro * 1.25), dy = (wy - cy) / (Ro * 1.25), nearArch = Math.exp(-Math.abs(Math.sqrt(dx * dx + dy * dy) - 1) * 4);
      const m = fbm(n2, wx * .018, wy * .018, 4) + Math.pow(wy / vh, 3) * .28 + nearArch * .1;
      if (m > .62) {
        const f = n3(wx * .25, wy * .25), a = clamp((m - .62) * 5) * clamp((f - .25) * 2.2) * .7;
        mI.data[p] = 52 + f * 30; mI.data[p + 1] = 70 + f * 38; mI.data[p + 2] = 30 + f * 12; mI.data[p + 3] = a * 255;
      }
    }
    gC.getContext('2d').putImageData(gI, 0, 0); mC.getContext('2d').putImageData(mI, 0, 0);
    c.globalCompositeOperation = 'multiply'; c.drawImage(gC, 0, 0, vw, vh);
    c.globalCompositeOperation = 'source-over'; c.drawImage(mC, 0, 0, vw, vh);
    // luz do entardecer: tom frio e vinheta
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = 'rgb(172,172,170)'; c.fillRect(0, 0, vw, vh);
    c.globalCompositeOperation = 'source-over';
    const vg = c.createRadialGradient(cx, cy + G.doorH * .2, doorW * .55, cx, cy, Math.max(vw, vh) * .9);
    vg.addColorStop(0, 'rgba(6,10,9,0)'); vg.addColorStop(1, 'rgba(4,7,6,.86)');
    c.fillStyle = vg; c.fillRect(0, 0, vw, vh);
    // abre o vão onde ficam as folhas
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = '#000'; archPath(c, inLeft, inTop, inW, inH + 2); c.fill();
    c.globalCompositeOperation = 'source-over';
  }

  /* ---------- hera, flores e grama (primeiro plano) ---------- */
  const IVY = ['#1d3820', '#24452a', '#2c5331', '#1a301e', '#33603a', '#2a4a2a'];
  function ivyLeaf(c, x, y, size, ang, tone) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(size / 10, size / 10);
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-3, -1, -9, 0, -10, -4); c.bezierCurveTo(-8, -6, -6, -6, -5, -7);
    c.bezierCurveTo(-7, -10, -4, -13, -2, -12); c.bezierCurveTo(-1, -15, 0, -17, 0, -18);
    c.bezierCurveTo(0, -17, 1, -15, 2, -12); c.bezierCurveTo(4, -13, 7, -10, 5, -7);
    c.bezierCurveTo(6, -6, 8, -6, 10, -4); c.bezierCurveTo(9, 0, 3, -1, 0, 0);
    c.fillStyle = tone; c.fill();
    c.save(); c.clip(); c.shadowColor = 'transparent';
    c.fillStyle = 'rgba(230,255,200,.09)'; c.fillRect(-12, -20, 12, 22); c.restore();
    c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(200,225,160,.32)'; c.lineWidth = .45;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -15); c.moveTo(0, -3); c.lineTo(-7, -5.5); c.moveTo(0, -3); c.lineTo(7, -5.5);
    c.moveTo(0, -6.5); c.lineTo(-3.6, -10); c.moveTo(0, -6.5); c.lineTo(3.6, -10); c.stroke();
    c.restore();
  }
  function blossom(c, x, y, rad, kind) {
    c.save(); c.translate(x, y); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 3;
    const col = kind ? ['#C27F66', '#d9967c'] : ['#f3ede2', '#fffaf0'];
    for (let i = 0; i < 5; i++) {
      c.rotate(Math.PI * 2 / 5);
      c.fillStyle = col[i % 2]; c.beginPath(); c.ellipse(0, -rad * .55, rad * .42, rad * .6, 0, 0, 7); c.fill();
    }
    c.shadowColor = 'transparent'; c.fillStyle = kind ? '#f2d49a' : '#e8c35a'; c.beginPath(); c.arc(0, 0, rad * .22, 0, 7); c.fill();
    c.restore();
  }
  function vine(c, r, wps, opts = {}) {
    const s = G.s, step = 4 * s;
    let [px, py] = wps[0], a = Math.atan2(wps[1][1] - py, wps[1][0] - px), wi = 1;
    const pts = [[px, py, a]];
    for (let i = 0; i < 600 && wi < wps.length; i++) {
      const [tx, ty] = wps[wi];
      let da = Math.atan2(ty - py, tx - px) - a;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      a += da * .22 + (r() - .5) * .55;
      px += Math.cos(a) * step; py += Math.sin(a) * step;
      pts.push([px, py, a]);
      if (Math.hypot(tx - px, ty - py) < step * 2.5) wi++;
    }
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#2a2a1b'; c.lineWidth = (opts.thick || 1.7) * s;
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 3 * s; c.shadowOffsetY = 1.5 * s;
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => c.lineTo(p[0], p[1])); c.stroke();
    c.shadowBlur = 5 * s; c.shadowOffsetY = 3 * s; c.shadowColor = 'rgba(0,0,0,.55)';
    pts.forEach((p, i) => {
      if (i % 2 || i < 2) return;
      const side = (i / 2) % 2 ? 1 : -1, sz = (7 + r() * 9) * s * (opts.scale || 1);
      const la = p[2] + side * (1 + r() * .5);
      const lx = p[0] + Math.cos(la) * sz * .25, ly = p[1] + Math.sin(la) * sz * .25;
      ivyLeaf(c, lx, ly, sz, la + Math.PI / 2 + (r() - .5) * .6, IVY[r() * IVY.length | 0]);
      if (r() < (opts.flowers || .07)) blossom(c, p[0] + (r() - .5) * 8 * s, p[1] + (r() - .5) * 8 * s, (3.5 + r() * 3) * s, r() < .45);
    });
    c.restore();
    return pts;
  }
  function sunflower(c, r, x, y, rad, groundY) {
    const s = G.s;
    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#27412a'; c.lineWidth = 3.4 * s;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8 * s, (y + groundY) / 2, x - 3 * s, groundY + 20 * s); c.stroke();
    for (const [ly, dir] of [[.45, 1], [.7, -1]]) {
      const yy = y + (groundY - y) * ly;
      c.fillStyle = '#2b4b2c'; c.beginPath(); c.ellipse(x + dir * 14 * s, yy, 16 * s, 7 * s, dir * .5, 0, 7); c.fill();
    }
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 6 * s; c.shadowOffsetY = 3 * s;
    for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 20; i++) {
      const a = (i + layer * .5) / 20 * Math.PI * 2;
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillStyle = layer ? '#e9b52f' : '#c98a1c';
      c.beginPath(); c.ellipse(rad * .9, 0, rad * .5, rad * .16, 0, 0, 7); c.fill(); c.restore();
    }
    c.shadowColor = 'transparent';
    const cg = c.createRadialGradient(x - rad * .15, y - rad * .15, 1, x, y, rad * .5);
    cg.addColorStop(0, '#6b4220'); cg.addColorStop(1, '#2a170b');
    c.fillStyle = cg; c.beginPath(); c.arc(x, y, rad * .5, 0, 7); c.fill();
    c.fillStyle = 'rgba(15,8,3,.7)';
    for (let i = 0; i < 40; i++) { const a = i * 2.4, d = Math.sqrt(i / 40) * rad * .45; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, .9 * s, 0, 7); c.fill(); }
    c.restore();
  }
  function lavender(c, r, x, base) {
    const s = G.s;
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 18; i++) {
      const a = -Math.PI / 2 + (r() - .5) * 1, len = (38 + r() * 46) * s;
      const ex = x + Math.cos(a) * len, ey = base + Math.sin(a) * len;
      c.strokeStyle = '#46593a'; c.lineWidth = 1.1 * s;
      c.beginPath(); c.moveTo(x + (r() - .5) * 8 * s, base); c.lineTo(ex, ey); c.stroke();
      for (let j = 0; j < 8; j++) {
        const t = .62 + j * .05;
        c.fillStyle = `hsl(${262 + r() * 14},${32 + r() * 15}%,${48 + r() * 16}%)`;
        c.beginPath(); c.ellipse(x + (ex - x) * t + (r() - .5) * 2 * s, base + (ey - base) * t, 1.7 * s, 2.4 * s, a + Math.PI / 2, 0, 7); c.fill();
      }
    }
    c.restore();
  }
  function drawFg() {
    const { vw, vh, s, cx, cy, R, ring, top, bottom } = G;
    fg.width = Math.ceil(vw * K); fg.height = Math.ceil(vh * K);
    const c = fg.getContext('2d'); c.scale(K, K);
    const r = rng(5);
    const Ro = R + ring;
    const P = (deg, rad = Ro + 2 * s) => [cx + Math.cos(deg * Math.PI / 180) * rad, cy + Math.sin(deg * Math.PI / 180) * rad];
    // trepadeira principal contornando o arco
    vine(c, r, [[cx - Ro - ring * 2.2, -20], [cx - Ro - ring * .9, top - ring * 1.2], P(205), P(240), P(270), P(305), P(335), P(355), [cx + Ro + 5 * s, cy + G.doorH * .3], [cx + Ro + 12 * s, cy + G.doorH * .55]], { thick: 2.2, flowers: .1 });
    vine(c, r, [[cx - Ro - 14 * s, bottom + 6 * s], [cx - Ro - 6 * s, cy + G.doorH * .35], [cx - Ro - 4 * s, cy], P(200)], { flowers: .08 });
    vine(c, r, [[vw * .93, -20], [vw * .88, vh * .18], [vw * .9, vh * .42]], { scale: 1.1, flowers: .05 });
    vine(c, r, [[vw * .06, -20], [vw * .1, vh * .2], [vw * .07, vh * .48]], { scale: 1.1, flowers: .05 });
    vine(c, r, [[vw * .2, -20], [vw * .24, vh * .1]], { flowers: .05 });
    // ramos pendentes sobre o vão
    for (const [deg, len] of [[228, 70], [252, 110], [281, 55], [312, 95]]) {
      const [sx, sy] = P(deg, R + ring * .45);
      vine(c, r, [[sx, sy], [sx + (r() - .5) * 20 * s, sy + len * .5 * s], [sx + (r() - .5) * 26 * s, sy + len * s]], { scale: .85, flowers: .14 });
    }
    // flores ao pé do muro
    const sfx = Math.min(vw - 30 * s, cx + Ro + ring * 2.4), sfx2 = Math.max(30 * s, cx - Ro - ring * 2.6);
    sunflower(c, r, sfx, bottom - G.doorH * .22, 20 * s, bottom);
    sunflower(c, r, sfx2, bottom - G.doorH * .3, 23 * s, bottom);
    lavender(c, r, cx - Ro - ring * .9, bottom + 14 * s);
    lavender(c, r, cx + Ro + ring * .9, bottom + 14 * s);
    lavender(c, r, sfx2 + 34 * s, bottom + 22 * s);
    // grama
    c.lineCap = 'round';
    for (let x = -10; x < vw + 10; x += 2.4 * s) {
      const dist = Math.abs(x - cx) / (vw / 2);
      const hgt = (6 + r() * 16 + dist * 34 + (dist > .25 ? r() * 20 : 0)) * s;
      const base = vh + 4, lean = ((r() - .5) * 10 + (x < cx ? -1 : 1) * dist * 5) * s;
      c.strokeStyle = IVY[r() * IVY.length | 0]; c.lineWidth = (1 + r() * 1.3) * s;
      c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + lean * .3, base - hgt * .6, x + lean, base - hgt); c.stroke();
    }
    // tom do entardecer só sobre o que foi desenhado, e luz quente perto da porta
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(14,24,28,.28)'; c.fillRect(0, 0, vw, vh);
    const wg = c.createRadialGradient(cx, cy + G.doorH * .25, 10, cx, cy + G.doorH * .25, Ro * 1.6);
    wg.addColorStop(0, 'rgba(255,196,120,.22)'); wg.addColorStop(1, 'rgba(255,196,120,0)');
    c.fillStyle = wg; c.fillRect(0, 0, vw, vh);
    c.globalCompositeOperation = 'source-over';
  }

  /* ---------- montagem ---------- */
  function build() {
    layout();
    const { inW, inH, inTop, inLeft, r, ox, oy, cx, top, doorH, vw, vh } = G;
    Object.assign(door.style, { left: inLeft + 'px', top: inTop + 'px', width: inW + 'px', height: inH + 'px' });
    scene.style.transformOrigin = `${ox}px ${oy}px`;
    const lw = inW / 2;
    light.style.borderRadius = `${r}px ${r}px 0 0 / ${r}px ${r}px 0 0`;
    leafL.style.borderRadius = `${lw}px 0 0 0 / ${r}px 0 0 0`;
    leafR.style.borderRadius = `0 ${lw}px 0 0 / 0 ${r}px 0 0`;
    leafL.style.backgroundImage = `url(${woodLeaf(lw, inH, 101, false)})`;
    leafR.style.backgroundImage = `url(${woodLeaf(lw, inH, 202, true)})`;
    $$('.pt-edge').forEach(e => { e.style.top = r * .55 + 'px'; });
    drawWall(); drawFg();
    const big = Math.max(vw, vh) * 2.6;
    Object.assign(rays.style, { width: big + 'px', height: big + 'px', left: cx + 'px', top: top + doorH * .5 + 'px' });
    Object.assign(spill.style, { left: cx + 'px', top: top + doorH * .55 + 'px', width: G.doorW * 3.4 + 'px', height: G.doorW * 3.4 + 'px' });
    fx.width = Math.ceil(vw * K); fx.height = Math.ceil(vh * K);
  }
  const $$ = s => el.querySelectorAll(s);

  /* ---------- vagalumes e poeira dourada ---------- */
  const sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
  (() => {
    const c = sprite.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.18, 'rgba(255,230,150,.85)'); g.addColorStop(.45, 'rgba(255,200,100,.25)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  })();
  const rr = rng(99);
  let parts = [];
  function seedFlies() {
    parts = Array.from({ length: innerWidth < 700 ? 22 : 38 }, () => ({
      kind: 0, x: rr() * G.vw, y: G.vh * (.1 + rr() * .85), vx: 0, vy: 0, ph: rr() * 6.3, sp: .6 + rr() * 1.2, sz: (3 + rr() * 4) * G.s, life: Infinity
    }));
  }
  function burst() {
    const { inLeft, inTop, inW, inH, s } = G;
    for (let i = 0; i < (innerWidth < 700 ? 90 : 150); i++) {
      const x = inLeft + inW * (.3 + rr() * .4), y = inTop + inH * (.15 + rr() * .8);
      const a = rr() * Math.PI * 2, v = (20 + rr() * 140) * s;
      parts.push({ kind: 1, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20 * s, ph: rr() * 6.3, sp: 3 + rr() * 6, sz: (1.5 + rr() * 3.5) * s, life: 2.5 + rr() * 2.5, age: -rr() * 1.2 });
    }
    for (let i = 0; i < 18; i++) {
      const x = G.cx + (rr() - .5) * inW * .5, y = inTop + inH * (.3 + rr() * .5);
      const a = rr() * Math.PI * 2, v = (40 + rr() * 90) * s;
      parts.push({ kind: 2, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: rr() * 6, vr: (rr() - .5) * 4, sz: (4 + rr() * 4) * s, life: 4, age: -.4 - rr() * 1, col: rr() < .5 ? '#C27F66' : '#e7b7a2' });
    }
  }
  const fxc = fx.getContext('2d');
  function drawFx(dt, now, zoomF) {
    const { vw, vh, ox, oy } = G;
    fxc.setTransform(K, 0, 0, K, 0, 0);
    fxc.clearRect(0, 0, vw, vh);
    const tt = now / 1000;
    parts = parts.filter(p => p.life === Infinity || p.age < p.life);
    for (const p of parts) {
      if (p.kind === 0) {
        p.vx += Math.cos(tt * .5 * p.sp + p.ph) * 6 * dt; p.vy += Math.sin(tt * .7 * p.sp + p.ph * 1.3) * 6 * dt;
        p.vx *= .985; p.vy *= .985; p.x += p.vx * dt * 6; p.y += p.vy * dt * 6;
        if (p.x < -20) p.x = vw + 20; if (p.x > vw + 20) p.x = -20; if (p.y < -20) p.y = vh + 20; if (p.y > vh + 20) p.y = -20;
      } else {
        p.age += dt; if (p.age < 0) continue;
        p.vx *= .985; p.vy = p.vy * .985 + (p.kind === 2 ? 18 : -6) * dt * G.s; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.kind === 2) p.rot += p.vr * dt;
      }
      if (zoomF !== 1) { p.x = ox + (p.x - ox) * zoomF; p.y = oy + (p.y - oy) * zoomF; p.sz *= Math.sqrt(zoomF); }
      let a;
      if (p.kind === 0) a = Math.pow(.5 + .5 * Math.sin(tt * p.sp * 2.2 + p.ph), 3);
      else { const k = p.age / p.life; a = Math.min(1, p.age * 3) * (1 - k) * (p.kind === 1 ? .6 + .4 * Math.sin(tt * p.sp + p.ph) : 1); }
      if (p.kind === 2) {
        fxc.globalCompositeOperation = 'source-over'; fxc.globalAlpha = a * .9;
        fxc.save(); fxc.translate(p.x, p.y); fxc.rotate(p.rot); fxc.fillStyle = p.col;
        fxc.beginPath(); fxc.ellipse(0, 0, p.sz, p.sz * .55, 0, 0, 7); fxc.fill(); fxc.restore();
      } else {
        fxc.globalCompositeOperation = 'lighter'; fxc.globalAlpha = a;
        const d = p.sz * 6; fxc.drawImage(sprite, p.x - d / 2, p.y - d / 2, d, d);
      }
    }
    fxc.globalAlpha = 1; fxc.globalCompositeOperation = 'source-over';
  }

  /* ---------- animação ---------- */
  const homeEls = ['#home', '#hdr', '.announce'].map(s => document.querySelector(s)).filter(Boolean);
  function setHome(scale, bright) {
    for (const h of homeEls) {
      h.style.transformOrigin = `${G.ox - h.offsetLeft}px ${G.oy - h.offsetTop}px`;
      h.style.transform = `scale(${scale})`;
      h.style.filter = `brightness(${bright})`;
    }
  }
  let state = 'idle', t0 = 0, last = performance.now(), prevScale = 1, S = 6, raf;
  function setAngle(a) {
    leafL.style.transform = `rotateY(${a}deg)`;
    leafR.style.transform = `rotateY(${-a}deg)`;
    const sh = clamp(a / 80);
    leafL.style.setProperty('--shade', sh * .6); leafR.style.setProperty('--shade', sh * .6);
  }
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    let zoomF = 1;
    if (state === 'opening') {
      const t = api.frozen ?? (now - t0) / 1000;
      let ang = 0;
      if (t > .25) ang = 5 * easeOut(clamp((t - .25) / .25));
      if (t > .8) ang = 5 + 73 * easeInOut(clamp((t - .8) / 2));
      setAngle(ang);
      const lt = easeOut(clamp((t - .15) / 1.4)) * (1 - clamp((t - 3.4) / 1));
      light.style.opacity = lt;
      seam.style.opacity = sill.style.opacity = key.style.opacity = 1 - clamp(ang / 14);
      rays.style.opacity = clamp((t - .95) / .9) * .9 * (1 - clamp((t - 2.9) / 1));
      spill.style.opacity = .35 + .65 * clamp((t - .25) / 1.2);
      const z = easeIn(clamp((t - 2.05) / 2.35));
      const sc = Math.pow(S, z);
      scene.style.transform = `scale(${sc})`;
      zoomF = sc / prevScale; prevScale = sc;
      const hz = easeOut(clamp((t - 2.3) / 2.2));
      setHome(lerp(1.14, 1, hz), 1 + .55 * lt);
      ui.style.opacity = cta.style.opacity = 1 - clamp(t / .45);
      el.style.opacity = 1 - clamp((t - 4.05) / .55);
      if (t > 4.62 && api.frozen == null) return finish();
    }
    drawFx(dt, now, zoomF);
    raf = requestAnimationFrame(tick);
  }
  function open() {
    if (state !== 'idle') return;
    state = 'opening'; t0 = performance.now();
    S = Math.max(G.vw / G.inW, G.vh / G.inH) * 2.4;
    el.classList.add('is-opening');
    burst();
  }
  api.open = open;
  function finish() {
    cancelAnimationFrame(raf);
    state = 'done';
    for (const h of homeEls) { h.style.transform = h.style.filter = h.style.transformOrigin = ''; }
    root.classList.remove('pt-lock', 'pt-run', 'pt-pre');
    el.remove();
    try { sessionStorage.setItem('mc:portal', '1'); } catch {}
    removeEventListener('resize', onResize);
    removeEventListener('wheel', onWheel);
    removeEventListener('keydown', onKey);
    api.active = false;
    waiters.splice(0).forEach(cb => { try { cb(); } catch (e) { console.error(e); } });
  }
  function skip() {
    if (state === 'done') return;
    state = 'skipping';
    el.style.transition = 'opacity .6s'; el.style.opacity = 0;
    setTimeout(finish, 620);
  }
  const onWheel = e => { if (e.deltaY > 0) open(); };
  const onKey = e => {
    if (e.key === 'Escape') skip();
    else if (['Enter', ' ', 'ArrowDown', 'PageDown'].includes(e.key) && !e.target.closest?.('.pt-skip')) { e.preventDefault(); open(); }
  };
  let rt;
  const onResize = () => { if (state !== 'idle') return; clearTimeout(rt); rt = setTimeout(() => { build(); seedFlies(); }, 200); };
  $('.pt-open').addEventListener('click', open);
  $('.pt-skip').addEventListener('click', skip);
  door.addEventListener('click', open);
  let ty0 = null;
  el.addEventListener('touchstart', e => { ty0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchmove', e => { if (ty0 !== null && ty0 - e.touches[0].clientY > 30) open(); }, { passive: true });
  addEventListener('wheel', onWheel, { passive: true });
  addEventListener('keydown', onKey);
  addEventListener('resize', onResize);

  function start(tries = 0) {
    if ((!innerWidth || !innerHeight) && tries < 120) return requestAnimationFrame(() => start(tries + 1));
    try {
    build(); seedFlies();
    root.classList.add('pt-run');
    setHome(1.14, 1);
    requestAnimationFrame(() => { el.classList.add('is-ready'); root.classList.remove('pt-pre'); $('.pt-open').focus({ preventScroll: true }); });
    raf = requestAnimationFrame(tick);
    } catch (e) {
      console.error(e);
      finish();
    }
  }
  start();
})();
