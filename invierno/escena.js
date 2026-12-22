/* Invierno: el árbol del día (una red con curvas de nivel) y el mapa de relieve de los últimos meses. */
(function () {
  const P = window.P, TAU = Math.PI * 2, $$ = P.$$;
  const PAL = {
    dawn: { sky: ['#c3d6d9', '#e6e4d8', '#f3caa6'], glow: '255,206,150', sun: '#fff3dc', snow: ['#f4eae0', '#a9c4c8'], ln: '31,75,85', wood: '#4b3022', lit: '#cf6f1e' },
    day: { sky: ['#cfe0dc', '#e3ebe1', '#f3ecd6'], glow: '255,240,196', sun: '#fffdf2', snow: ['#fbf8ef', '#bcd2d3'], ln: '31,75,85', wood: '#50382a', lit: '#d07420' },
    dusk: { sky: ['#bccfca', '#e5dec5', '#f3b679'], glow: '255,178,92', sun: '#ffedc4', snow: ['#f1d0ac', '#7fa6ab'], ln: '27,62,71', wood: '#3e261b', lit: '#cc6416' },
    night: { sky: ['#0f2a33', '#173a45', '#24525d'], glow: '190,220,216', sun: '#eef3e6', snow: ['#3d6d77', '#163c46'], ln: '196,222,216', wood: '#a9c0bd', lit: '#f0a850' }
  };
  P.lightNow = h => { if (h === undefined) h = new Date().getHours() + new Date().getMinutes() / 60; return h < 6.5 || h >= 19 ? 'night' : h < 9.5 ? 'dawn' : h < 15.5 ? 'day' : 'dusk'; };
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), hx = (c, a) => `rgba(${rgb(c).join(',')},${a})`, ease = u => 1 - (1 - u) ** 3;
  const bez = (a, b, c, d, n) => Array.from({ length: n }, (_, i) => { const u = (i + 1) / n, v = 1 - u; return [0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]); });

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

  /* ---------- el árbol ---------- */
  /* áreas abiertas en abanico y cada cosa junto a la suya; se separan hasta que ningún nombre se pisa */
  const place = (G, W, H) => {
    const nar = W < 620, cx = W / 2, gy = H * .87, ty = H * .64, A0 = -Math.PI * .985, AR = Math.PI * .97, big = [...G].sort((a, b) => b.kids.length - a.kids.length), ord = []; big.forEach((h, i) => (i % 2 ? ord.push(h) : ord.unshift(h)));
    const wt = ord.map(h => 1.1 + h.kids.length), tot = wt.reduce((a, b) => a + b, 0), B = []; let ac = A0;
    ord.forEach((h, q) => {
      const an = (wt[q] / tot) * AR, m = ac + an / 2; h.p = [cx + Math.cos(m) * W * (nar ? .27 : .2), ty + Math.sin(m) * H * .27 - 14]; B.push({ o: h, w: nar ? 74 : 92, h: 34, dy: 0 });
      h.kids.forEach((k, i) => { const z = ac + an * ((i + .5) / h.kids.length), f = i % 2 ? .35 : .45; k.p = [cx + Math.cos(z) * W * (nar ? f + .02 : f), ty + Math.sin(z) * H * (f + .13) - 8]; k.r = nar ? 14 : 15; B.push({ o: k, w: nar ? 38 : Math.min(112, Math.max(52, k.n.length * 6.4 + 8)), h: nar ? 38 : k.n.length > 17 ? 68 : 54, dy: nar ? 0 : k.n.length > 17 ? 17 : 11 }); }); ac += an;
    });
    B.forEach(b => (b.t = [...b.o.p]));
    for (let it = 0; it < 360; it++) {
      B.forEach(b => { b.o.p[0] += (b.t[0] - b.o.p[0]) * .012; b.o.p[1] += (b.t[1] - b.o.p[1]) * .012; });
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], p = a.o.p, r = b.o.p, ox = (a.w + b.w) / 2 + 5 - Math.abs(p[0] - r[0]), oy = (a.h + b.h) / 2 + 3 - Math.abs(p[1] + a.dy - r[1] - b.dy); if (ox <= 0 || oy <= 0) continue; if (ox < oy * 1.5) { const s = (p[0] < r[0] ? -1 : 1) * ox * .27; p[0] += s; r[0] -= s; } else { const s = (p[1] < r[1] ? -1 : 1) * oy * .27; p[1] += s; r[1] -= s; } }
      B.forEach(b => { const p = b.o.p; p[0] = P.clamp(p[0], b.w / 2 + 6, W - b.w / 2 - 6); p[1] = P.clamp(p[1], 24, gy - b.h + 4); if (p[1] > ty - 24 && Math.abs(p[0] - cx) < b.w / 2 + 26) p[0] = cx + (p[0] < cx ? -1 : 1) * (b.w / 2 + 26); });
    }
    /* cada rama es un hilo que va de la raíz a su punto; juntos forman el tronco */
    const L = G.flatMap(h => h.kids.map(k => ({ h, k }))).sort((a, b) => Math.atan2(a.k.p[0] - cx, ty + 60 - a.k.p[1]) - Math.atan2(b.k.p[0] - cx, ty + 60 - b.k.p[1])), sp = Math.min(3, (nar ? 26 : 40) / Math.max(1, L.length)), rnd = P.rng(5);
    L.forEach(({ h, k }, i) => {
      const o = (i - (L.length - 1) / 2) * sp, b = [cx + o * 1.5, gy], q = [h.p[0] + o * .22, h.p[1]], dx = q[0] - cx, up = [cx + o, ty + 6]; k.o = o; k.pt = [b, ...bez(b, [cx + o * .9, gy - (gy - ty) * .5], up, [cx + o + dx * .2, ty + (q[1] - ty) * .24], 12), ...bez([cx + o + dx * .2, ty + (q[1] - ty) * .24], [cx + o + dx * .45, ty + (q[1] - ty) * .5], [q[0] - dx * .22, q[1] + 12], q, 14)];
      const e = k.p, a = Math.atan2(e[1] - q[1], e[0] - q[0]), l = Math.hypot(e[1] - q[1], e[0] - q[0]); k.pt.push(...bez(q, [q[0] + dx * .12, q[1] - l * .12], [e[0] - Math.cos(a) * l * .3 - 4, e[1] - Math.sin(a) * l * .3 + 6], e, 12));
      /* ramitas que salen del punto */
      k.tw = []; const go = (x, y, len, an, d) => { const X = x + Math.cos(an) * len, Y = y + Math.sin(an) * len; k.tw.push([x, y, X, Y, d]); if (d) [-.42, .38].forEach(z => go(X, Y, len * .74, an + z + (rnd() - .5) * .3, d - 1)); }; const u = Math.atan2(e[1] - ty, (e[0] - cx) * .8); [-.62, 0, .6].forEach(z => go(e[0] + Math.cos(u + z) * k.r, e[1] + Math.sin(u + z) * k.r, nar ? 7 : 10, u + z, 3));
    });
    return { L, cx, gy, ty, nar };
  };
  const back = (W, H, o, X) => {
    const c0 = document.createElement('canvas'), c = fit(c0, W, H), L = PAL[o.light], { cx, gy, ty } = X, g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, L.sky[0]); g.addColorStop(.6, L.sky[1]); g.addColorStop(1, L.sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const sx = W * (.1 + .8 * o.sun), sy = ty + 20 - H * .44 * o.alt, R = Math.max(W * .3, H * .6), q = c.createRadialGradient(sx, sy, 0, sx, sy, R); q.addColorStop(0, `rgba(${L.glow},.9)`); q.addColorStop(.4, `rgba(${L.glow},.2)`); q.addColorStop(1, `rgba(${L.glow},0)`); c.fillStyle = q; c.fillRect(0, 0, W, gy);
    /* el sol también es relieve: anillos que se abren */
    c.lineWidth = 1; [26, 60, 84, 112, 146, 186].forEach((r, i) => { c.strokeStyle = o.light === 'night' ? `rgba(238,243,230,${.3 - i * .045})` : `rgba(207,100,30,${.34 - i * .05})`; c.beginPath(); for (let a = 0; a <= 64; a++) { const z = (a / 64) * TAU, d = r * (1 + .025 * i * Math.sin(z * 3 + i)); c[a ? 'lineTo' : 'moveTo'](sx + Math.cos(z) * d, sy + Math.sin(z) * d); } c.stroke(); }); c.fillStyle = L.sun; c.beginPath(); c.arc(sx, sy, 15, 0, TAU); c.fill();
    /* lomas y suelo, solo con líneas de altura */
    for (let j = 0; j < 7; j++) { c.beginPath(); for (let x = 0; x <= W; x += 8) { const u = x / W; c[x ? 'lineTo' : 'moveTo'](x, gy - 4 - H * (.105 - j * .015) * (.5 + .34 * Math.sin(u * 5.2 + .7) + .2 * Math.sin(u * 11 + 2)) - (6 - j)); } c.strokeStyle = `rgba(${L.ln},${.1 + j * .025})`; c.stroke(); }
    const n = c.createLinearGradient(0, gy, 0, H); n.addColorStop(0, L.snow[0]); n.addColorStop(1, L.snow[1]); const mound = (x, j) => gy + 2 + (j * 1.0) ** 1.42 * (H / 130) - 9 * Math.exp(-(((x - cx) / (70 + j * 34)) ** 2)) + Math.sin(x / (90 + j * 16) + j) * (1 + j * .35); c.fillStyle = n; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, mound(x, 0)); c.lineTo(W, H); c.fill();
    for (let j = 0; j < 9; j++) { c.beginPath(); for (let x = 0; x <= W; x += 8) c[x ? 'lineTo' : 'moveTo'](x, mound(x, j)); c.strokeStyle = `rgba(${L.ln},${.3 - j * .02})`; c.stroke(); }
    return { c0, sx, sy };
  };
  const drawTree = (el, S, grow) => {
    const { W, H, o, X, B } = S, c = fit(S.cv, W, H), L = PAL[o.light], st = 6, nx = Math.ceil(W / st) + 1, ny = Math.ceil(H / st) + 1; c.drawImage(B.c0, 0, 0, W, H);
    const v = k => (S.lit[k.id] ?? 0);
    /* relieve de la copa: las cosas hechas levantan montaña */
    const F = new Float32Array(nx * ny), Q = new Float32Array(nx * ny), O = new Uint8Array(nx * ny), src = (p, s, a, lit) => { const R = s * 2.3; for (let j = Math.max(0, Math.floor((p[1] - R) / st)); j <= Math.min(ny - 1, (p[1] + R) / st); j++) for (let i = Math.max(0, Math.floor((p[0] - R) / st)); i <= Math.min(nx - 1, (p[0] + R) / st); i++) { const dx = i * st - p[0], dy = j * st - p[1], an = Math.atan2(dy, dx), d = Math.hypot(dx, dy) / (s * (1 + .08 * Math.sin(an * 2 + s) + .06 * Math.sin(an * 3 + p[0]))), z = a * Math.exp(-d * d), q = j * nx + i; F[q] += z; if (z > Q[q]) { Q[q] = z; O[q] = lit; } } }, s = X.nar ? .7 : 1;
    o.hubs.forEach(h => src(h.p, 40 * s, .5 * grow, h.kids.length && h.kids.every(k => v(k) > .98) ? 1 : 0)); X.L.forEach(({ k }) => src(k.p, (34 + 8 * v(k)) * s, (.42 + .62 * v(k)) * grow, v(k) > .5 ? 1 : 0));
    X.L.forEach(({ k }) => { if (v(k) < .05) return; const g = c.createRadialGradient(k.p[0], k.p[1], 0, k.p[0], k.p[1], 62 * s); g.addColorStop(0, hx('#f3a23f', .42 * v(k))); g.addColorStop(1, hx('#f3a23f', 0)); c.fillStyle = g; c.fillRect(k.p[0] - 64, k.p[1] - 64, 128, 128); });
    [.12, .22, .34, .48, .64, .82, 1].forEach((lv, i) => { const a = [], b = []; contour(F, nx, ny, st, lv, (z, q) => (O[q] ? b : a).push(z)); c.lineWidth = i === 3 ? 1.3 : 1; c.strokeStyle = `rgba(${L.ln},${.16 + i * .04})`; strokeAll(c, a); c.strokeStyle = hx(L.lit, .34 + i * .07); strokeAll(c, b); });
    /* raíces, tronco y ramas: primero lo pendiente, encima lo encendido */
    c.lineCap = c.lineJoin = 'round'; const run = (pt, u) => { const n = (pt.length - 1) * u, m = Math.floor(n); c.beginPath(); c.moveTo(pt[0][0], pt[0][1]); for (let i = 1; i <= m; i++) c.lineTo(pt[i][0], pt[i][1]); if (m < pt.length - 1) { const f = n - m, a = pt[m], b = pt[m + 1]; c.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); } c.stroke(); };
    const roots = (k, u) => { c.beginPath(); const d = k.o || .6; c.moveTo(X.cx + d * 1.5, X.gy - 1); c.quadraticCurveTo(X.cx + d * 2.6, X.gy + H * .035, X.cx + d * 2.6 + Math.sign(d) * (14 + Math.abs(d) * 5) * u, X.gy + H * (.05 + .045 * Math.abs(Math.sin(d * 9)))); c.stroke(); };
    const w = X.nar ? 1.3 : 1.7; X.L.forEach(({ k }) => { c.strokeStyle = hx(L.wood, .78); c.lineWidth = w; run(k.pt, grow); c.strokeStyle = hx(L.wood, .3); c.lineWidth = 1; roots(k, grow); if (grow > .9) { c.lineWidth = .8; c.strokeStyle = hx(L.wood, .38 * (grow - .9) * 10); c.beginPath(); k.tw.forEach(t => { c.moveTo(t[0], t[1]); c.lineTo(t[2], t[3]); }); c.stroke(); } });
    X.L.forEach(({ k }) => { const u = v(k); if (u <= 0) return; c.strokeStyle = hx('#f6b25a', .35); c.lineWidth = w + 3; run(k.pt, Math.min(grow, u)); c.strokeStyle = L.lit; c.lineWidth = w + .5; run(k.pt, Math.min(grow, u)); c.lineWidth = 1; roots(k, grow); if (u > .98 && grow > .9) { c.beginPath(); k.tw.forEach(t => { c.moveTo(t[0], t[1]); c.lineTo(t[2], t[3]); }); c.stroke(); } });
    /* el anillo rojo del sol es el avance del día */
    c.lineWidth = 2.4; c.strokeStyle = '#d64828'; if (S.ring > 0) { c.beginPath(); c.arc(B.sx, B.sy, 42, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, S.ring) * grow); c.stroke(); } c.lineWidth = 1; c.strokeStyle = 'rgba(214,72,40,.3)'; c.beginPath(); c.arc(B.sx, B.sy, 42, 0, TAU); c.stroke();
  };
  const tree = el => {
    const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; const o = P._tree, key = [W, H, o.light, Math.round(o.sun * 60), o.hubs.map(h => h.n + h.kids.map(k => k.id + k.n.length).join()).join()].join('|'); let S = el._S; const first = !S;
    if (!S || S.key !== key) { const X = place(o.hubs, W, H); S = el._S = { key, W, H, o, X, B: back(W, H, o, X), cv: el.querySelector('canvas'), lit: S ? S.lit : {}, ring: S ? S.ring : 0 }; }
    else { const old = {}; S.o.hubs.forEach(h => { old[h.id] = h; h.kids.forEach(k => (old[k.id] = k)); }); o.hubs.forEach(h => { h.p = old[h.id].p; h.kids.forEach(k => Object.assign(k, { p: old[k.id].p, r: old[k.id].r, o: old[k.id].o, pt: old[k.id].pt, tw: old[k.id].tw })); }); S.o = o; S.X.L = o.hubs.flatMap(h => h.kids.map(k => ({ h, k }))); }
    el.classList.toggle('nar', S.X.nar); const pos = {}; o.hubs.forEach(h => { pos[h.id] = h.p; h.kids.forEach(k => (pos[k.id] = k.p)); }); $$('[data-n]', el).forEach(b => { const p = pos[b.dataset.n]; if (p) { b.style.left = p[0].toFixed(1) + 'px'; b.style.top = p[1].toFixed(1) + 'px'; } });
    const to = {}, from = { ...S.lit }, r0 = S.ring; o.hubs.forEach(h => h.kids.forEach(k => (to[k.id] = k.f))); const same = !first && Object.keys(to).every(i => (from[i] ?? 0) === to[i]) && r0 === o.ring; cancelAnimationFrame(S.raf); clearTimeout(S.to);
    const end = () => { S.lit = to; S.ring = o.ring; S.grown = 1; drawTree(el, S, 1); }; if (same || P.calm() || document.hidden) return end();
    const t0 = performance.now(), D = first ? 1700 : 900, f = now => { if (!el.isConnected) return; const u = P.clamp((now - t0) / D, 0, 1), g = first ? ease(Math.min(1, u * 1.5)) : 1, l = first ? ease(P.clamp(u * 1.6 - .6, 0, 1)) : ease(u); S.lit = {}; for (const i in to) S.lit[i] = (from[i] ?? 0) + (to[i] - (from[i] ?? 0)) * l; S.ring = r0 + (o.ring - r0) * l; drawTree(el, S, g); if (u < 1) S.raf = requestAnimationFrame(f); else { clearTimeout(S.to); end(); } }; f(t0); S.to = setTimeout(() => { cancelAnimationFrame(S.raf); if (el.isConnected) end(); }, D + 400);
  };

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
  P.snowMount = root => $$('[data-topo],[data-relief]', root || document).forEach(el => { const run = () => (el.hasAttribute('data-topo') ? tree(el) : relief(el)); if (!el._ro) { let w = 0, h = 0; el._ro = new ResizeObserver(() => { if (el.clientWidth !== w || el.clientHeight !== h) { w = el.clientWidth; h = el.clientHeight; run(); } }); el._ro.observe(el); w = el.clientWidth; h = el.clientHeight; } run(); });
})();
