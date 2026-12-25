/* Invierno: la escena de la portada, viva (árbol, sol, agua y curvas de nivel), y el mapa de relieve de los últimos meses. */
(function () {
  const P = window.P, TAU = Math.PI * 2, $$ = P.$$;
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), ease = u => 1 - (1 - u) ** 3, mix = (a, b, u) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * u), css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a === undefined ? 1 : a})`;

  /* la luz de cada hora; el atardecer es el dibujo de la portada */
  const PAL = {
    night: ['#0f2a33', '#1b424d', '#3d5f60', '#3a686e', '#1d4650', '#0f2d36', '#16343c', '#b4c6c0', '#7d9c9b', '#f3a94e', '#eef3e6', '#a9cfc9', '#cfe4dd'],
    dawn: ['#b9cfd2', '#e8dfd0', '#f4b78c', '#eec9ae', '#8fb0b4', '#3b6c78', '#8f8678', '#38211a', '#7a675a', '#e07f26', '#fff3dc', '#ffcf9a', '#17383f'],
    day: ['#b5d0cb', '#dfe4cf', '#f3cd94', '#ecd6ac', '#8ab0b1', '#35707a', '#938a70', '#38211a', '#7a675a', '#e07f26', '#fffbe6', '#ffeab4', '#17383f'],
    dusk: ['#b4c9c4', '#e2dabd', '#f2a258', '#f0c79d', '#7ba0a4', '#2f626d', '#8c7f68', '#38211a', '#7a675a', '#e57f20', '#fff0c8', '#ffc070', '#17383f']
  }, HRS = [[5.6, 'night'], [7, 'dawn'], [9.5, 'dawn'], [11.5, 'day'], [14, 'day'], [16.2, 'dusk'], [18.8, 'dusk'], [20.2, 'night']];
  for (const k in PAL) PAL[k] = PAL[k].map(rgb);
  const palAt = h => { let i = HRS.findIndex(x => h < x[0]); if (i < 1) return { c: PAL.night, n: 1 }; const [a, p] = HRS[i - 1], [b, q] = HRS[i], u = (h - a) / (b - a); return { c: PAL[p].map((x, k) => mix(x, PAL[q][k], u)), n: (p === 'night' ? 1 - u : 0) + (q === 'night' ? u : 0) }; };
  P.waterNow = h => css(palAt(h).c[5]);
  P.lightNow = h => { if (h === undefined) h = new Date().getHours() + new Date().getMinutes() / 60; return h < 6.3 || h >= 19.5 ? 'night' : h < 10.5 ? 'dawn' : h < 15.1 ? 'day' : 'dusk'; };

  /* curvas de nivel de una rejilla: emite los tramos de cada celda */
  const contour = (F, nx, ny, st, lv, put) => {
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const q = j * nx + i, a = F[q], b = F[q + 1], d = F[q + nx + 1], e = F[q + nx], m = (a > lv) | ((b > lv) << 1) | ((d > lv) << 2) | ((e > lv) << 3); if (!m || m === 15) continue;
      const x = i * st, y = j * st, f = (u, v) => ((lv - u) / (v - u)) * st, T = [x + f(a, b), y], R = [x + st, y + f(b, d)], D = [x + f(e, d), y + st], I = [x, y + f(a, e)];
      put({ 1: [I, T], 2: [T, R], 3: [I, R], 4: [R, D], 5: [I, T, R, D], 6: [T, D], 7: [I, D], 8: [I, D], 9: [T, D], 10: [T, R, I, D], 11: [R, D], 12: [I, R], 13: [T, R], 14: [I, T] }[m], q);
    }
  };
  const strokeAll = (c, S) => { c.beginPath(); S.forEach(s => { for (let z = 0; z < s.length; z += 2) { c.moveTo(s[z][0], s[z][1]); c.lineTo(s[z + 1][0], s[z + 1][1]); } }); c.stroke(); };
  const fit = (cv, W, H) => { const k = Math.min(2, devicePixelRatio || 1), w = Math.round(W * k), h = Math.round(H * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); return c; };

  /* ---------- la escena ---------- */
  /* el mismo árbol de la portada: tres ramas madre que se parten en dos. Cada tramo sabe qué puntas alimenta */
  const grow = D => { const G = []; let tip = 0; const go = (p, a, l, d) => { const i = G.length, s = { p, a, l, d, j: D - d }; G.push(s); s.t0 = tip; if (d) { go(i, -.3, l * .77, d - 1); go(i, .3, l * .77, d - 1); } else tip++; s.t1 = tip; }; [-2, -1.57, -1.14].forEach(a => go(-1, a, 1, D)); return { G, n: tip, D }; };
  const pose = (T, X, Y, A, off) => { T.G.forEach((s, i) => { const o = off ? off(s, i) : 0, a = s.p < 0 ? s.a + o : A[s.p] + s.a + o, x = s.p < 0 ? 0 : X[s.p], y = s.p < 0 ? 0 : Y[s.p]; A[i] = a; X[i] = x + Math.cos(a) * s.l; Y[i] = y + Math.sin(a) * s.l; }); };

  /* sitio de cada punto: sobre las curvas que rodean la copa. Hay dos posturas: el árbol en el centro (0) y el árbol a un lado con una rama abierta (1) */
  const layout = (S, W, H) => {
    const o = S.o, nar = W < 761, day = o.mode === 'day', band = o.mode === 'band', items = band ? [] : o.items, n = items.length, l = nar ? 0 : P.navW() + 24, r = nar ? 0 : 8, w = W - l - r, tp = band ? 0 : nar ? 84 : 88, hy = H * (band ? .74 : .7), by = H * (band ? .79 : .735), mx = l + w / 2;
    const L = { W, H, nar, band, l, w, hy, by, tp, cx: mx, G: [] }; L.T = grow(nar || band ? 5 : 6); const m = L.T.G.length; L.X = new Float32Array(m); L.Y = new Float32Array(m); L.A = new Float32Array(m); pose(L.T, L.X, L.Y, L.A); let x0 = 9, x1 = -9, y0 = 9; for (let i = 0; i < m; i++) { x0 = Math.min(x0, L.X[i]); x1 = Math.max(x1, L.X[i]); y0 = Math.min(y0, L.Y[i]); } L.bw = x1 - x0; L.bh = -y0; L.mid = L.T.G.findIndex(s => s.p < 0 && s.a === -1.57); L.EX = new Float32Array(m); L.EY = new Float32Array(m); L.SX = new Float32Array(m); L.SY = new Float32Array(m); L.V = new Float32Array(m);
    if (band) { const cx = nar ? W * .8 : l + 150, cw = nar ? W * .38 : Math.min(236, H * 1.05), g = { cx, cw, th: H * .6, sx: cx, sw: cw * 1.5 }; L.G = [g, g]; }
    else { const cw = Math.min(w * .3, H * .5), cx = nar ? mx : l + w * .2; L.G = [{ cx: mx, cw: nar ? W * .6 : Math.min(w * .45, H * .86), th: (by - tp) * (nar ? .5 : .61), sx: mx, sw: w * .66 }, nar ? { cx: mx, cw: W * .5, th: (by - 20) * .72, sx: mx, sw: w * .8 } : { cx, cw, th: (by - tp) * .56, sx: cx, sw: cw * 1.25 }]; }
    /* con el árbol en el centro */
    const cy = tp + (hy - tp) * (nar ? .6 : .64), R1 = cy - tp - (nar ? 18 : 26), rx = nar ? [.28, .4] : [.34, .445], B = items.map((k, i) => { const z = -Math.PI * 1.04 + ((i + .5) / n) * Math.PI * 1.08, q = n > 9 ? i % 2 : 0, p = [mx + Math.cos(z) * w * rx[q], cy + Math.sin(z) * R1 * (q ? 1 : .7)], lab = !nar || !day, two = day && k.n.length > 17; return { k, p, t: [...p], w: !lab ? 34 : !day ? Math.max(nar ? 60 : 84, k.n.length * (nar ? 6 : 6.8) + 8) : Math.min(110, Math.max(48, k.n.length * 6.3 + 8)), h: !lab ? 34 : !day ? (nar ? 62 : 94) : two ? 66 : 56, dy: !lab ? 0 : !day ? (nar ? 9 : 19) : two ? 17 : 12 }; });
    for (let it = 0; it < 300; it++) {
      B.forEach(b => { b.p[0] += (b.t[0] - b.p[0]) * .012; b.p[1] += (b.t[1] - b.p[1]) * .012; });
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], p = a.p, r = b.p, ox = (a.w + b.w) / 2 + 5 - Math.abs(p[0] - r[0]), oy = (a.h + b.h) / 2 + 3 - Math.abs(p[1] + a.dy - r[1] - b.dy); if (ox <= 0 || oy <= 0) continue; if (ox < oy * 1.5) { const s = (p[0] < r[0] ? -1 : 1) * ox * .27; p[0] += s; r[0] -= s; } else { const s = (p[1] < r[1] ? -1 : 1) * oy * .27; p[1] += s; r[1] -= s; } }
      B.forEach(b => { b.p[0] = P.clamp(b.p[0], l + b.w / 2 + 6, W - r - b.w / 2 - 6); b.p[1] = P.clamp(b.p[1], tp + 18, hy - b.h + 14); });
    }
    /* con una rama abierta: la elegida hace de nudo y las demás rodean el árbol pequeño */
    const g = L.G[1], J = L.J = [g.cx + g.cw * .5 + 64, by - g.th * .62], rest = items.filter(k => k.id !== o.open), side = {}, two = rest.length > 13; rest.forEach((k, i) => { const z = -Math.PI * 1.02 + ((i + .5) / rest.length) * Math.PI * .92, d = two && i % 2 ? 44 : 0; side[k.id] = [g.cx + Math.cos(z) * (Math.min(g.cw * .55 + 30 + (two ? 44 : 0), g.cx - l - 26) - (two ? 44 - d : 0)), Math.max(tp + 16, by - g.th * .5 + Math.sin(z) * (g.th * .62 + 26 + d))]; });
    L.bl = J[0] + 74; L.pt = {}; const seg = (i, c) => Math.round((i / c) * L.T.n);
    (band ? o.items : items).forEach((k, i, a) => { L.pt[k.id] = { p0: band ? [0, 0] : B[i].p, p1: band ? [0, 0] : k.id === o.open ? J : side[k.id], a: seg(i, a.length), b: seg(i + 1, a.length) }; });
    /* raíces: lo que cuelga del árbol en Hoy */
    L.rt = {}; (o.roots || []).forEach((k, i, a) => { const d = i - (a.length - 1) / 2; L.rt[k.id] = { p0: [mx + d * Math.min(190, w * .31), hy + (H - hy) * (nar ? .3 : .36)], p1: k.id === o.open ? J : [g.cx + d * 96, hy + (H - hy) * .4] }; });
    L.stars = []; const rn = P.rng(8); for (let i = 0; i < 46; i++) L.stars.push([rn() * W, rn() * H * .5, .5 + rn() * .9, rn() * 9]); return L;
  };
  /* coloca todo entre las dos posturas */
  const place = (el, S) => {
    const L = S.L, e = S.foc < .5 ? 4 * S.foc ** 3 : 1 - (-2 * S.foc + 2) ** 3 / 2, [a, b] = L.G, m = k => a[k] + (b[k] - a[k]) * e; L.cx = m('cx'); L.cw = m('cw'); L.th = m('th'); L.cwF = L.cw; L.thF = L.th; { const z = .74 + .26 * S.m; L.cw *= z; L.th *= z; } L.scx = m('sx'); L.ssw = m('sw'); L.cy = L.band ? L.H * .5 : L.by - L.th * .56; L.sx = L.cw / L.bw; L.sy = L.th / L.bh; L.lw = Math.min(L.sx, L.sy) / 40; L.e = e;
    [L.pt, L.rt].forEach(o => { for (const id in o) { const z = o[id]; z.p = [z.p0[0] + (z.p1[0] - z.p0[0]) * e, z.p0[1] + (z.p1[1] - z.p0[1]) * e]; z.z = Math.atan2((z.p[1] - L.by + L.thF * .56) / L.thF, (z.p[0] - L.cx) / L.cwF); } });
    $$('[data-n],[data-r]', el).forEach(x => { const z = L.pt[x.dataset.n] || L.rt[x.dataset.r]; if (z) x.style.translate = `${z.p[0].toFixed(1)}px ${z.p[1].toFixed(1)}px`; });
  };
  const sunAt = (L, u) => [L.scx + (u - .5) * L.ssw, L.hy - L.H * (.06 + .17 * Math.sin(Math.PI * P.clamp(u, 0, 1)))], uOf = h => P.clamp((h - 6) / 17, 0, 1);
  /* rama o raíz: una curva que se afina, con sus ramitas */
  const limb = (c, p, w0, w1, col, col1, q, t, twig) => {
    const N = 20, at = u => { const v = 1 - u; return [0, 1].map(i => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]); }; c.lineCap = 'round'; let a = p[0];
    for (let i = 0; i < N * q; i++) { const u = Math.min(q, (i + 1) / N), b = at(u); c.strokeStyle = css(mix(col, col1, u)); c.lineWidth = w0 + (w1 - w0) * u; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); a = b; }
    if (twig) for (let k = 0; k < 4; k++) { const u = .2 + k * .2, s = P.clamp((q - u) * 4, 0, 1); if (!s) continue; const b = at(u), d = at(u + .02), z = Math.atan2(d[1] - b[1], d[0] - b[0]) + (k % 2 ? 1 : -1) * (.75 + .05 * Math.sin(t * 2 + k)), l = (15 + (k * 7) % 9) * s, x = b[0] + Math.cos(z) * l, y = b[1] + Math.sin(z) * l; c.strokeStyle = css(mix(col, col1, u + .15)); c.lineWidth = Math.max(1, (w0 + (w1 - w0) * u) * .42); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(x, y); [-.5, .5].forEach(o => { c.moveTo(x, y); c.lineTo(x + Math.cos(z + o) * l * .55, y + Math.sin(z + o) * l * .55); }); c.stroke(); }
  };

  /* el viento: rachas que cruzan de izquierda a derecha. Es lo único que mueve el árbol */
  const gust = (u, t) => P.clamp(.46 + .34 * Math.sin(t * .42 - u * 1.9) + .2 * Math.sin(t * .97 - u * 3.1 + 1), .06, 1);
  const breeze = (c, L, t, col, nt) => {
    const { W, H, hy } = L, n = L.nar ? 9 : 17; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const r = k => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return x - Math.floor(x); }, len = W * (.13 + .12 * r(1)), T = 7 + 6 * r(2), q = (t / T + r(3)) % 1, hx = -len * .3 + q * (W + len * 1.6), y0 = hy * (.06 + .88 * ((i + r(4) * .7) / n)), Y = x => y0 + 11 * Math.sin(x * .0075 + i * 1.7 + t * .16) + 5 * Math.sin(x * .017 + i), g = gust(hx / W, t), a = (.24 + .66 * g) * (nt > .5 ? .62 : 1);
      for (let k = 0; k < 9; k++) { const xa = hx - len * (1 - k / 9), xb = hx - len * (1 - (k + 1) / 9) + .5, xm = (xa + xb) / 2; c.strokeStyle = css(col, a * Math.sin(Math.PI * (k + .6) / 9.6)); c.lineWidth = .9 + 1.5 * Math.sin(Math.PI * (k + .5) / 9); c.beginPath(); c.moveTo(xa, Y(xa)); c.quadraticCurveTo(xm, 2 * Y(xm) - (Y(xa) + Y(xb)) / 2, xb, Y(xb)); c.stroke(); }
      if (i % 2) { const x = hx + 10, w = Math.sin(t * 3 + i) * .9; c.fillStyle = css([229, 127, 32], .75 * Math.min(1, q * 5, (1 - q) * 5)); c.beginPath(); c.ellipse(x, Y(x) + 3 * Math.sin(t * 2.2 + i), 3.4, 1.5, w, 0, TAU); c.fill(); }
    }
  };
  const paint = (el, S, now) => {
    const L = S.L, { W, H, cx, cy, hy, by, T, X, Y, A } = L, c = fit(S.cv, W, H), { c: C, n: nt } = palAt(S.h), t = now / 1000, g = S.g, LN = C[12], LIT = C[9], O = S.o;
    /* cielo, estrellas y sol */
    let q = c.createLinearGradient(0, 0, 0, hy); q.addColorStop(0, css(C[0])); q.addColorStop(.6, css(C[1])); q.addColorStop(1, css(C[2])); c.fillStyle = q; c.fillRect(0, 0, W, hy + 2);
    if (nt > .05) L.stars.forEach(([x, y, r, z]) => { c.fillStyle = css([238, 243, 230], nt * (.45 + .3 * Math.sin(t * 1.3 + z))); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
    const sp = sunAt(L, S.u), sx = sp[0], sy = sp[1], R = Math.max(W * .26, H * .55); S.sun = [sx, sy]; q = c.createRadialGradient(sx, sy, 0, sx, sy, R); q.addColorStop(0, css(C[11], .85 - nt * .35)); q.addColorStop(.35, css(C[11], .24)); q.addColorStop(1, css(C[11], 0)); c.fillStyle = q; c.fillRect(0, 0, W, hy + 2);
    const sr = L.nar ? 14 : 19; c.fillStyle = css(C[10]); c.beginPath(); c.arc(sx, sy, sr * (1 + .03 * Math.sin(t * 1.1)), 0, TAU); c.fill();
    /* lomas, con su relieve */
    [[.075, 2.1, .4, .45], [.05, 3.4, 2.2, 1]].forEach(([a, f, ph, al], z) => { const Yh = x => hy - H * a * (.55 + .45 * Math.sin((x / W) * TAU * f * .5 + ph)) - H * .012; c.beginPath(); c.moveTo(0, hy + 2); for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, Yh(x)); c.lineTo(W, hy + 2); c.fillStyle = css(mix(C[6], C[2], z ? 0 : .45), al); c.fill(); if (z) for (let j = 1; j < 4; j++) { c.beginPath(); for (let x = 0; x <= W + 10; x += 10) { const y = Yh(x); c[x ? 'lineTo' : 'moveTo'](x, y + (hy - y) * j * .24); } c.lineWidth = 1; c.strokeStyle = css(LN, .16); c.stroke(); } });
    breeze(c, L, t, C[10], nt);
    /* agua: destellos del sol y ondas */
    q = c.createLinearGradient(0, hy, 0, H); q.addColorStop(0, css(C[3])); q.addColorStop(.4, css(C[4])); q.addColorStop(1, css(C[5])); c.fillStyle = q; c.fillRect(0, hy, W, H - hy);
    for (let j = 0; j < 13; j++) { const u = j / 13, y = hy + 3 + u * (H - hy), w = (8 + 34 * u) * (.7 + .4 * Math.sin(t * 1.4 + j * 2.1)), x = sx + Math.sin(t * .9 + j * 1.7) * (3 + 10 * u); c.strokeStyle = css(C[10], .55 * (1 - u) * (1 - nt * .4)); c.lineWidth = 1 + u * 1.4; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); }

    /* copa: la dobla la racha que pasa por ella; el ratón solo ilumina */
    const tl = S.tl || (S.tl = new Float32Array(T.n + 1)), hot = S.hot || O.open || O.on, fl = [];
    tl[0] = 0; { const v = new Float32Array(T.n); S.o.items.forEach(k => { const z = L.pt[k.id], n = z.b - z.a, f = (S.v[k.id] || 0) * n; for (let i = z.a; i < z.b; i++) v[i] = P.clamp(f - (i - z.a), 0, 1); const b = S.fl[k.id]; if (b !== undefined) fl.push([z.a, z.b, b]); }); for (let i = 0; i < T.n; i++) tl[i + 1] = tl[i] + v[i]; }
    const wx = (x, a) => cx + x * L.sx, wy = y => by + y * L.sy;
    pose(T, X, Y, A, s => { const j = s.j, up = -Math.sin(s.p < 0 ? s.a : A[s.p] + s.a), g = gust(.5 + (s.p < 0 ? 0 : X[s.p] * L.sx / W), t); return j ? j * g * (.0145 * up + .0078 * Math.sin(t * 2.1 + s.t0 * .07 + j * .8) + .003 * Math.sin(t * 4.3 + s.t0 * .19)) : .006 * g * up; });
    const TC = S.tc || (S.tc = document.createElement('canvas')), b = fit(TC, W, H); b.clearRect(0, 0, W, H); b.lineCap = 'round'; const N = 6, Q = {}, lm = .92 + S.m * (T.D + .12), thin = T.D + 1.04 - lm, tall = P.clamp((S.m - .05) * 9, 0, 1), gn = P.clamp(1 - S.m * 3.2, 0, 1) * .85;
    T.G.forEach((s, i) => {
      let show = Math.min(P.clamp(g * (T.D + 1.6) - s.j, 0, 1), P.clamp(lm - s.j, 0, 1)); if (s.p < 0) { if (i !== L.mid) show *= tall; } else if (!L.V[s.p]) show = 0; L.V[i] = show; const x0 = s.p < 0 ? cx : wx(X[s.p]), y0 = s.p < 0 ? by : wy(Y[s.p]); L.SX[i] = x0; L.SY[i] = y0; L.EX[i] = x0; L.EY[i] = y0; if (!show) return; const x1 = x0 + (wx(X[i]) - x0) * show, y1 = y0 + (wy(Y[i]) - y0) * show, n = s.t1 - s.t0; L.EX[i] = x1; L.EY[i] = y1; let l = (tl[s.t1] - tl[s.t0]) / n;
      let w = 0; fl.forEach(([a, z, u]) => { if (s.t0 < z && s.t1 > a) w = Math.max(w, Math.exp(-(((s.j / T.D - u * 1.25) * 4.2) ** 2))); }); if (hot) { const z = L.pt[hot]; if (z && s.t0 < z.b && s.t1 > z.a) w = Math.max(w, s.d > 3 ? .45 : .75); }
      const k = s.d + '|' + Math.round(l * N) + '|' + Math.round(w * 4); (Q[k] = Q[k] || []).push(x0, y0, x1, y1);
    });
    Object.keys(Q).sort((a, z) => z[0] - a[0] || a.split('|')[1] - z.split('|')[1]).forEach(k => { const [d, l, w] = k.split('|').map(Number), u = l / N, base = d > 1 ? C[7] : C[8], col = mix(mix(mix(base, LIT, d > 3 ? u * .55 : d > 1 ? u * .8 : u), [84, 122, 66], gn), [255, 186, 92], w / 4 * .85), p = Q[k]; b.strokeStyle = css(col); b.lineWidth = Math.max(L.nar ? .9 : 1, (.55 + Math.max(0, d - thin) * .62) * L.lw * (1 + (1 - S.m) * .9) * (d > 4 ? 1.12 : 1)) + (w ? .6 : 0); b.beginPath(); for (let i = 0; i < p.length; i += 4) { b.moveTo(p[i], p[i + 1]); b.lineTo(p[i + 2], p[i + 3]); } b.stroke(); });

    P.foliage(b, { L, items: O.items, lf: S.lf, fw: S.fw, fr: S.fr, m: S.m, t, night: nt, EX: L.EX, EY: L.EY, SX: L.SX, SY: L.SY, EA: A, vis: L.V, bloom: P.clamp((g - .78) * 5, 0, 1) });
    const end = i => { while (L.V[i] <= .05) { if (T.G[i].p < 0) return L.mid; i = T.G[i].p; } return i; };
    /* reflejo en el agua, a tiras que ondulan */
    const k = TC.width / W, x0 = Math.max(0, cx - L.cw * .62), ww = Math.min(W, L.cw * 1.24), dep = H - by; c.save(); for (let y = 0; y < dep; y += 2) { const u = y / dep, s = by - (y + 2) * (L.th / dep) * .62; if (s < 0) break; c.globalAlpha = .34 * (1 - u * .75); c.drawImage(TC, x0 * k, s * k, ww * k, Math.max(1, 2 * (L.th / dep) * .62 * k), x0 + Math.sin(t * 1.3 + y * .16) * (1 + u * 6), by + y, ww, 2.3); } c.restore();
    /* suelo de la orilla */
    c.fillStyle = css(mix(C[6], C[7], nt > .5 ? 0 : .35), .9); c.beginPath(); c.ellipse(cx, by + 1, L.cw * .2, H * .012, 0, 0, TAU); c.fill();

    /* curvas de nivel: respiran y las cruza cada onda */
    const NP = 96, bump = S.bp || (S.bp = new Float32Array(NP)); for (let i = 0; i < NP; i++) { const z = (i / NP) * TAU - Math.PI; bump[i] = 0; if (!L.band && L.e < .5) S.o.items.forEach(it => { const v = S.v[it.id] || 0; if (v < .02) return; let d = z - L.pt[it.id].z; d = Math.atan2(Math.sin(d), Math.cos(d)); bump[i] += v * Math.exp(-d * d / .02); }); bump[i] = Math.min(1.2, bump[i]) * Math.max(0, 1 - L.e * 2); }
    const push = (x, y) => { let X = x, Y = y; S.rip.forEach(r => { const a = (now - r.t) / 1000; if (a < 0) return; const dx = x - r.x, dy = y - r.y, d = Math.hypot(dx, dy) || 1, m = r.m * Math.exp(-(((d - a * 260) / 34) ** 2)) * Math.max(0, 1 - a / 2.4); X += (dx / d) * m; Y += (dy / d) * m; }); return [X, Y]; };
    c.lineWidth = 1.2; const st = H * .072, K = Math.ceil((Math.max(cx, W - cx) * 1.12 - L.cw * .5) / st / (L.nar ? .8 : 1.12)) + 1; for (let r = 0; r < K; r++) { const u = P.clamp(g * (K + 3) - r, 0, 1); if (!u) break; const pts = []; for (let i = 0; i < NP; i++) { const z = (i / NP) * TAU - Math.PI, wb = 1 + .06 * Math.sin(3 * z + 1 + t * .16) + .045 * Math.sin(5 * z + r * .3 - t * .12), e = 1 + bump[i] * .085; pts.push(push(cx + (L.cw * .5 + r * st * (L.nar ? .8 : 1.12)) * wb * e * Math.cos(z), cy + (L.th * .42 + r * st) * wb * e * Math.sin(z))); }
      c.beginPath(); for (let i = 0; i <= NP; i++) { const a = pts[i % NP], b = pts[(i + 1) % NP], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; i ? c.quadraticCurveTo(a[0], a[1], x, y) : c.moveTo(x, y); } c.strokeStyle = css(LN, (r % 4 === 3 ? .38 : .25) * u * (1 - nt * .25)); c.stroke(); }
    /* hilo de cada punto a su ramita, y su propia colina */
    if (g > .7 && !L.band && !(L.nar && L.e > .5)) S.o.items.forEach((it, n) => { if (it.id === O.open && L.e > .2) return; const z = L.pt[it.id], v = S.v[it.id] || 0, on = hot === it.id, al = (g - .7) / .3 * (1 - L.e * .45), tp = end(L.tips[Math.min(T.n - 1, (z.a + z.b) >> 1)]), x = L.EX[tp], y = L.EY[tp], [ax, ay] = z.p; c.strokeStyle = css(v > .5 || on ? LIT : C[8], (on ? .95 : v > .5 ? .7 : .5) * al); c.lineWidth = on ? 2 : 1.1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ax) / 2, (y + ay) / 2 - 8, ax, ay); c.stroke(); const e = Math.max(v, on ? .7 : 0); if (e > .04) { const gl = c.createRadialGradient(ax, ay, 0, ax, ay, 46); gl.addColorStop(0, css([255, 178, 84], .5 * e * al)); gl.addColorStop(1, css([255, 178, 84], 0)); c.fillStyle = gl; c.fillRect(ax - 46, ay - 46, 92, 92); c.lineWidth = 1; [22, 30, 39].forEach((r, i) => { const a = P.clamp(e * 3 - i, 0, 1) * (.6 - i * .14) * al; if (a <= 0) return; c.strokeStyle = css(LIT, a); c.beginPath(); for (let w = 0; w <= 28; w++) { const f = (w / 28) * TAU, d = r * (1 + .05 * Math.sin(f * 3 + n + t * .7) + .03 * Math.sin(f * 2 - t * .5)); c[w ? 'lineTo' : 'moveTo'](ax + Math.cos(f) * d, ay + Math.sin(f) * d); } c.stroke(); }); } });
    /* raíces: bajan por el agua hasta sus puntos */
    const RC = mix(C[7], C[9], .35); if (g > .6) (O.roots || []).forEach(k => { const z = L.rt[k.id]; if (!z || (k.id === O.open && L.e > .2) || (L.nar && L.e > .5)) return; const [x, y] = z.p, on = S.hr === k.id; limb(c, [[cx, by], [cx, by + (y - by) * .8], [x + (cx - x) * .5, y - 4], [x, y]], 4.6, 1.8, RC, on ? LIT : mix(RC, LIT, k.f), P.clamp((g - .6) / .4, 0, 1), t, 1); });
    if (L.band) { const gx = L.nar ? 8 : L.l + 16, dy = H - by; limb(c, [[cx, by], [cx - 4, by + dy * .7], [gx, by + dy * .25], [gx, H + 2]], 5, L.nar ? 4 : 7, RC, [168, 116, 63], 1, t, 0); }
    /* la rama abierta: del árbol al nudo y del nudo a cada caja */
    if (S.gr > 0 && O.open && !L.nar) {
      const G0 = T.G.findIndex(s => s.p < 0 && s.a > -1.3), jx = L.J[0], jy = L.J[1], root = !!L.rt[O.open], ox = root ? cx : L.EX[G0], oy = root ? by - 6 : L.EY[G0], sw = 5 * gust(.5, t) * Math.sin(t * 1.3), q1 = P.clamp(S.gr * 2.6, 0, 1), q2 = P.clamp((S.gr - .3) / .7, 0, 1), d0 = C[7], d1 = mix(C[7], LIT, .55);
      if (q2) S.bx.forEach(([x, y], i) => { const m = (x - jx) * .55; limb(c, [[jx, jy], [jx + m, jy + sw * .5], [x - m, y - sw], [x, y]], 5.4, 2.2, d1, LIT, ease(P.clamp(q2 * 1.5 - i * .14, 0, 1)), t, 1); });
      limb(c, [[ox, oy], [ox + (jx - ox) * .35, oy - 26 + sw], [jx - (jx - ox) * .3, jy + sw], [jx, jy]], Math.max(3 + 5 * S.m, 5.2 * L.lw), 3.4 + 2.2 * S.m, d0, d1, q1, t, 1);
    }
    c.drawImage(TC, 0, 0, W, H);
    /* ondas en el agua y chispas de las ramas encendidas */
    c.save(); c.beginPath(); c.rect(0, hy, W, H - hy); c.clip(); S.wat.forEach(r => { const a = (now - r.t) / 1000; for (let i = 0; i < 3; i++) { const d = a * 46 - i * 9; if (d <= 0) continue; c.strokeStyle = css(C[10], .5 * Math.max(0, 1 - a / 1.8) * (1 - i * .25)); c.lineWidth = 1.1; c.beginPath(); c.ellipse(r.x, r.y, d, d * .3, 0, 0, TAU); c.stroke(); } }); c.restore();
    S.mo.forEach(m => { const a = m.a / m.l; c.fillStyle = css([255, 196, 110], .9 * Math.sin(Math.PI * a)); c.beginPath(); c.arc(m.x, m.y, m.r, 0, TAU); c.fill(); });
    /* el aro rojo de la portada */
    c.lineWidth = 2.2; c.strokeStyle = nt > .5 ? '#ff7a52' : '#de4e2a'; c.beginPath(); c.arc(sx, sy, sr + (L.nar ? 11 : 15), 0, TAU); c.stroke();
  };

  /* un paso de tiempo; devuelve si todavía hay algo en marcha */
  const step = (S, now, dt) => {
    const L = S.L, to = (a, b, k) => (Math.abs(b - a) < .0015 ? b : a + (b - a) * (1 - Math.exp(-dt / k))); let busy = S.g < 1; S.g = Math.min(1, S.g + dt / 1900);
    S.o.items.forEach(k => { const id = k.id, T = S.to[id] ?? k.f, v = S.v[id] || 0; if (S.fl[id] !== undefined) { S.fl[id] += dt / 900; busy = true; if (S.fl[id] > 1.1) delete S.fl[id]; } if (S.g > .75 && !(S.fl[id] < .55) && v !== T) { S.v[id] = to(v, T, 190); busy = true; } });
    if (S.u !== S.uT) { S.u = to(S.u, S.uT, 200); busy = true; } if (S.h !== S.hT) { S.h = to(S.h, S.hT, 200); busy = true; } if (S.m !== S.mT) { S.m = to(S.m, S.mT, S.play ? 260 : 700); S.mv = 1; busy = true; }
    if (S.g > .62) S.o.items.forEach(k => { const T = S.lT[k.id] || 0, v = S.lf[k.id] || 0; if (v !== T && !(S.fl[k.id] < .8)) { const n = v + (T - v) * (1 - Math.exp(-dt / (S.play ? 200 : 420))); S.lf[k.id] = Math.abs(T - n) < .02 ? T : n; busy = true; } });
    const fT = S.o.open ? 1 : 0; if (S.foc !== fT) { S.foc = fT ? Math.min(1, S.foc + dt / 760) : Math.max(0, S.foc - dt / 620); S.mv = 1; busy = true; }
    if (fT ? S.foc > .45 && S.gr < 1 : S.gr > 0) { S.gr = fT ? Math.min(1, S.gr + dt / 900) : Math.max(0, S.gr - dt / 200); busy = true; }
    S.rip = S.rip.filter(x => now - x.t < 2400); S.wat = S.wat.filter(x => now - x.t < 1800);
    const lit = S.o.items.filter(k => (S.v[k.id] || 0) > .5); if (S.g === 1 && lit.length && S.mo.length < 22 && Math.random() < dt / 700) spark(S, lit[Math.floor(Math.random() * lit.length)].id, 1);
    S.mo = S.mo.filter(m => { m.a += dt / 1000; m.x += (Math.sin(now / 900 + m.r * 9) * 6 + 46 * gust(m.x / L.W, now / 1000)) * dt / 1000; m.y -= m.v * dt / 1000; return m.a < m.l; }); return busy || S.rip.length || S.wat.length;
  };
  const spark = (S, id, n) => { const L = S.L, z = L.pt[id]; if (!z) return; for (let i = 0; i < n; i++) { const tp = L.tips[z.a + Math.floor(Math.random() * Math.max(1, z.b - z.a))]; S.mo.push({ x: L.cx + L.X[tp] * L.sx, y: L.by + L.Y[tp] * L.sy, r: .9 + Math.random() * 1.2, v: 9 + Math.random() * 16, a: 0, l: 2.4 + Math.random() * 2.2 }); } };
  const still = () => P.calm() || document.hidden;
  const rest = S => { S.g = 1; S.foc = S.gr = S.o.open ? 1 : 0; S.mv = 1; S.fl = {}; S.o.items.forEach(k => (S.v[k.id] = S.to[k.id] ?? k.f)); S.m = S.mT; S.lf = Object.assign({}, S.lT); S.u = S.uT; S.h = S.hT; S.rip = []; S.wat = []; S.mo = []; };
  const kick = el => {
    const S = el._S; if (!S || !S.L) return; if (still()) { cancelAnimationFrame(S.raf); S.raf = 0; rest(S); if (S.mv) { S.mv = 0; place(el, S); } return paint(el, S, 4000); } if (S.raf || !S.vis) return; S.last = performance.now();
    const f = now => { S.raf = 0; if (!el.isConnected || !S.vis) return; if (document.hidden) return; if (document.querySelector('dialog[open]')) { S.last = now; S.raf = requestAnimationFrame(f); return; } const dt = now - S.last; if (dt < 14) { S.raf = requestAnimationFrame(f); return; } S.last = now; S.busy = step(S, now, Math.min(400, dt)); if (S.mv) { S.mv = 0; place(el, S); } paint(el, S, now); S.raf = requestAnimationFrame(f); }; S.raf = requestAnimationFrame(f);
  };

  const bind = (el, S) => {
    const at = e => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, tell = s => { if (S.out) S.out.textContent = s || S.out.dataset.d; };
    const heat = id => { if (S.hot === id) return; S.hot = id; $$('[data-n]', el).forEach(b => b.classList.toggle('hot', b.dataset.n === id)); const k = id && S.o.items.find(x => x.id === id); tell(k ? S.o.tell(k, S.wk) : ''); kick(el); };
    el.addEventListener('pointermove', e => {
      const [x, y] = at(e), L = S.L; if (!L || L.band) return; const rn = e.target.closest('[data-r]'), hr = rn ? rn.dataset.r : null; if (hr !== S.hr) { S.hr = hr; tell(hr ? S.o.roots.find(k => k.id === hr).say : ''); } const n = e.target.closest('[data-n]'); if (n) return heat(n.dataset.n);
      let id = null; if (y < L.by && !(S.o.open && x > L.J[0])) { let m = 900; L.tips.forEach((i, q) => { const d = (L.cx + L.X[i] * L.sx - x) ** 2 + (L.by + L.Y[i] * L.sy - y) ** 2; if (d < m) { m = d; id = q; } }); } heat(id === null ? null : (S.o.items.find(k => id >= L.pt[k.id].a && id < L.pt[k.id].b) || {}).id || null); kick(el);
    });
    el.addEventListener('pointerleave', () => heat(null));
    el.addEventListener('pointerdown', e => { if (e.target.closest('button') || !S.L) return; const [x, y] = at(e), now = performance.now(); (y > S.L.hy ? S.wat : S.rip).push({ x, y, t: now, m: 15 }); kick(el); if (S.L.band) return; if (S.o.open) return P.toTree(); if (S.o.mode === 'weeks' && S.hot && e.pointerType !== 'touch' && y < S.L.by) P.grow(S.hot); });
    el.addEventListener('focusin', e => { const n = e.target.closest('[data-n]'); if (n) heat(n.dataset.n); }); el.addEventListener('focusout', () => heat(null));
    /* semanas del árbol: se pasan con las flechas */
    S.week = (w, quiet) => {
      const o = S.o; w = P.clamp(w, 0, o.last); S.wk = w === o.last ? undefined : w; const v = o.view(w); S.to = v.f; S.grow(v.gr);
      $$('[data-n]', el).forEach(b => { b.style.setProperty('--f', (v.f[b.dataset.n] || 0) * 100 + '%'); const q = b.querySelector('b'); if (q) q.textContent = v.txt[b.dataset.n]; });
      const n = el.querySelector('.wkn'); if (n) { n.querySelector('b').textContent = v.say; const [a, z] = $$('button', n); a.disabled = w === 0; z.disabled = w === o.last; } if (!quiet) kick(el);
    };
  };
  /* dónde se engancha cada caja, medido en la página */
  const boxes = (el, S) => {
    const st = el.parentNode, bs = st && st.querySelector('.bxs'); S.bx = []; if (!bs || S.L.nar) return; bs.style.left = S.L.bl.toFixed(0) + 'px';
    const read = () => { const top = bs.offsetTop, h = bs.clientHeight; S.bx = $$('.bx', bs).map(b => [bs.offsetLeft + b.offsetLeft, top + b.offsetTop - bs.scrollTop + Math.min(34, b.offsetHeight / 2)]).filter(p => p[1] > top - 30 && p[1] < top + h + 30); }; read();
    if (!bs._on) { bs._on = 1; bs.addEventListener('scroll', () => { read(); kick(el); }, { passive: true }); new ResizeObserver(() => { if (bs.isConnected) { read(); kick(el); } }).observe(bs.firstElementChild || bs); }
  };
  P.sceneStep = d => $$('[data-scene=weeks]').forEach(el => { const S = el._S; if (S) { S.play = 0; S.week((S.wk ?? S.o.last) + d); } });
  /* repetición: del brote de la primera semana hasta hoy */
  P.sceneReplay = () => $$('[data-scene=weeks]').forEach(el => { const S = el._S; if (!S || S.o.open || still()) return; const id = (S.play = performance.now()), n = S.o.last, go = w => { if (S.play !== id || !el.isConnected || S.o.open) return; S.week(w); if (w < n) setTimeout(go, Math.max(220, 6500 / (n + 1)), w + 1); else setTimeout(() => { if (S.play === id) S.play = 0; }, 900); }; S.m = .02; S.lf = {}; go(0); });
  const scene = el => {
    const W = el.clientWidth, H = el.clientHeight, o = P._scene && P._scene[el.dataset.scene]; if (!W || !H || !o) return; let S = el._S; const first = !S;
    if (first) { S = el._S = { v: {}, to: {}, fl: {}, rip: [], wat: [], mo: [], g: 0, foc: 0, gr: 0, bx: [], m: o.gr ? o.gr.m : 1, mT: 1, lf: {}, lT: {}, fw: {}, fr: {}, vis: true, cv: el.querySelector('canvas') }; S.o = o; S.grow = g => { S.mT = g.m; S.lT = g.lv; S.fw = g.fw; S.fr = g.fr; }; S.uT = S.u = uOf(o.h); if (o.mode === 'band') { S.g = .7; S.lf = Object.assign({}, o.gr.lv); } S.h = S.hT = o.h; bind(el, S); new IntersectionObserver(x => { S.vis = x[x.length - 1].isIntersecting; if (S.vis) kick(el); }).observe(el); }
    S.o = o; S.out = el.querySelector('.sro'); const key = [W, H, P.navW(), o.items.map(k => k.id + k.n.length).join(), o.open || ''].join('|'), op0 = S.op; S.op = o.open || null; S.hT = o.h; S.uT = uOf(o.h); if (!o.view) S.grow(o.gr); if (S.op) S.wk = undefined; if (!first && S.age !== undefined && o.gr.st > S.age) P.toast(P.lang === 'es' ? `Tu árbol ha crecido: ${P.stageName(o.gr.st).toLowerCase()}` : `Your tree has grown: ${P.stageName(o.gr.st).toLowerCase()}`, { label: P.lang === 'es' ? 'Ver' : 'See', fn: () => P.actions.growth() }); S.age = Math.max(S.age ?? 0, o.gr.st); if (S.op !== op0 && S.op) S.gr = 0; if (S.key !== key) { S.key = key; S.L = layout(S, W, H); S.L.tips = S.L.T.G.map((s, i) => (s.d ? -1 : i)).filter(i => i >= 0); S.tl = null; }
    el.classList.toggle('nar', S.L.nar); el.classList.toggle('open', !!o.open); $$('[data-n],[data-r]', el).forEach(b => b.classList.toggle('jn', (b.dataset.n || b.dataset.r) === o.open)); place(el, S); boxes(el, S);
    if (o.mode === 'band') { o.items.forEach(k => (S.to[k.id] = k.f)); return kick(el); }
    if (o.view) { if (S.wk > o.last) S.wk = undefined; S.week(S.wk ?? o.last, true); } else { o.items.forEach(k => { const old = S.to[k.id]; if (!first && old !== undefined && k.f > old) { S.fl[k.id] = 0; const p = S.L.pt[k.id].p; if (k.f === 1 && !still()) { S.rip.push({ x: p[0], y: p[1], t: performance.now() + 650, m: 17 }); setTimeout(() => S.L.pt[k.id] && spark(S, k.id, 9), 650); } } S.to[k.id] = k.f; }); }
    kick(el);
  };
  document.addEventListener('visibilitychange', () => $$('[data-scene]').forEach(kick));

  /* ---------- mapa de relieve: una cresta por señal, una columna por semana ---------- */
  const RAMP = [[0, '#c9dcdc'], [.3, '#dbe7e0'], [.5, '#f1ecd8'], [.7, '#f4d3a0'], [.86, '#eba860'], [1, '#d9742c']], ramp = v => { v = P.clamp(v, 0, 1); for (let i = 1; i < RAMP.length; i++) if (v <= RAMP[i][0]) { const [a, x] = RAMP[i - 1], [b, y] = RAMP[i], u = (v - a) / (b - a), p = rgb(x), q = rgb(y); return p.map((z, k) => z + (q[k] - z) * u); } return rgb(RAMP[RAMP.length - 1][1]); };
  const relief = el => {
    const M = P._relief, cv = el.querySelector('canvas'), W = el.clientWidth, H = el.clientHeight; if (!M || !W || !H) return; const nR = M.rows.length, nW = M.weeks.length, val = JSON.stringify([W, H, M.rows.map(r => r.v)]); if (el._v === val) return; el._v = val;
    const at = (r, w) => M.rows[P.clamp(r, 0, nR - 1)].v[P.clamp(w, 0, nW - 1)] ?? 0, cs = u => (1 - Math.cos(u * Math.PI)) / 2, st = 4, nx = Math.ceil(W / st) + 1, ny = Math.ceil(H / st) + 1, F = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = ((i * st) / W) * nW - .5, y = ((j * st) / H) * nR - .5, x0 = Math.floor(x), y0 = Math.floor(y), u = cs(x - x0), v = cs(y - y0), top = at(y0, x0) * (1 - u) + at(y0, x0 + 1) * u, bot = at(y0 + 1, x0) * (1 - u) + at(y0 + 1, x0 + 1) * u, dip = 1 - .5 * Math.sin((y - y0) * Math.PI) ** 2; F[j * nx + i] = (top * (1 - v) + bot * v) * dip + .012 * Math.sin(i * .21 + j * .13) * Math.sin(j * .17); }
    const draw = g => {
      const c = fit(cv, W, H), im = document.createElement('canvas'); im.width = nx; im.height = ny; const x = im.getContext('2d'), D = x.createImageData(nx, ny); for (let q = 0; q < F.length; q++) { const p = ramp(F[q] * g); D.data.set([p[0], p[1], p[2], 255], q * 4); } x.putImageData(D, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(im, 0, 0, nx * st, ny * st);
      for (let i = 1; i < 20; i++) { const lv = i * .05, S = []; contour(F, nx, ny, st, lv / g, z => S.push(z)); c.lineWidth = i % 4 ? .8 : 1.5; c.strokeStyle = `rgba(23,56,63,${i % 4 ? .2 : .42})`; strokeAll(c, S); }
      M.pins.forEach(p => { const X = ((p.w + .5) / nW) * W; c.strokeStyle = '#cf4a28'; c.lineWidth = 1.5; c.setLineDash(p.low ? [4, 4] : []); c.beginPath(); c.moveTo(X, 0); c.lineTo(X, H); c.stroke(); c.setLineDash([]); });
    };
    if (P.calm() || document.hidden || el._seen) { el._seen = 1; return draw(1); } el._seen = 1; const t0 = performance.now(); let raf; const f = now => { if (!el.isConnected) return; const u = P.clamp((now - t0) / 1000, .02, 1); draw(ease(u)); if (u < 1) raf = requestAnimationFrame(f); }; f(t0); setTimeout(() => { cancelAnimationFrame(raf); if (el.isConnected) draw(1); }, 1300);
    const spot = e => { const b = cv.getBoundingClientRect(); return [P.clamp(Math.floor(((e.clientY - b.top) / b.height) * nR), 0, nR - 1), P.clamp(Math.floor(((e.clientX - b.left) / b.width) * nW), 0, nW - 1)]; }, dot = el.querySelector('.rdot'), out = P.$('#rout');
    cv.addEventListener('pointermove', e => { const M = P._relief, [r, w] = spot(e), R = M.rows[r]; if (!R || !M.weeks[w]) return; dot.style.left = ((w + .5) / nW) * 100 + '%'; dot.style.top = ((r + .5) / nR) * 100 + '%'; dot.hidden = false; out.textContent = M.say(R, w); }); cv.addEventListener('pointerleave', () => { dot.hidden = true; out.textContent = out.dataset.d; });
    cv.addEventListener('click', e => { const [, w] = spot(e); if (P._relief.weeks[w]) P.jump({ v: 'calendar', d: P._relief.weeks[w], f: '.daycard' }); });
  };

  /* monta los dibujos de la vista */
  P.snowMount = root => $$('[data-scene],[data-relief]', root || document).forEach(el => { const run = () => (el.dataset.scene ? scene(el) : relief(el)); if (!el._ro) { let w = 0, h = 0; el._ro = new ResizeObserver(() => { if (el.clientWidth !== w || el.clientHeight !== h) { w = el.clientWidth; h = el.clientHeight; run(); } }); el._ro.observe(el); w = el.clientWidth; h = el.clientHeight; } run(); });
})();
