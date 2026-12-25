/* La ciudad del año: 53 semanas de bloques sobre un planeta. Cada día es un edificio y su altura, lo que hiciste ese día.
   Proyección propia sobre un lienzo 2D, sin librerías. Se gira arrastrando y cada día se abre al pulsarlo. */
(function () {
  const P = window.P, A = P.actions, L = (a, b) => (P.lang === 'es' ? a : b), R = 62, NW = 53, c01 = v => Math.max(0, Math.min(1, v)), ease = q => 1 - (1 - q) ** 4, io = q => (q < .5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2);
  const sum = a => a.reduce((x, y) => x + (+y || 0), 0);

  /* ---------- qué mide ---------- */
  const outs = d => P.cached('ecout' + d, () => sum(P.S.money.filter(x => x.type === 'out' && x.date === d).map(x => x.amount)));
  const mins = d => P.cached('ecmin' + d, () => sum(P.S.workouts.filter(w => w.date === d).map(w => +w.mins || 45)));
  const wk = n => { const m = P.add(P.monday(P.today()), n * 7); return Array.from({ length: 7 }, (_, i) => P.add(m, i)).filter(d => d <= P.today()); }, pct = v => Math.round(v * 100) + '%';
  /* la semana pasada se compara hasta el mismo día, para que las dos midan lo mismo */
  const cmp = f => { const a = wk(0), b = wk(-1).slice(0, a.length); return [f(a), f(b)]; }, sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  const MX = P.ciudadMetricas = {
    hab: { n: () => L('Hábitos', 'Habits'), v: d => (P.S.log[d] || d === P.today() ? P.dayPct(d) : null), s: (d, v) => pct(v), big: () => [Math.round(P.dayPct(P.today()) * 100), '%'], cap: () => L('de los hábitos de hoy', 'of today’s habits'),
      sub: () => { const [a, b] = cmp(D => P.avg(D.map(P.dayPct)) || 0), q = Math.round((a - b) * 100); return L(`${pct(a)} esta semana, ${q ? sgn(q) + ' puntos' : 'igual'} frente a la pasada`, `${pct(a)} this week, ${q ? sgn(q) + ' points' : 'same'} vs last week`); }, go: ['habits'] },
    mood: { n: () => L('Ánimo', 'Mood'), v: d => (P.S.mood[d] ? .12 + .88 * (P.S.mood[d] - 1) / 4 : null), full: v => v > .99, s: d => P.S.mood[d] + '/5', big: () => { const V = wk(0).map(d => P.S.mood[d]).filter(Boolean); return V.length ? [P.num(P.avg(V)), '/5'] : ['–', '']; }, cap: () => L('de ánimo medio esta semana', 'average mood this week'),
      sub: () => { const n = Object.keys(P.S.mood).filter(d => d.startsWith(P.today().slice(0, 4))).length; return L(`${n} días apuntados este año`, `${n} days logged this year`); }, go: ['wellbeing'] },
    gym: { n: () => 'Gym', v: d => (mins(d) ? c01(.25 + mins(d) / 95) : P.S.workouts.some(w => w.date < d) ? 0 : null), full: v => v > .9, s: d => (mins(d) ? mins(d) + ' min' : L('Descanso', 'Rest')), big: () => [sum(wk(0).map(mins)), 'min'], cap: () => L('de entreno esta semana', 'of training this week'),
      sub: () => { const [a, b] = cmp(D => sum(D.map(mins))), q = a - b; return q ? L(`${sgn(q)} min frente a la semana pasada`, `${sgn(q)} min vs last week`) : L('Igual que la semana pasada', 'Same as last week'); }, go: ['gym'] },
    out: { n: () => L('Gastos', 'Spending'), v: d => { const M = P.cached('ecmx', () => { const o = P.S.money.filter(x => x.type === 'out').map(x => x.amount).sort((a, b) => a - b); return o.length ? Math.max(1, o[Math.floor(o.length * .93)]) : 0; }); return !M ? null : outs(d) ? c01(.08 + outs(d) / M) : P.S.money.some(x => x.date < d) ? 0 : null; }, full: () => false, s: d => (outs(d) ? P.cash(outs(d)) : L('Sin gastos', 'No spending')), big: () => { const m = P.today().slice(0, 7), n = sum(P.S.money.filter(x => x.type === 'out' && x.date.startsWith(m)).map(x => x.amount)); return [P.cash(Math.round(n)), '']; }, cap: () => L('gastados este mes', 'spent this month'),
      sub: () => { const T = P.today(), m = T.slice(0, 7), D = P.add(m + '-01', -1), pm = D.slice(0, 7), t = +T.slice(8), f = (k, c) => sum(P.S.money.filter(x => x.type === 'out' && x.date.startsWith(k) && +x.date.slice(8) <= c).map(x => x.amount)), q = Math.round(f(m, 31) - f(pm, t)); return q ? L(`${P.cash(Math.abs(q))} ${q > 0 ? 'más' : 'menos'} que el mes pasado a estas alturas`, `${P.cash(Math.abs(q))} ${q > 0 ? 'more' : 'less'} than this point last month`) : ''; }, go: ['money'] }
  };
  P.ciudadM = () => { const k = ((P.S.settings.look || {}).eclipse || {}).ciudad; return MX[k] ? k : 'hab'; };
  A.cdM = (e, d) => { P.S.settings.look = P.S.settings.look || {}; const o = (P.S.settings.look.eclipse = P.S.settings.look.eclipse || {}); if (o.ciudad === d.v) return; o.ciudad = d.v; if (P.save) P.save(); P.draw(); };

  /* ---------- geometría ---------- */
  const sph = (x, z) => { const r = Math.hypot(x, z) || 1e-6, a = r / R; return { ux: (x / r) * Math.sin(a), uy: Math.cos(a), uz: (z / r) * Math.sin(a) }; }, at = (q, h) => [q.ux * (R + h), q.uy * (R + h) - R, q.uz * (R + h)];
  let DOTS = null; const dots = st => { if (DOTS && DOTS.st === st) return DOTS; const o = []; for (let r = st; r < R * 1.62; r += st) { const c = Math.sin(r / R) * R * 2 * Math.PI, n = Math.max(6, Math.round(c / st)); for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + r, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < NW / 2 + 1 && Math.abs(z) < 4.6) continue; const q = sph(x, z); o.push(q.ux * R, q.uy * R - R, q.uz * R, q.ux, q.uy, q.uz); } } DOTS = new Float32Array(o); DOTS.st = st; return DOTS; };
  const CELLS = Array.from({ length: NW * 7 }, (_, i) => { const w = Math.floor(i / 7), d = i % 7, x = w - (NW - 1) / 2, z = 3 - d, b = .38; return { i, x, z, c: sph(x, z), q: [sph(x - b, z - b), sph(x + b, z - b), sph(x + b, z + b), sph(x - b, z + b)], h: 0, to: 0, f: 0 }; });

  let G = null; /* la ciudad que hay ahora en pantalla */
  P.ciudad = cv => {
    if (!cv) { if (G) G.stop(); G = null; return; }
    if (G && G.cv === cv) { G.data(); return; }
    if (G) G.stop();
    const c = cv.getContext('2d'), box = cv.parentElement, lab = box.querySelector('.cdl'), S = { cv, yaw: .58, pit: .26, hov: -1, key: -1, t0: performance.now(), on: true, dead: false, drag: null };
    const first = !P._cdVisto; P._cdVisto = 1; let W = 0, H = 0, D = 1, fx = 0, days = [], T = '', last = 0, order = [], raf = 0, moved = 0, light = [];
    const mob = () => innerWidth < 761;
    const acc = () => { const v = getComputedStyle(document.body).getPropertyValue('--acc').trim(), m = /^#([0-9a-f]{6})$/i.exec(v); return m ? [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)) : [255, 176, 46]; }; let AC = acc();
    const size = () => { const b = cv.getBoundingClientRect(); if (!b.width) return; D = Math.min(1.5, devicePixelRatio || 1); W = cv.offsetWidth; H = cv.offsetHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); };
    S.data = () => {
      const m = MX[P.ciudadM()], s = P.add(P.monday(P.today()), -(NW - 1) * 7), k = P.ciudadM(), sw = S.k && S.k !== k; S.k = k; T = P.today(); AC = acc(); days = CELLS.map((q, i) => P.add(s, i)); let a = -1;
      CELLS.forEach((q, i) => { const d = days[i], v = d > T ? null : m.v(d); q.d = d; q.fut = d > T; q.no = v === null; q.v = v || 0; q.full = v !== null && (m.full ? m.full(v) : v >= .995); q.to = v === null ? 0 : .07 + v * 3.5; q.today = d === T; q.del = sw ? (1 - q.i / CELLS.length) * 500 : 0; q.sw = performance.now(); if (v !== null && a < 0) a = i; });
      /* con pocos días apuntados la cámara se acerca a ellos */
      const w0 = a < 0 ? NW - 8 : Math.floor(a / 7), n = Math.max(20, NW - w0); S.fx = (NW - 1) / 2 - n / 2; S.n = n; wake();
    };
    const cam = now => {
      const q = S.calm ? 1 : c01((now - S.t0) / (first ? 2600 : 1100)), e = io(q), far = first ? 330 : 78, near = (mob() ? 34 : 43) * (S.n / NW) ** .55 + (mob() ? 6 : 3), dist = far * (near / far) ** e, idle = S.calm || S.drag ? 0 : Math.sin(now / 9000) * .05, y = S.yaw + (first ? (1 - e) * 1.5 : (1 - e) * .25) + idle, p = S.pit + (1 - e) * (first ? .5 : .12);
      const tx = S.fx * e + (mob() ? 14 : 13) * (S.n / NW), t = at(sph(tx, 0), 0), cp = Math.cos(p), C = [t[0] + dist * Math.sin(y) * cp, t[1] + dist * Math.sin(p), t[2] - dist * Math.cos(y) * cp];
      const F = [t[0] - C[0], t[1] - C[1], t[2] - C[2]].map(v => v / dist), rl = Math.hypot(F[0], F[2]), X = [-F[2] / rl, 0, F[0] / rl].map(v => -v), U = [F[1] * X[2] - F[2] * X[1], F[2] * X[0] - F[0] * X[2], F[0] * X[1] - F[1] * X[0]]; if (U[1] < 0) { U[0] *= -1; U[1] *= -1; U[2] *= -1; }
      return { C, F, X, U, f: Math.max(W * .62, 560), cx: W * (mob() ? .5 : .57), cy: H * (mob() ? .665 : .5), q: e, dist };
    };
    const proj = (K, p) => { const x = p[0] - K.C[0], y = p[1] - K.C[1], z = p[2] - K.C[2], d = x * K.F[0] + y * K.F[1] + z * K.F[2]; if (d < .6) return null; const s = K.f / d; return [K.cx + (x * K.X[0] + y * K.X[1] + z * K.X[2]) * s, K.cy - (x * K.U[0] + y * K.U[1] + z * K.U[2]) * s, d]; };
    const poly = P0 => { c.beginPath(); P0.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };

    const frame = now => {
      raf = 0; if (S.dead) return; if (!cv.isConnected) return S.stop(); S.calm = P.calm(); const live = S.drag || now - S.t0 < 2800 || moved > now - 900; if (!live && now - last < 33) return next(); const dt = Math.min(60, now - last); last = now;
      if (cv.offsetWidth !== W || cv.offsetHeight !== H) size(); if (!W) return next();
      if (!S.drag && S.vel && Math.abs(S.vel) > .0004) { S.yaw += S.vel; S.vel *= .93; S.yaw = Math.max(-.95, Math.min(1.15, S.yaw)); }
      const K = cam(now); c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);

      /* el planeta: su borde es la silueta de la esfera vista desde la cámara */
      const O = [0, -R, 0], v = [K.C[0], K.C[1] + R, K.C[2]], d0 = Math.hypot(...v), n = v.map(a => a / d0), cd = (R * R) / d0, cr = R * Math.sqrt(1 - (R * R) / (d0 * d0)), u = [-n[2], 0, n[0]], ul = Math.hypot(...u) || 1; u.forEach((_, i) => (u[i] /= ul)); const w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], lim = [];
      for (let i = 0; i < 160; i++) { const a = (i / 160) * 6.2832, p = proj(K, [0, 1, 2].map(j => O[j] + n[j] * cd + cr * (u[j] * Math.cos(a) + w[j] * Math.sin(a)))); lim.push(p && Math.abs(p[0]) < W * 6 && Math.abs(p[1]) < H * 14 ? p : null); }
      let k0 = lim.findIndex((p, i) => p && !lim[(i + 159) % 160]); const whole = k0 < 0 && lim[0]; if (whole) k0 = 0; const arc = []; if (k0 >= 0) for (let i = 0; i < 160; i++) { const p = lim[(k0 + i) % 160]; if (!p) break; arc.push(p); }
      if (arc.length > 2) {
        const top = Math.min(...arc.map(p => p[1])), tp = arc.find(p => p[1] === top); c.beginPath(); arc.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (!whole) { const a = arc[arc.length - 1], b = arc[0]; c.lineTo(a[0], H * 15); c.lineTo(b[0], H * 15); } c.closePath();
        c.save(); c.shadowColor = `rgba(${AC},.5)`; c.shadowBlur = 46 * D; c.fillStyle = '#0b0b0d'; c.fill(); c.restore();
        const g = c.createLinearGradient(0, top, 0, top + Math.max(120, H * .7)); g.addColorStop(0, '#1b1b1f'); g.addColorStop(.35, '#101013'); g.addColorStop(1, '#0a0a0b'); c.fillStyle = g; c.fill();
        const rg = c.createLinearGradient(tp[0] - W * .55, 0, tp[0] + W * .55, 0); rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(.32, 'rgba(255,255,255,.34)'); rg.addColorStop(.52, `rgba(${AC.map(a => Math.round(a * .4 + 153))},.95)`); rg.addColorStop(.72, 'rgba(255,255,255,.3)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = rg; c.lineWidth = 1.4; c.beginPath(); arc.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (whole) c.closePath(); c.stroke();
      }
      /* puntos del suelo */
      const Q = dots(mob() ? 3.4 : 2.3); for (let i = 0; i < Q.length; i += 6) { const x = Q[i] - K.C[0], y = Q[i + 1] - K.C[1], z = Q[i + 2] - K.C[2]; if (x * Q[i + 3] + y * Q[i + 4] + z * Q[i + 5] > 0) continue; const e = x * K.F[0] + y * K.F[1] + z * K.F[2]; if (e < 1) continue; const s = K.f / e, X = K.cx + (x * K.X[0] + z * K.X[2]) * s, Y = K.cy - (x * K.U[0] + y * K.U[1] + z * K.U[2]) * s; if (X < -4 || X > W + 4 || Y < -4 || Y > H + 4) continue; const r = Math.max(.7, Math.min(2, s * .05)); c.globalAlpha = .1 + .3 * c01(1 - e / (K.dist * 2.6)); c.fillStyle = '#fff'; c.fillRect(X - r / 2, Y - r / 2, r, r); } c.globalAlpha = 1;

      /* edificios, del fondo al frente */
      const grow = first ? 900 : 200, B = []; CELLS.forEach(q => { const st = grow + (q.x + NW / 2) * (first ? 16 : 7) + (3 - q.z) * 14, g = S.calm ? 1 : ease(c01((now - S.t0 - st) / 900)); if (now - q.sw > q.del) q.h += (q.to - q.h) * (S.calm ? 1 : 1 - Math.exp(-dt / 160)); q.f += ((S.hov === q.i ? 1 : 0) - q.f) * (S.calm ? 1 : .25); const x = q.c.ux * R - K.C[0], y = q.c.uy * R - R - K.C[1], z = q.c.uz * R - K.C[2]; if (x * q.c.ux + y * q.c.uy + z * q.c.uz > 0) return; q.z0 = x * K.F[0] + y * K.F[1] + z * K.F[2]; q.hh = q.h * g; B.push(q); }); B.sort((a, b) => b.z0 - a.z0); order = B;
      let td = null;
      B.forEach(q => {
        const b = q.q.map(e => proj(K, at(e, 0))); if (b.some(p => !p)) { q.p = null; return; } const xs = b.map(p => p[0]); if (Math.max(...xs) < -40 || Math.min(...xs) > W + 40) { q.p = null; return; }
        const fog = c01((q.z0 - K.dist * .8) / (K.dist * 1.5)) * .8, sh = 1 - fog; c.globalAlpha = c01(K.q * 1.6 - .3);
        if (q.fut || q.no || q.hh < .02) { poly(b); q.p = b; c.fillStyle = `rgba(255,255,255,${q.fut ? .025 : .05 + q.f * .4})`; c.fill(); if (!q.fut) { c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = .6; c.stroke(); } if (q.today) td = [q, b, b]; return; }
        const t = q.q.map(e => proj(K, at(e, q.hh))); if (t.some(p => !p)) return; q.p = t; q.b = b;
        const lit = q.today ? AC : q.full ? [246, 246, 248] : [1, 1, 1].map((_, i) => Math.round((i > 1 ? 46 : 42) + 178 * q.v ** 2.4)), hi = lit.map(a => Math.min(255, a + q.f * 70)), rgb = (m, k) => `rgb(${m.map(a => Math.round(a * k * sh + 13 * fog))})`;
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, ar = (b[j][0] - b[i][0]) * (t[i][1] - b[i][1]) - (b[j][1] - b[i][1]) * (t[i][0] - b[i][0]); if (ar > 0) continue; const s = i === 0 || i === 2 ? .74 : .42, F4 = [b[i], b[j], t[j], t[i]]; poly(F4); const hgt = Math.abs(b[i][1] - t[i][1]); if (hgt > 7) { const g = c.createLinearGradient(0, Math.min(t[i][1], t[j][1]), 0, Math.max(b[i][1], b[j][1])); g.addColorStop(0, rgb(hi, s)); g.addColorStop(1, q.today ? rgb(hi, s * .5) : rgb([hi[0] * .16 + 8, hi[1] * .16 + 8, hi[2] * .16 + 10], 1)); c.fillStyle = g; } else c.fillStyle = rgb(hi, s * .8); c.fill(); }
        poly(t); c.fillStyle = rgb(hi, 1); c.fill(); if (q.today) td = [q, t, b];
      }); c.globalAlpha = 1;
      /* luces que recorren las calles */
      if (!S.calm && K.q > .9) { if (!light.length) light = Array.from({ length: mob() ? 5 : 12 }, (_, i) => ({ z: (i % 6) - 2.5, x: ((i * 37) % NW) - NW / 2, v: (i % 2 ? 1 : -1) * (.0014 + (i % 5) * .0004) })); light.forEach(l => { l.x += l.v * dt; if (l.x > NW / 2) l.x = -NW / 2; if (l.x < -NW / 2) l.x = NW / 2; const a = proj(K, at(sph(l.x, l.z), .05)), b = proj(K, at(sph(l.x - Math.sign(l.v) * 1.1, l.z), .05)); if (!a || !b) return; const g = c.createLinearGradient(b[0], b[1], a[0], a[1]); g.addColorStop(0, `rgba(${AC},0)`); g.addColorStop(1, `rgba(${AC},.75)`); c.strokeStyle = g; c.lineWidth = Math.max(.8, (K.f / a[2]) * .05); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.stroke(); }); }
      /* hoy: un haz que sale del edificio */
      if (td && K.q > .5) { const [q, t] = td, X = (t[0][0] + t[2][0]) / 2, Y = (t[0][1] + t[2][1]) / 2, w1 = Math.abs(t[0][0] - t[2][0]) * .5 + 2, pu = S.calm ? .8 : .72 + .2 * Math.sin(now / 1400), a = (K.q - .5) * 2, hg = Math.min(Y, H * .62); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, Y, 0, Y - hg); g.addColorStop(0, `rgba(${AC},${.55 * pu * a})`); g.addColorStop(1, `rgba(${AC},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(X - w1, Y); c.lineTo(X + w1, Y); c.lineTo(X + w1 * 1.7, Y - hg); c.lineTo(X - w1 * 1.7, Y - hg); c.closePath(); c.fill(); const r = c.createRadialGradient(X, Y, 0, X, Y, w1 * 7); r.addColorStop(0, `rgba(${AC},${.22 * pu * a})`); r.addColorStop(1, `rgba(${AC},0)`); c.fillStyle = r; c.beginPath(); c.arc(X, Y, w1 * 7, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; }
      /* meses, escritos en el borde */
      c.font = `500 12px ${getComputedStyle(cv).fontFamily}`; c.textAlign = 'center'; let lx = 1e9; if (K.q > .85) for (let i = NW - 1; i >= 0; i--) { const d = days[i * 7]; if (!d || !(+d.slice(8) <= 7)) continue; const p = proj(K, at(sph(i - (NW - 1) / 2, -4.6), 0)); if (!p || p[0] < 30 || p[0] > W - 20 || Math.abs(p[0] - lx) < 40 || (p[0] < 300 && !mob())) continue; lx = p[0]; c.globalAlpha = (1 - c01((p[2] - K.dist * .7) / (K.dist * 1.5)) * .75) * c01((K.q - .85) * 7); c.fillStyle = '#a1a1aa'; c.fillText(P.fmt(d, { month: 'short' }).replace('.', ''), p[0], p[1] + 10); } c.globalAlpha = 1;
      /* etiqueta del día señalado */
      if (lab) { const q = S.hov >= 0 && CELLS[S.hov]; if (q && q.p) { const x = (q.p[0][0] + q.p[2][0]) / 2, y = Math.min(...q.p.map(p => p[1])), lw = lab.offsetWidth; lab.style.transform = `translate(${Math.max(cv.offsetLeft + 104, Math.min(cv.offsetLeft + W - lw - 40, x - lw / 2 + cv.offsetLeft))}px,${Math.max(4, y - 58)}px)`; lab.classList.add('on'); } else lab.classList.remove('on'); }
      const still = S.calm && CELLS.every(q => Math.abs(q.h - q.to) < .01) && !S.drag; if (!still) next();
    };
    const next = () => { if (!raf && !S.dead && S.on && !document.hidden) raf = requestAnimationFrame(frame); }, wake = () => { moved = performance.now(); next(); };
    const inside = (Q, x, y) => { let r = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > y) !== (Q[j][1] > y) && x < ((Q[j][0] - Q[i][0]) * (y - Q[i][1])) / (Q[j][1] - Q[i][1]) + Q[i][0]) r = !r; return r; };
    const pick = (x, y) => { for (let i = order.length - 1; i >= 0; i--) { const q = order[i]; if (!q.p || q.fut) continue; if (inside(q.p, x, y)) return q.i; if (q.b && !q.no && q.hh > .02) for (let a = 0; a < 4; a++) { const b = (a + 1) % 4; if (inside([q.b[a], q.b[b], q.p[b], q.p[a]], x, y)) return q.i; } } return -1; };
    const say = i => { if (i === S.hov) return; S.hov = i; cv.style.cursor = i >= 0 ? 'pointer' : 'grab'; const q = CELLS[i]; if (q && lab) lab.innerHTML = `<b>${P.esc(P.fmt(q.d, { weekday: 'short', day: 'numeric', month: 'short' }))}</b><span class="tn">${q.no ? L('Sin apuntar', 'Nothing logged') : P.esc(MX[S.k].s(q.d, q.v))}</span>`; wake(); };
    const pos = e => { const b = cv.getBoundingClientRect(), z = b.width / cv.offsetWidth || 1; return [(e.clientX - b.left) / z, (e.clientY - b.top) / z]; };
    cv.addEventListener('pointerdown', e => { if (e.button) return; S.drag = { x: e.clientX, y: e.clientY, yaw: S.yaw, pit: S.pit, m: 0, lx: e.clientX }; S.vel = 0; if (e.pointerType !== 'touch') cv.setPointerCapture(e.pointerId); wake(); });
    cv.addEventListener('pointermove', e => { const g = S.drag; if (g) { const dx = e.clientX - g.x; if (Math.abs(dx) + Math.abs(e.clientY - g.y) > 5) g.m = 1; if (g.m) { S.vel = -(e.clientX - g.lx) * .0016; g.lx = e.clientX; S.yaw = Math.max(-.95, Math.min(1.15, g.yaw - dx * .0032)); if (e.pointerType !== 'touch') S.pit = Math.max(.14, Math.min(.85, g.pit + (e.clientY - g.y) * .0026)); say(-1); cv.style.cursor = 'grabbing'; } return wake(); } if (e.pointerType !== 'touch') say(pick(...pos(e))); });
    const up = e => { const g = S.drag; S.drag = null; if (!g) return; cv.style.cursor = 'grab'; if (e.type === 'pointerup' && !g.m) { const i = pick(...pos(e)); if (i >= 0) { say(i); A.dayo(cv, { d: CELLS[i].d }); } } wake(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { if (!S.drag) say(-1); });
    cv.addEventListener('keydown', e => { const s = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key], n = CELLS.findIndex(q => q.today); if (s) { e.preventDefault(); say(Math.max(0, Math.min(n, (S.hov < 0 ? n : S.hov + s)))); } else if ((e.key === 'Enter' || e.key === ' ') && S.hov >= 0) { e.preventDefault(); A.dayo(cv, { d: CELLS[S.hov].d }); } });
    cv.addEventListener('blur', () => say(-1));
    const ob = new IntersectionObserver(([e]) => { S.on = e.isIntersecting; if (S.on) next(); }); ob.observe(cv); const vis = () => next(); document.addEventListener('visibilitychange', vis); addEventListener('resize', wake);
    S.stop = () => { S.dead = true; cancelAnimationFrame(raf); ob.disconnect(); document.removeEventListener('visibilitychange', vis); removeEventListener('resize', wake); };
    S.pick = pick; S.cells = CELLS; G = P._cd = S; CELLS.forEach(q => { q.h = q.f = 0; }); size(); S.data(); if (P.calm()) CELLS.forEach(q => (q.h = q.to));
  };
})();
