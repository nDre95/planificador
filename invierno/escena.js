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

  /* sitio de cada punto: sobre las curvas que rodean la copa, sin que se pisen los nombres */
  const layout = (S, W, H) => {
    const o = S.o, n = o.items.length, nar = W < 620, day = o.mode === 'day', L = { W, H, nar, cx: W / 2, hy: H * .7, by: H * .735, cy: H * .44 };
    L.T = grow(nar ? 5 : 6); const m = L.T.G.length; L.X = new Float32Array(m); L.Y = new Float32Array(m); L.A = new Float32Array(m); pose(L.T, L.X, L.Y, L.A); let x0 = 9, x1 = -9, y0 = 9; for (let i = 0; i < m; i++) { x0 = Math.min(x0, L.X[i]); x1 = Math.max(x1, L.X[i]); y0 = Math.min(y0, L.Y[i]); }
    L.cw = nar ? W * .62 : Math.min(W * .45, H); L.th = H * (nar ? .4 : .52); L.sx = L.cw / (x1 - x0); L.sy = L.th / -y0; L.lw = Math.min(L.sx, L.sy) / 40;
    const rx = nar ? [.37, .46] : [.33, .435], ry = day ? [.31, .41] : [.35, .35], B = o.items.map((k, i) => { const z = -Math.PI * 1.03 + ((i + .5) / n) * Math.PI * 1.06, q = n > 9 ? i % 2 : 0, p = [L.cx + Math.cos(z) * W * (day ? rx[q] : nar ? .4 : .34), L.cy + Math.sin(z) * H * ry[q]], lab = !nar || !day; return { k, z, p, t: [...p], w: !lab ? 34 : day ? Math.min(110, Math.max(48, k.n.length * 6.3 + 8)) : nar ? 66 : 92, h: !lab ? 34 : day && k.n.length > 17 ? 66 : 54, dy: !lab ? 0 : day && k.n.length > 17 ? 17 : 12 }; });
    for (let it = 0; it < 300; it++) {
      B.forEach(b => { b.p[0] += (b.t[0] - b.p[0]) * .012; b.p[1] += (b.t[1] - b.p[1]) * .012; });
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], p = a.p, r = b.p, ox = (a.w + b.w) / 2 + 5 - Math.abs(p[0] - r[0]), oy = (a.h + b.h) / 2 + 3 - Math.abs(p[1] + a.dy - r[1] - b.dy); if (ox <= 0 || oy <= 0) continue; if (ox < oy * 1.5) { const s = (p[0] < r[0] ? -1 : 1) * ox * .27; p[0] += s; r[0] -= s; } else { const s = (p[1] < r[1] ? -1 : 1) * oy * .27; p[1] += s; r[1] -= s; } }
      B.forEach(b => { b.p[0] = P.clamp(b.p[0], b.w / 2 + 6, W - b.w / 2 - 6); b.p[1] = P.clamp(b.p[1], 24, L.hy - b.h + 14); });
    }
    L.pt = {}; B.forEach((b, i) => { L.pt[b.k.id] = { p: b.p, z: Math.atan2((b.p[1] - L.cy) / L.th, (b.p[0] - L.cx) / L.cw), a: Math.round((i / n) * L.T.n), b: Math.round(((i + 1) / n) * L.T.n) }; }); L.stars = []; const r = P.rng(8); for (let i = 0; i < 46; i++) L.stars.push([r() * W, r() * H * .5, .5 + r() * .9, r() * 9]); return L;
  };
  const sunAt = (L, u) => [L.W * (.5 + (u - .5) * .66), L.hy - L.H * (.06 + .17 * Math.sin(Math.PI * P.clamp(u, 0, 1)))], uOf = h => P.clamp((h - 6) / 17, 0, 1);

  const paint = (el, S, now) => {
    const L = S.L, { W, H, cx, cy, hy, by, T, X, Y, A } = L, c = fit(S.cv, W, H), { c: C, n: nt } = palAt(S.h), t = now / 1000, g = S.g, px = S.px, py = S.py, par = px === null ? 0 : S.par, LN = C[12], LIT = C[9];
    /* cielo, estrellas y sol */
    let q = c.createLinearGradient(0, 0, 0, hy); q.addColorStop(0, css(C[0])); q.addColorStop(.6, css(C[1])); q.addColorStop(1, css(C[2])); c.fillStyle = q; c.fillRect(0, 0, W, hy + 2);
    if (nt > .05) L.stars.forEach(([x, y, r, z]) => { c.fillStyle = css([238, 243, 230], nt * (.45 + .3 * Math.sin(t * 1.3 + z))); c.beginPath(); c.arc(x - par * 3, y, r, 0, TAU); c.fill(); });
    const sp = sunAt(L, S.u), sx = sp[0] - par * 5, sy = sp[1], R = Math.max(W * .26, H * .55); S.sun = [sx, sy]; q = c.createRadialGradient(sx, sy, 0, sx, sy, R); q.addColorStop(0, css(C[11], .85 - nt * .35)); q.addColorStop(.35, css(C[11], .24)); q.addColorStop(1, css(C[11], 0)); c.fillStyle = q; c.fillRect(0, 0, W, hy + 2);
    const sr = L.nar ? 13 : 17; c.fillStyle = css(C[10]); c.beginPath(); c.arc(sx, sy, sr * (1 + .03 * Math.sin(t * 1.1)), 0, TAU); c.fill();
    /* lomas, con su relieve */
    [[.075, 2.1, .4, 8, .45], [.05, 3.4, 2.2, 14, 1]].forEach(([a, f, ph, pp, al], z) => { const Yh = x => hy - H * a * (.55 + .45 * Math.sin((x / W) * TAU * f * .5 + ph)) - H * .012; c.beginPath(); c.moveTo(0, hy + 2); for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, Yh(x + par * pp)); c.lineTo(W, hy + 2); c.fillStyle = css(mix(C[6], C[2], z ? 0 : .45), al); c.fill(); if (z) for (let j = 1; j < 4; j++) { c.beginPath(); for (let x = 0; x <= W + 10; x += 10) { const y = Yh(x + par * pp); c[x ? 'lineTo' : 'moveTo'](x, y + (hy - y) * j * .24); } c.lineWidth = 1; c.strokeStyle = css(LN, .16); c.stroke(); } });
    /* agua: destellos del sol y ondas */
    q = c.createLinearGradient(0, hy, 0, H); q.addColorStop(0, css(C[3])); q.addColorStop(.4, css(C[4])); q.addColorStop(1, css(C[5])); c.fillStyle = q; c.fillRect(0, hy, W, H - hy);
    for (let j = 0; j < 13; j++) { const u = j / 13, y = hy + 3 + u * (H - hy), w = (8 + 34 * u) * (.7 + .4 * Math.sin(t * 1.4 + j * 2.1)), x = sx + Math.sin(t * .9 + j * 1.7) * (3 + 10 * u); c.strokeStyle = css(C[10], .55 * (1 - u) * (1 - nt * .4)); c.lineWidth = 1 + u * 1.4; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); }

    /* copa: se mece con el aire y se aparta del ratón */
    const tl = S.tl || (S.tl = new Float32Array(T.n + 1)), hot = S.hot, fl = [];
    tl[0] = 0; { const v = new Float32Array(T.n); S.o.items.forEach(k => { const z = L.pt[k.id], n = z.b - z.a, f = (S.v[k.id] || 0) * n; for (let i = z.a; i < z.b; i++) v[i] = P.clamp(f - (i - z.a), 0, 1); const b = S.fl[k.id]; if (b !== undefined) fl.push([z.a, z.b, b]); }); for (let i = 0; i < T.n; i++) tl[i + 1] = tl[i] + v[i]; }
    const wx = (x, a) => cx + x * L.sx, wy = y => by + y * L.sy;
    pose(T, X, Y, A, s => { const j = s.j; if (!j) return S.wind * .004; let o = (.0045 * j) * (Math.sin(t * .8 + s.t0 * .045 + j) + .5 * Math.sin(t * 1.9 + s.t0 * .11)) + S.wind * .0065 * j; if (px !== null && j > 1) { const x = wx(X[s.p]), y = wy(Y[s.p]), dx = x - px, dy = y - py, d2 = dx * dx + dy * dy; if (d2 < 12100) o += Math.sign(dx || 1) * .05 * Math.exp(-d2 / 3600) * (dy < 0 ? 1 : -.5); } return o; });
    const TC = S.tc || (S.tc = document.createElement('canvas')), b = fit(TC, W, H); b.clearRect(0, 0, W, H); b.lineCap = 'round'; const N = 6, Q = {};
    T.G.forEach((s, i) => {
      const show = P.clamp(g * (T.D + 1.6) - s.j, 0, 1); if (!show) return; const x0 = s.p < 0 ? cx : wx(X[s.p]), y0 = s.p < 0 ? by : wy(Y[s.p]), x1 = x0 + (wx(X[i]) - x0) * show, y1 = y0 + (wy(Y[i]) - y0) * show, n = s.t1 - s.t0; let l = (tl[s.t1] - tl[s.t0]) / n;
      if (px !== null && s.d < 3) { const e = (x1 - px) ** 2 + (y1 - py) ** 2; if (e < 8100) l = Math.max(l, .8 * Math.exp(-e / 2400)); }
      let w = 0; fl.forEach(([a, z, u]) => { if (s.t0 < z && s.t1 > a) w = Math.max(w, Math.exp(-(((s.j / T.D - u * 1.25) * 4.2) ** 2))); }); if (hot) { const z = L.pt[hot]; if (z && s.t0 < z.b && s.t1 > z.a) w = Math.max(w, s.d > 3 ? .45 : .75); }
      const k = s.d + '|' + Math.round(l * N) + '|' + Math.round(w * 4); (Q[k] = Q[k] || []).push(x0, y0, x1, y1);
    });
    Object.keys(Q).sort((a, z) => z[0] - a[0] || a.split('|')[1] - z.split('|')[1]).forEach(k => { const [d, l, w] = k.split('|').map(Number), u = l / N, base = d > 1 ? C[7] : C[8], col = mix(mix(base, LIT, d > 3 ? u * .55 : d > 1 ? u * .8 : u), [255, 186, 92], w / 4 * .85), p = Q[k]; b.strokeStyle = css(col); b.lineWidth = Math.max(L.nar ? .9 : 1, (.55 + d * .62) * L.lw * (d > 4 ? 1.12 : 1)) + (w ? .6 : 0); b.beginPath(); for (let i = 0; i < p.length; i += 4) { b.moveTo(p[i], p[i + 1]); b.lineTo(p[i + 2], p[i + 3]); } b.stroke(); });

    /* reflejo en el agua, a tiras que ondulan */
    const k = TC.width / W, x0 = Math.max(0, cx - L.cw * .62), ww = Math.min(W, L.cw * 1.24), dep = H - by; c.save(); for (let y = 0; y < dep; y += 2) { const u = y / dep, s = by - (y + 2) * (L.th / dep) * .62; if (s < 0) break; c.globalAlpha = .34 * (1 - u * .75); c.drawImage(TC, x0 * k, s * k, ww * k, Math.max(1, 2 * (L.th / dep) * .62 * k), x0 + Math.sin(t * 1.3 + y * .16) * (1 + u * 6), by + y, ww, 2.3); } c.restore();
    /* suelo de la orilla */
    c.fillStyle = css(mix(C[6], C[7], nt > .5 ? 0 : .35), .9); c.beginPath(); c.ellipse(cx, by + 1, L.cw * .2, H * .012, 0, 0, TAU); c.fill();

    /* curvas de nivel: respiran, se abren ante el ratón y las cruza cada onda */
    const NP = 96, bump = S.bp || (S.bp = new Float32Array(NP)); for (let i = 0; i < NP; i++) { const z = (i / NP) * TAU - Math.PI; bump[i] = 0; S.o.items.forEach(it => { const v = S.v[it.id] || 0; if (v < .02) return; let d = z - L.pt[it.id].z; d = Math.atan2(Math.sin(d), Math.cos(d)); bump[i] += v * Math.exp(-d * d / .02); }); bump[i] = Math.min(1.2, bump[i]); }
    const push = (x, y) => { let X = x, Y = y; if (px !== null) { const dx = x - px, dy = y - py, d = Math.hypot(dx, dy) || 1, m = 24 * S.pw * Math.exp(-d * d / 6400); X += (dx / d) * m; Y += (dy / d) * m; } S.rip.forEach(r => { const a = (now - r.t) / 1000; if (a < 0) return; const dx = x - r.x, dy = y - r.y, d = Math.hypot(dx, dy) || 1, m = r.m * Math.exp(-(((d - a * 260) / 34) ** 2)) * Math.max(0, 1 - a / 2.4); X += (dx / d) * m; Y += (dy / d) * m; }); return [X, Y]; };
    c.lineWidth = 1.2; const st = H * .072, K = Math.ceil((W * .56 - L.cw * .5) / st) + 1; for (let r = 0; r < K; r++) { const u = P.clamp(g * (K + 3) - r, 0, 1); if (!u) break; const pts = []; for (let i = 0; i < NP; i++) { const z = (i / NP) * TAU - Math.PI, wb = 1 + .06 * Math.sin(3 * z + 1 + t * .16) + .045 * Math.sin(5 * z + r * .3 - t * .12), e = 1 + bump[i] * .085; pts.push(push(cx + (L.cw * .5 + r * st * (L.nar ? .8 : 1.12)) * wb * e * Math.cos(z), cy + (L.th * .42 + r * st) * wb * e * Math.sin(z))); }
      c.beginPath(); for (let i = 0; i <= NP; i++) { const a = pts[i % NP], b = pts[(i + 1) % NP], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; i ? c.quadraticCurveTo(a[0], a[1], x, y) : c.moveTo(x, y); } c.strokeStyle = css(LN, (r % 4 === 3 ? .38 : .25) * u * (1 - nt * .25)); c.stroke(); }
    /* hilo de cada punto a su ramita, y su propia colina */
    if (g > .7) S.o.items.forEach((it, n) => { const z = L.pt[it.id], v = S.v[it.id] || 0, on = hot === it.id || (S.set && S.set.has(it.id)), al = (g - .7) / .3, tp = L.tips[Math.min(T.n - 1, (z.a + z.b) >> 1)], x = wx(X[tp]), y = wy(Y[tp]), [ax, ay] = z.p; c.strokeStyle = css(v > .5 || on ? LIT : C[8], (on ? .95 : v > .5 ? .7 : .5) * al); c.lineWidth = on ? 2 : 1.1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ax) / 2, (y + ay) / 2 - 8, ax, ay); c.stroke(); const e = Math.max(v, on ? .7 : 0); if (e > .04) { const gl = c.createRadialGradient(ax, ay, 0, ax, ay, 46); gl.addColorStop(0, css([255, 178, 84], .5 * e * al)); gl.addColorStop(1, css([255, 178, 84], 0)); c.fillStyle = gl; c.fillRect(ax - 46, ay - 46, 92, 92); c.lineWidth = 1; [22, 30, 39].forEach((r, i) => { const a = P.clamp(e * 3 - i, 0, 1) * (.6 - i * .14) * al; if (a <= 0) return; c.strokeStyle = css(LIT, a); c.beginPath(); for (let w = 0; w <= 28; w++) { const f = (w / 28) * TAU, d = r * (1 + .05 * Math.sin(f * 3 + n + t * .7) + .03 * Math.sin(f * 2 - t * .5)); c[w ? 'lineTo' : 'moveTo'](ax + Math.cos(f) * d, ay + Math.sin(f) * d); } c.stroke(); }); } });
    c.drawImage(TC, 0, 0, W, H);
    /* ondas en el agua y chispas de las ramas encendidas */
    c.save(); c.beginPath(); c.rect(0, hy, W, H - hy); c.clip(); S.wat.forEach(r => { const a = (now - r.t) / 1000; for (let i = 0; i < 3; i++) { const d = a * 46 - i * 9; if (d <= 0) continue; c.strokeStyle = css(C[10], .5 * Math.max(0, 1 - a / 1.8) * (1 - i * .25)); c.lineWidth = 1.1; c.beginPath(); c.ellipse(r.x, r.y, d, d * .3, 0, 0, TAU); c.stroke(); } }); c.restore();
    S.mo.forEach(m => { const a = m.a / m.l; c.fillStyle = css([255, 196, 110], .9 * Math.sin(Math.PI * a)); c.beginPath(); c.arc(m.x, m.y, m.r, 0, TAU); c.fill(); });
    /* el anillo rojo: lo que llevas */
    const rr = sr + (L.nar ? 11 : 15); c.lineCap = 'round'; c.lineWidth = 1.2; c.strokeStyle = 'rgba(222,78,42,.35)'; c.beginPath(); c.arc(sx, sy, rr, 0, TAU); c.stroke(); if (S.ring * g > .005) { c.lineWidth = 3; c.strokeStyle = nt > .5 ? '#ff7a52' : '#de4e2a'; c.beginPath(); c.arc(sx, sy, rr, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, S.ring) * g); c.stroke(); }
    if (S.sb) S.sb.style.translate = `${sx.toFixed(1)}px ${sy.toFixed(1)}px`;
  };

  /* un paso de tiempo; devuelve si todavía hay algo en marcha */
  const step = (S, now, dt) => {
    const L = S.L, to = (a, b, k) => (Math.abs(b - a) < .0015 ? b : a + (b - a) * (1 - Math.exp(-dt / k))); let busy = S.g < 1; S.g = Math.min(1, S.g + dt / 1900);
    S.o.items.forEach(k => { const id = k.id, T = S.to[id] ?? k.f, v = S.v[id] || 0; if (S.fl[id] !== undefined) { S.fl[id] += dt / 900; busy = true; if (S.fl[id] > 1.1) delete S.fl[id]; } if (S.g > .75 && !(S.fl[id] < .55) && v !== T) { S.v[id] = to(v, T, 190); busy = true; } });
    const r = S.ringT ?? S.o.ring; if (S.ring !== r && S.g > .6) { S.ring = to(S.ring, r, 260); busy = true; } if (S.u !== S.uT) { S.u = S.drag ? S.uT : to(S.u, S.uT, 200); busy = true; } if (S.h !== S.hT) { S.h = S.drag ? S.hT : to(S.h, S.hT, 200); busy = true; }
    S.wind *= Math.exp(-dt / 700); if (Math.abs(S.wind) < .01) S.wind = 0; S.pw = to(S.pw, S.in ? 1 : 0, 160); if (!S.in && S.pw < .01) S.px = S.py = null; S.par = to(S.par, S.px === null ? 0 : (S.px / L.W - .5) * 2, 260);
    S.rip = S.rip.filter(x => now - x.t < 2400); S.wat = S.wat.filter(x => now - x.t < 1800);
    const lit = S.o.items.filter(k => (S.v[k.id] || 0) > .5); if (S.g === 1 && lit.length && S.mo.length < 22 && Math.random() < dt / 700) spark(S, lit[Math.floor(Math.random() * lit.length)].id, 1);
    S.mo = S.mo.filter(m => { m.a += dt / 1000; m.x += (Math.sin(now / 900 + m.r * 9) * 7 + S.wind * 9) * dt / 1000; m.y -= m.v * dt / 1000; return m.a < m.l; }); return busy || S.rip.length || S.wat.length || S.wind || S.in || S.drag;
  };
  const spark = (S, id, n) => { const L = S.L, z = L.pt[id]; if (!z) return; for (let i = 0; i < n; i++) { const tp = L.tips[z.a + Math.floor(Math.random() * Math.max(1, z.b - z.a))]; S.mo.push({ x: L.cx + L.X[tp] * L.sx, y: L.by + L.Y[tp] * L.sy, r: .9 + Math.random() * 1.2, v: 9 + Math.random() * 16, a: 0, l: 2.4 + Math.random() * 2.2 }); } };
  const still = () => P.calm() || document.hidden;
  const rest = S => { S.g = 1; S.fl = {}; S.o.items.forEach(k => (S.v[k.id] = S.to[k.id] ?? k.f)); S.ring = S.ringT ?? S.o.ring; S.u = S.uT; S.h = S.hT; S.par = S.wind = 0; S.pw = S.in ? 1 : 0; S.rip = []; S.wat = []; S.mo = []; };
  const kick = el => {
    const S = el._S; if (!S || !S.L) return; if (still()) { cancelAnimationFrame(S.raf); S.raf = 0; rest(S); return paint(el, S, 4000); } if (S.raf || !S.vis) return; S.last = performance.now();
    const f = now => { S.raf = 0; if (!el.isConnected || !S.vis) return; if (document.hidden) return; const dt = now - S.last; if (dt < (S.busy ? 12 : 31)) { S.raf = requestAnimationFrame(f); return; } S.last = now; S.busy = step(S, now, Math.min(400, dt)); paint(el, S, now); S.raf = requestAnimationFrame(f); }; S.raf = requestAnimationFrame(f);
  };

  const bind = (el, S) => {
    const at = e => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, tell = s => { if (S.out) S.out.textContent = s || S.out.dataset.d; };
    const heat = id => { if (S.hot === id) return; S.hot = id; $$('[data-n]', el).forEach(b => b.classList.toggle('hot', b.dataset.n === id)); const k = id && S.o.items.find(x => x.id === id); if (!S.drag) tell(k ? S.o.tell(k, S.wk) : S.wk !== undefined && S.o.view ? S.o.view(S.wk).say : ''); kick(el); };
    el.addEventListener('pointermove', e => {
      const [x, y] = at(e), L = S.L; if (!L) return; if (S.px !== null) S.wind = P.clamp(S.wind + (x - S.px) * .05, -7, 7); S.px = x; S.py = y; S.in = e.pointerType !== 'touch' || S.drag; const now = performance.now();
      if (y > L.hy && now - (S.lw || 0) > 130) { S.lw = now; S.wat.push({ x, y, t: now }); } if (S.drag) return; const n = e.target.closest('[data-n]'); if (n) return heat(n.dataset.n);
      let id = null; if (y < L.by) { let m = 900; L.tips.forEach((i, q) => { const d = (L.cx + L.X[i] * L.sx - x) ** 2 + (L.by + L.Y[i] * L.sy - y) ** 2; if (d < m) { m = d; id = q; } }); } heat(id === null ? null : (S.o.items.find(k => id >= L.pt[k.id].a && id < L.pt[k.id].b) || {}).id || null); kick(el);
    });
    el.addEventListener('pointerleave', () => { S.in = false; if (!S.drag) heat(null); kick(el); });
    el.addEventListener('pointerdown', e => { if (e.target.closest('button') || !S.L) return; const [x, y] = at(e), now = performance.now(); (y > S.L.hy ? S.wat : S.rip).push({ x, y, t: now, m: 15 }); S.wind += x < S.L.cx ? 3 : -3; kick(el); });
    el.addEventListener('focusin', e => { const n = e.target.closest('[data-n]'); if (n) heat(n.dataset.n); }); el.addEventListener('focusout', () => heat(null));
    /* arrastrar el sol: horas en Hoy, semanas en Visión */
    const sb = S.sb = el.querySelector('.sun'); if (!sb) return;
    const mark = () => { const o = S.o; if (o.view) { sb.setAttribute('aria-valuenow', S.wk ?? o.last); sb.setAttribute('aria-valuetext', o.view(S.wk ?? o.last).say); } else { sb.setAttribute('aria-valuenow', Math.round(S.hT * 10) / 10); sb.setAttribute('aria-valuetext', o.when(S.hT).say); } };
    S.week = (w, peek) => { const o = S.o; w = w === null ? S.wk ?? o.last : P.clamp(w, 0, o.last); if (!peek) S.wk = w; const v = o.view(w); S.to = v.f; S.ringT = v.ring; if (!S.drag) S.uT = o.u(w); $$('[data-n]', el).forEach(b => { b.style.setProperty('--f', (v.f[b.dataset.n] || 0) * 100 + '%'); b.querySelector('b').textContent = v.txt[b.dataset.n]; }); tell(v.say); S.bk.hidden = S.wk === o.last || S.wk === undefined; mark(); kick(el); };
    S.hour = h => { S.hT = h; if (!S.drag) S.uT = uOf(h); const w = S.o.when(h); S.set = w.ids; el.dataset.s = P.lightNow(h) === 'night' ? 'night' : P.lightNow(h); $$('[data-n]', el).forEach(b => b.classList.toggle('hot', w.ids.has(b.dataset.n))); tell(w.say); mark(); kick(el); };
    S.back = () => { S.set = null; S.hT = S.o.h; S.uT = uOf(S.o.h); el.dataset.s = P.lightNow(S.o.h); $$('.hot', el).forEach(b => b.classList.remove('hot')); tell(''); mark(); kick(el); };
    const uX = x => P.clamp((x / S.L.W - .5) / .66 + .5, 0, 1), move = e => { const o = S.o, u = uX(at(e)[0]); if (o.view) { S.uT = P.clamp(u, o.u(0), o.u(o.last)); const w = Math.round(((S.uT - o.u(0)) / Math.max(.001, o.u(o.last) - o.u(0))) * o.last); if (w !== S.wk) S.week(w); } else { S.uT = u; S.hour(6 + u * 17); } kick(el); };
    sb.addEventListener('pointerdown', e => { e.preventDefault(); sb.focus({ preventScroll: true }); try { sb.setPointerCapture(e.pointerId); } catch (x) { } S.drag = 1; el.classList.add('drag'); move(e); }); sb.addEventListener('pointermove', e => { if (S.drag) move(e); });
    const up = () => { if (!S.drag) return; S.drag = 0; el.classList.remove('drag'); if (S.o.view) { S.uT = S.o.u(S.wk ?? S.o.last); kick(el); } else S.back(); }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => sb.addEventListener(k, up)); sb.addEventListener('blur', () => { if (!S.o.view && !S.drag) S.back(); });
    sb.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (!d) return; e.preventDefault(); if (S.o.view) S.week((S.wk ?? S.o.last) + d); else S.hour(P.clamp(S.hT + d * .5, 6, 23)); }); S.mark = mark;
  };
  const scene = el => {
    const W = el.clientWidth, H = el.clientHeight, o = P._scene && P._scene[el.dataset.scene]; if (!W || !H || !o) return; let S = el._S; const first = !S;
    if (first) { S = el._S = { v: {}, to: {}, fl: {}, rip: [], wat: [], mo: [], g: 0, ring: 0, wind: 0, pw: 0, par: 0, px: null, py: null, vis: true, cv: el.querySelector('canvas') }; S.o = o; S.uT = o.view ? o.u(o.last) : uOf(o.h); S.u = Math.max(0, S.uT - .22); S.h = S.hT = o.h; bind(el, S); new IntersectionObserver(x => { S.vis = x[x.length - 1].isIntersecting; if (S.vis) kick(el); }).observe(el); }
    S.o = o; S.out = el.querySelector('.sro'); S.bk = el.querySelector('.bk'); const key = [W, H, o.items.map(k => k.id + k.n.length).join()].join('|'); if (S.key !== key) { S.key = key; S.L = layout(S, W, H); S.L.tips = S.L.T.G.map((s, i) => (s.d ? -1 : i)).filter(i => i >= 0); S.tl = null; }
    el.classList.toggle('nar', S.L.nar); $$('[data-n]', el).forEach(b => { const p = S.L.pt[b.dataset.n]; if (p) { b.style.left = p.p[0].toFixed(1) + 'px'; b.style.top = p.p[1].toFixed(1) + 'px'; } });
    if (o.view) { if (S.wk > o.last) S.wk = undefined; S.week(S.wk ?? o.last); if (S.wk === o.last) S.out.textContent = S.out.dataset.d; } else { o.items.forEach(k => { const old = S.to[k.id]; if (!first && old !== undefined && k.f > old) { S.fl[k.id] = 0; const p = S.L.pt[k.id].p; if (k.f === 1 && !still()) { S.rip.push({ x: p[0], y: p[1], t: performance.now() + 650, m: 17 }); setTimeout(() => S.L.pt[k.id] && spark(S, k.id, 9), 650); } } S.to[k.id] = k.f; }); if (!S.drag) { S.hT = o.h; S.uT = uOf(o.h); } S.mark(); }
    kick(el);
  };
  P.sceneWeek = w => $$('[data-scene=weeks]').forEach(el => { const S = el._S; if (S && S.week) { S.week(w, true); if (w === null && (S.wk === undefined || S.wk === S.o.last)) S.out.textContent = S.out.dataset.d; } });
  P.sceneNow = () => $$('[data-scene=weeks]').forEach(el => { const S = el._S; if (S) { S.week(S.o.last); S.out.textContent = S.out.dataset.d; } });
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
    cv.addEventListener('pointermove', e => { const M = P._relief, [r, w] = spot(e), R = M.rows[r]; if (!R || !M.weeks[w]) return; dot.style.left = ((w + .5) / nW) * 100 + '%'; dot.style.top = ((r + .5) / nR) * 100 + '%'; dot.hidden = false; out.textContent = M.say(R, w); if (w !== el._w) P.sceneWeek((el._w = w)); }); cv.addEventListener('pointerleave', () => { dot.hidden = true; out.textContent = out.dataset.d; el._w = null; P.sceneWeek(null); });
    cv.addEventListener('click', e => { const [, w] = spot(e); if (P._relief.weeks[w]) P.jump({ v: 'calendar', d: P._relief.weeks[w], f: '.daycard' }); });
  };

  /* monta los dibujos de la vista */
  P.snowMount = root => $$('[data-scene],[data-relief]', root || document).forEach(el => { const run = () => (el.dataset.scene ? scene(el) : relief(el)); if (!el._ro) { let w = 0, h = 0; el._ro = new ResizeObserver(() => { if (el.clientWidth !== w || el.clientHeight !== h) { w = el.clientWidth; h = el.clientHeight; run(); } }); el._ro.observe(el); w = el.clientWidth; h = el.clientHeight; } run(); });
})();
