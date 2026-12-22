/* Red de conexiones: todo lo que hay en el planner y qué va con qué, dibujado con curvas de nivel. */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions, L = (es, en) => (P.lang === 'es' ? es : en), q = s => '«' + s + '»';
  Object.assign(P.T, {
    nt_t: ['Tus conexiones', 'Your connections'], nt_s: ['Cada relieve es una parte de tu vida, más grande cuanto más peso tiene. Toca uno para ver con qué se une.', 'Each relief is a part of your life, larger the more it weighs. Tap one to see what it joins.'], nt_you: ['Tú', 'You'], nt_go: ['Ir a esta sección', 'Go to this section'], nt_all: ['Ver toda la red', 'See the whole network'],
    nt_clear: ['Las uniones más claras', 'The clearest links'], nt_none: ['Aún no hay uniones claras entre tus datos. Con unas semanas más de registros empezarán a aparecer.', 'No clear links between your data yet. After a few more weeks of tracking they will start to appear.'], nt_note: ['Que dos cosas vayan juntas no significa que una cause la otra.', 'Two things going together doesn’t mean one causes the other.'], nt_solid: ['Van juntas', 'Go together'], nt_dash: ['Van al revés', 'Go opposite ways'], nt_thin: ['Forma parte de', 'Belongs to']
  });
  const TAG = { friends: 'social', family: 'social', partner: 'social', workhard: 'work', sport: 'health', ill: 'health', badsleep: 'health', rest: 'health', alone: 'mind', outside: 'mind', screens: 'fun', travel: 'travel' };

  /* ---------- de los datos a la red ---------- */
  P.net = () => {
    const S = P.S, T = P.today(), ds = Array.from({ length: 120 }, (_, i) => P.add(T, i - 119)), AC = P.areaColor, VC = P.vitColor, N = [], E = [], by = {}, hub = {}, col = a => (a === 'fun' ? '#ffa8dc' : AC[a] || '#d3e9d8');
    const add = o => { if (P.onDark) o.c = P.onDark(o.c); N.push(o); by[o.id] = o; return o; }, edge = (a, b, k, x) => { if (by[a] && by[b] && a !== b && !E.some(e => (e.a === a && e.b === b) || (e.a === b && e.b === a))) E.push(Object.assign({ a, b, k }, x)); };
    add({ id: 'you', n: S.settings.name || t('nt_you'), w: 1, c: '#f3f6ec', kind: 0, go: P.link('profile', { f: '.pbody' }) });
    const H = a => { if (!hub[a]) { hub[a] = 1; add({ id: 'a_' + a, n: a === 'fun' ? t('nav_media') : t('s_' + a), w: .5, c: col(a), kind: 1, a, go: a === 'fun' ? P.link('media') : P.link('goals', { k: 'ga', val: S.goals.some(g => g.area === a) ? a : '' }) }); edge('you', 'a_' + a, 'in'); } return 'a_' + a; };
    const leaf = (id, n, a, w, go, f, c) => { const p = H(a); add({ id, n, w: P.clamp(w, .08, 1), c: c || col(a), kind: 2, a, go, f }); edge(p, id, 'in'); }, share = f => { const v = ds.map(f).filter(x => x !== null); return v.length ? P.avg(v) : 0; };
    const ser = f => ds.map(d => { const v = f(d); return v === undefined || v === null || isNaN(v) ? null : +v; });
    if (Object.keys(S.mood).length) leaf('mood', t('mood'), 'mind', share(d => (S.mood[d] ? S.mood[d] / 5 : null)), P.link('wellbeing', { f: '.checkin' }), ser(d => S.mood[d]), VC.mood);
    if (Object.keys(S.stress).length) leaf('stress', t('stress'), 'mind', share(d => (S.stress[d] ? S.stress[d] / 5 : null)), P.link('wellbeing', { f: '.stress' }), ser(d => S.stress[d]), VC.calm);
    if (Object.keys(S.energy).length) leaf('energy', t('energy'), 'health', share(d => (S.energy[d] === undefined ? null : S.energy[d] / 100)), P.link('wellbeing', { f: '.checkin' }), ser(d => S.energy[d]), VC.energy);
    if (ds.some(d => P.sleepOn(d))) leaf('sleep', t('v_sleep'), 'health', share(d => (P.sleepOn(d) ? P.sleepOn(d) / 9 : null)), P.link('wellbeing', { f: '.step' }), ser(d => P.sleepOn(d) || null), VC.sleep);
    const first = Object.keys(S.log).sort()[0] || T, dj = Object.keys(S.journal).filter(d => S.journal[d]).length, on = d => d >= first;
    if (dj) leaf('journal', t('journal'), 'mind', dj / 30, P.link('journal'), ser(d => (on(d) ? +!!S.journal[d] : null)), '#f6c3cf');
    if (S.workouts.length) leaf('gym', t('nav_gym'), 'health', S.workouts.filter(w => w.date >= ds[60]).length / 30, P.link('gym'), ser(d => (on(d) ? +S.workouts.some(w => w.date === d) : null)), VC.body);
    if (S.money.length) leaf('money', t('money'), 'money', .6, P.link('money'), null);
    S.habits.filter(h => h.role !== 'sleep' && h.role !== 'gym').map(h => [h, share(d => (h.per !== 'week' && P.alive(h, d) && S.log[d] ? P.frac(h, d) : null)) || (h.per === 'week' ? .4 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 10).forEach(([h, w]) => leaf('h' + h.id, P.nm(h), h.area, w * .8, P.link('habits', { f: `tr[data-k="${h.id}"], .hcard[data-k="${h.id}"]` }), h.per === 'week' ? null : ser(d => (P.alive(h, d) && S.log[d] ? P.frac(h, d) : null))));
    S.goals.filter(g => g.area && !g.achieved).slice(0, 7).forEach(g => { leaf('g' + g.id, P.nm(g, 'title'), g.area, .15 + P.goalPct(g) * .7, P.link('goals', { k: 'ga', val: '', f: `.goal[data-k="${g.id}"]` })); if (g.link) edge('g' + g.id, 'h' + g.link, 'feeds', { x: L(`${q(P.nm(P.find('habits', g.link) || {}))} suma para esta meta`, `${q(P.nm(P.find('habits', g.link) || {}))} counts towards this goal`) }); if (g.unit === '$') edge('g' + g.id, 'money', 'feeds', { x: L('Sale de lo que ahorras', 'It comes from what you save') }); });
    ['film', 'series', 'book', 'music'].forEach(k => { const M = S.media.filter(m => m.type === k && m.logs.length); if (M.length) leaf('m' + k, t('md_' + k + 's') === 'md_' + k + 's' ? { film: L('Pelis', 'Films'), series: L('Series', 'Series'), book: L('Libros', 'Books'), music: L('Música', 'Music') }[k] : t('md_' + k + 's'), 'fun', M.reduce((a, m) => a + m.logs.length, 0) / 16, P.link('media', { k: 'mt', val: k }), ser(d => (on(d) ? +M.some(m => m.logs.includes(d)) : null))); });
    P.tagList.map(g => [g, ds.filter(d => (S.tags[d] || []).includes(g)).length]).filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 6).forEach(([g, n]) => leaf('t' + g, t('tg_' + g), TAG[g], n / 24, P.link('wellbeing', { f: '.ins' }), ser(d => (S.tags[d] ? +S.tags[d].includes(g) : null))));
    S.trips.filter(x => x.from).sort((a, b) => b.from.localeCompare(a.from)).slice(0, 2).forEach(x => { leaf('v' + x.id, P.nm(x, 'title'), 'travel', .3, `data-a="jump" data-v="trips" data-k="trip" data-val="${esc(x.id)}"`); if (S.money.some(m => m.trip === x.id)) edge('v' + x.id, 'money', 'feeds', { x: L('Sus gastos cuentan en Dinero', 'Its spending counts in Money') }); });
    S.goals.filter(g => /b_|libro|book|le[eí]/i.test((g.k_title || '') + ' ' + P.nm(g, 'title')) && !g.achieved).slice(0, 1).forEach(g => edge('g' + g.id, 'mbook', 'feeds', { x: L('Hablan de lo mismo: leer', 'Both are about reading') }));
    H_people(); function H_people() { N.filter(x => x.kind === 1).forEach(h => (h.w = P.clamp(.32 + E.filter(e => e.a === h.id && e.k === 'in').length * .07, .32, .9))); }
    /* uniones por datos: solo si son fuertes para los días que hay (|r| > 3/√n) */
    const F = N.filter(x => x.f), R = [];
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
      const a = [], b = []; F[i].f.forEach((v, k) => { const u = F[j].f[k]; if (v !== null && u !== null) { a.push(v); b.push(u); } }); const n = a.length; if (n < 20) continue; const ma = P.avg(a), mb = P.avg(b); let sa = 0, sb = 0, s = 0; a.forEach((v, k) => { const x = v - ma, y = b[k] - mb; s += x * y; sa += x * x; sb += y * y; }); if (!sa || !sb) continue;
      const rare = z => { const o = z.filter(v => v > 0).length; return Math.max(...z) <= 1 && (o < 5 || z.length - o < 5) && new Set(z).size < 3; }; if (rare(a) || rare(b)) continue; const r = s / Math.sqrt(sa * sb); if (Math.abs(r) > Math.max(.25, 3 / Math.sqrt(n))) R.push({ a: F[i].id, b: F[j].id, r, n });
    }
    const deg = {}; R.sort((x, y) => Math.abs(y.r) - Math.abs(x.r)).forEach(e => { if ((deg[e.a] || 0) >= 4 || (deg[e.b] || 0) >= 4 || E.filter(x => x.k === 'with').length >= 16) return; deg[e.a] = (deg[e.a] || 0) + 1; deg[e.b] = (deg[e.b] || 0) + 1; edge(e.a, e.b, 'with', { r: e.r, d: e.n }); });
    return { N, E, by };
  };
  const say = (e, o, me) => (e.k === 'with' ? (e.r > 0 ? L(`Suele ir con ${q(o.n)}`, `Tends to go with ${q(o.n)}`) : L(`Cuando sube, ${q(o.n)} suele bajar`, `When it goes up, ${q(o.n)} tends to go down`)) : e.k === 'feeds' ? e.x : o.kind < me.kind ? L('Forma parte de', 'Part of') + ' ' + q(o.n) : L('Incluye', 'Includes') + ' ' + q(o.n));
  const how = e => (e.k === 'with' ? `${Math.abs(e.r) >= .55 ? L('unión fuerte', 'strong link') : Math.abs(e.r) >= .38 ? L('unión clara', 'clear link') : L('unión leve', 'slight link')} · ${L(`${e.d} días comparados`, `${e.d} days compared`)}` : '');

  P.netView = () => {
    const G = P.net(), id = P.ui.nt && G.by[P.ui.nt] ? P.ui.nt : null, me = id && G.by[id]; if (G.N.length < 4) return '';
    const mine = id ? G.E.filter(e => e.a === id || e.b === id).sort((a, b) => (b.k === 'with') - (a.k === 'with') || (b.k === 'feeds') - (a.k === 'feeds')) : [], lit = new Set(mine.flatMap(e => [e.a, e.b])), top = G.E.filter(e => e.k === 'with').slice(0, 5);
    const row = (e, o, x) => `<li><button data-a="netPick" data-id="${esc(o.id)}" style="--c:${o.c}"><i class="dot"></i><span>${esc(x)}<small>${esc(how(e))}</small></span></button></li>`;
    const side = me ? `<h3>${esc(me.n)}</h3><ul class="ntl">${mine.map(e => { const o = G.by[e.a === id ? e.b : e.a]; return row(e, o, say(e, o, me)); }).join('')}</ul><div class="kinds"><button class="btn main" ${me.go}>${t('nt_go')}</button><button class="btn ghost" data-a="netPick" data-id="">${t('nt_all')}</button></div>`
      : `<h3>${t('nt_clear')}</h3>${top.length ? `<ul class="ntl">${top.map(e => row(e, G.by[e.a], e.r > 0 ? L(`${q(G.by[e.a].n)} y ${q(G.by[e.b].n)} van juntos`, `${q(G.by[e.a].n)} and ${q(G.by[e.b].n)} go together`) : L(`${q(G.by[e.a].n)} y ${q(G.by[e.b].n)} van al revés`, `${q(G.by[e.a].n)} and ${q(G.by[e.b].n)} go opposite ways`))).join('')}</ul>` : `<p class="muted">${t('nt_none')}</p>`}`;
    P._net = G; return `<section class="netp" data-k="net"><h2 class="say">${t('nt_t')}</h2><p class="muted">${t('nt_s')}</p><div class="netg"><div class="net ${id ? 'pick' : ''}" data-net data-k="netmap" data-sel="${esc(id || '')}"><canvas data-keep aria-hidden="true"></canvas>${G.N.map(x => `<button class="nd2 n${x.kind} ${id ? (x.id === id ? 'me' : lit.has(x.id) ? 'lit' : 'dim') : ''}" data-k="n-${esc(x.id)}" data-a="netPick" data-id="${esc(x.id)}" aria-pressed="${x.id === id}" style="--c:${x.c}"><span>${esc(x.n)}</span></button>`).join('')}</div>
<div class="nside">${side}<ul class="nleg"><li><i></i>${t('nt_solid')}</li><li><i class="b"></i>${t('nt_dash')}</li><li><i class="c"></i>${t('nt_thin')}</li></ul><p class="fine muted">${t('nt_note')}</p></div></div></section>`;
  };
  A.netPick = (e, d) => { P.ui.nt = P.ui.nt === d.id ? null : d.id || null; P.draw(); };

  /* ---------- colocar: áreas alrededor de ti, cada cosa junto a la suya, sin que se pisen los nombres ---------- */
  const place = (G, W, H) => {
    const key = [W, H, P.lang, G.N.map(x => x.id + x.n.length).join()].join('|'); if (place.k === key) return place.v; const rnd = P.rng(11), hs = G.N.filter(x => x.kind === 1), pos = {}, tall = H > W; pos.you = [W / 2, H / 2];
    const kids = h => G.N.filter(x => x.kind === 2 && x.a === h.a), wt = hs.map(h => 1.4 + kids(h).length), tot = wt.reduce((a, b) => a + b, 0); let ac = -1.9;
    /* reparte áreas grandes y pequeñas alternadas */
    const ord = [...hs].sort((a, b) => kids(b).length - kids(a).length), mix = []; while (ord.length) { mix.push(ord.shift()); if (ord.length) mix.push(ord.pop()); }
    mix.forEach(h => { const w = 1.4 + kids(h).length, an = (w / tot) * 6.283, m = ac + an / 2; pos[h.id] = [W / 2 + Math.cos(m) * W * (tall ? .24 : .23), H / 2 + Math.sin(m) * H * .25]; kids(h).forEach((x, i, K) => { const z = ac + an * ((i + .5) / K.length), f = i % 2 ? .43 : .35; pos[x.id] = [W / 2 + Math.cos(z) * W * f + rnd() * 8, H / 2 + Math.sin(z) * H * f + rnd() * 8]; }); ac += an; });
    const fz = W < 520 ? 6 : 6.8, box = G.N.map(x => { const w = Math.min(x.kind === 2 ? 118 : 140, x.n.length * (x.kind === 2 ? fz : 8.4) + 12), ln = Math.ceil((x.n.length * fz) / 112); return { x, w: Math.max(w, 34), h: x.kind === 2 ? 26 + ln * 15 : 58 }; });
    for (let it = 0; it < 420; it++) {
      G.E.forEach(e => { if (e.k !== 'in') return; const a = pos[e.a], b = pos[e.b], far = e.a === 'you' ? Math.min(W, H) * .27 : 86, dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, k = ((d - far) / d) * .03; b[0] -= dx * k; b[1] -= dy * k; if (e.a !== 'you') { a[0] += dx * k * .4; a[1] += dy * k * .4; } });
      for (let i = 0; i < box.length; i++) for (let j = i + 1; j < box.length; j++) { const p = pos[box[i].x.id], r = pos[box[j].x.id], ox = (box[i].w + box[j].w) / 2 + 6 - Math.abs(p[0] - r[0]), oy = (box[i].h + box[j].h) / 2 + 4 - Math.abs(p[1] - r[1]); if (ox > 0 && oy > 0) { const hx = ox < oy * 1.4, s = hx ? Math.sign(p[0] - r[0] || 1) * ox * .28 : Math.sign(p[1] - r[1] || 1) * oy * .28, u = box[i].x.kind ? 1 : 0, v = box[j].x.kind ? 1 : 0; if (hx) { p[0] += s * u; r[0] -= s * v; } else { p[1] += s * u; r[1] -= s * v; } } }
      box.forEach(b => { const p = pos[b.x.id]; p[0] = P.clamp(p[0], b.w / 2 + 4, W - b.w / 2 - 4); p[1] = P.clamp(p[1], 22, H - b.h + 8); });
    }
    pos.you = [W / 2, H / 2]; place.k = key; return (place.v = pos);
  };

  /* ---------- relieve: curvas de nivel de la suma de todos los puntos ---------- */
  const LV = [.1, .19, .3, .43, .58, .75, .95], hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(',');
  const relief = (c, G, pos, W, H, amp, lit) => {
    const st = 6, nx = Math.ceil(W / st) + 1, ny = Math.ceil(H / st) + 1, F = new Float32Array(nx * ny), O = new Int16Array(nx * ny).fill(-1), B = new Float32Array(nx * ny);
    G.N.forEach((n, k) => { const [x, y] = pos[n.id], s = n.kind === 0 ? 40 : n.kind === 1 ? 20 + n.w * 20 : 10 + n.w * 16, a = (n.kind === 2 ? .45 + n.w * .5 : .85 + n.w * .25) * amp, R = s * 2.3; for (let j = Math.max(0, Math.floor((y - R) / st)); j <= Math.min(ny - 1, (y + R) / st); j++) for (let i = Math.max(0, Math.floor((x - R) / st)); i <= Math.min(nx - 1, (x + R) / st); i++) { const dx = i * st - x, dy = j * st - y, an = Math.atan2(dy, dx), d = Math.hypot(dx, dy) / (s * (1 + .09 * Math.sin(an * 2 + k) + .06 * Math.sin(an * 3 + k * 1.7))), v = a * Math.exp(-d * d), q = j * nx + i; F[q] += v; if (v > B[q]) { B[q] = v; O[q] = k; } } });
    LV.forEach((lv, li) => {
      const G2 = {}; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const q = j * nx + i, a = F[q], b = F[q + 1], d = F[q + nx + 1], e = F[q + nx], m = (a > lv) | ((b > lv) << 1) | ((d > lv) << 2) | ((e > lv) << 3); if (!m || m === 15) continue; const x = i * st, y = j * st, f = (u, v) => (lv - u) / (v - u) * st, T = [x + f(a, b), y], R = [x + st, y + f(b, d)], D = [x + f(e, d), y + st], I = [x, y + f(a, e)], S = { 1: [I, T], 2: [T, R], 3: [I, R], 4: [R, D], 5: [I, T, R, D], 6: [T, D], 7: [I, D], 8: [I, D], 9: [T, D], 10: [T, R, I, D], 11: [R, D], 12: [I, R], 13: [T, R], 14: [I, T] }[m], o = Math.max(O[q], O[q + 1], O[q + nx]); (G2[o] = G2[o] || []).push(S); }
      for (const o in G2) { const n = G.N[o]; if (!n) continue; c.strokeStyle = `rgba(${hex(n.c)},${(lit && !lit.has(n.id) ? .1 : .26 + li * .09)})`; c.lineWidth = li === 3 ? 1.4 : 1; c.beginPath(); G2[o].forEach(s => { for (let z = 0; z < s.length; z += 2) { c.moveTo(s[z][0], s[z][1]); c.lineTo(s[z + 1][0], s[z + 1][1]); } }); c.stroke(); }
    });
  };
  const paint = (el, amp) => {
    const G = P._net, cv = el.querySelector('canvas'), W = el.clientWidth, H = el.clientHeight; if (!G || !W || !H) return; const k = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
    const pos = place(G, W, H), id = el.dataset.sel, lit = id ? new Set([id, ...G.E.filter(e => e.a === id || e.b === id).flatMap(e => [e.a, e.b])]) : null, c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    G.E.forEach(e => { const a = pos[e.a], b = pos[e.b], on = id && (e.a === id || e.b === id), w = e.k === 'with', mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, pull = w ? .22 : 0; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(mx + (cx - mx) * pull + (b[1] - a[1]) * (w ? .08 : .05), my + (cy - my) * pull - (b[0] - a[0]) * (w ? .08 : .05), b[0], b[1]); c.setLineDash(w && e.r < 0 ? [5, 5] : []); const al = (id ? (on ? .95 : .06) : w ? .3 + Math.abs(e.r) * .5 : e.k === 'feeds' ? .4 : .16) * amp; c.strokeStyle = w || on ? `rgba(${hex(on ? G.by[e.a === id ? e.b : e.a].c : '#d9ecd8')},${al})` : `rgba(255,255,255,${al})`; c.lineWidth = w ? 1 + Math.abs(e.r) * 2 : on ? 1.6 : 1; c.stroke(); }); c.setLineDash([]);
    relief(c, G, pos, W, H, amp, lit);
    P.$$('.nd2', el).forEach(b => { const p = pos[b.dataset.id]; if (p) { b.style.left = p[0].toFixed(1) + 'px'; b.style.top = p[1].toFixed(1) + 'px'; } });
  };
  const live = P.live; let seen = null;
  const mount = () => {
    const el = P.$('[data-net]'); if (!el) { seen = null; return; } if (!el._ro) { el._ro = new ResizeObserver(() => paint(el, el._a ?? 1)); el._ro.observe(el); }
    if (seen === el || P.calm() || document.hidden) { seen = el; el._a = 1; paint(el, 1); return; } seen = el; el._a = .02; paint(el, .02);
    /* el relieve crece al llegar a él */
    const io = new IntersectionObserver(x => { if (!x.some(y => y.isIntersecting)) return; io.disconnect(); const t0 = performance.now(); (function f(now) { const u = Math.min(1, Math.max(0, now - t0) / 1100), v = 1 - (1 - u) ** 3; if (!el.isConnected) return; el._a = Math.max(.02, v); paint(el, el._a); if (u < 1) requestAnimationFrame(f); })(t0); }, { threshold: .15 }); io.observe(el);
  };
  P.live = (el, nw) => { live(el, nw); mount(); };
})();
