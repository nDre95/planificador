/* Invierno: el árbol crece contigo. Cada cosa apuntada es una hoja de su rama; cada 25, una flor; cada meta cumplida, un fruto. Nunca encoge por no entrar. */
(function () {
  const P = window.P, t = P.t, esc = P.esc, L = (es, en) => (P.lang === 'es' ? es : en), A = P.actions, TAU = Math.PI * 2;

  /* ---------- los logos de cada rama: solo línea fina, una forma reconocible por categoría ---------- */
  const G = {
    vision: '<path d="M12 21v-8.500M12 16.500l-3.300-2.700M12 14.800l2.900-2.200M8.700 21h6.600M8.200 14.500a4 4 0 01-2-7.500 6 6 0 0111.600 0 4 4 0 01-2 7.500"/>',
    today: '<path d="M7 16a5 5 0 0110 0M3 16h18M8.500 19.500h7M12 4.500v3M5.300 8.800l2 2M18.700 8.800l-2 2"/>',
    todo: '<path d="M9 5H7a2.300 2.300 0 00-2.300 2.300v11A2.300 2.300 0 007 20.600h10a2.300 2.300 0 002.300-2.300v-11A2.300 2.300 0 0017 5h-2"/><rect x="9" y="3.400" width="6" height="3.200" rx="1.200"/><path d="M8.200 11.300l1.100 1.100 2-2.200M8.200 16l1.100 1.100 2-2.200M13.700 11.300h2.500M13.700 16h2.500"/>',
    habits: '<circle cx="12" cy="12" r="8.500"/><path d="M8.300 12.300l2.600 2.600 4.900-5.400"/>',
    goals: '<path d="M2.800 20L9.500 9.500l3.600 5.600 2-2.800L20.800 20zM9.500 9.500V3.800l5 2-5 2"/>',
    calendar: '<rect x="4" y="5.300" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3.300v3.600M15.500 3.300v3.600"/><path d="M8.300 13.600h.01M12 13.600h.01M15.700 13.600h.01M8.300 17h.01M12 17h.01" stroke-width="1.800"/>',
    journal: '<path d="M20 3.500C11.500 3.700 7 8.300 6.300 16.200M20 3.500c.3 6.300-3.800 10.800-12.600 11M4.300 20.500l2-4.300 6.200-6.200M10 20.500h9.500"/>',
    wellbeing: '<circle cx="12" cy="12" r="8.500"/><path d="M8.300 14c1.800 2.400 5.600 2.400 7.400 0"/><path d="M9 9.700h.01M15 9.700h.01" stroke-width="1.900"/>',
    weeks: '<path d="M4 4v14a2 2 0 002 2h14.500M7.800 15.300l3.400-4.500 3 2.400L19 6.800"/><circle cx="19" cy="6.800" r="1"/>',
    gym: '<rect x="5.600" y="6.700" width="3" height="10.600" rx="1.200"/><rect x="15.400" y="6.700" width="3" height="10.600" rx="1.200"/><path d="M8.600 12h6.800M3 9.700v4.600M21 9.700v4.600"/>',
    recipes: '<circle cx="12.300" cy="12" r="5"/><circle cx="12.300" cy="12" r="2.600"/><path d="M2.300 4.500V8a1.700 1.700 0 003.400 0V4.500M4 4.500v15.300M21 19.800V4.500c-1.700 1-2.400 3.700-2.200 8.300H21"/>',
    money: '<path d="M16.500 8V4.700H6.400A2.200 2.200 0 004.200 6.900v10.800a2.200 2.200 0 002.200 2.200h11.400a2 2 0 002-2V10a2 2 0 00-2-2H6"/><path d="M19.800 12.200h-3.200a1.800 1.800 0 000 3.600h3.200"/>',
    media: '<path d="M4 10.500h16v8a1.700 1.700 0 01-1.700 1.700H5.700A1.700 1.700 0 014 18.500zM4 10.500L3.400 7.200l15.400-3 .6 3.200zM8 6.300l2 3M13 5.300l2 3"/><path d="M10.700 13.300v3.900l3.300-1.950z"/>',
    health: '<path d="M12 20.200S4 15.600 4 9.800A4.300 4.300 0 0112 7.600a4.300 4.300 0 018 2.200c0 5.800-8 10.400-8 10.400z"/><path d="M4.600 12.300h4l1.500-2.600 2.300 4.900 1.500-2.300h5.500"/>',
    wardrobe: '<path d="M12 9.300V8.200c0-.8.600-1.200 1.100-1.700a2.100 2.100 0 10-3.300-1.700M12 9.300l8.700 6.100c1 .7.600 2.300-.7 2.300H4c-1.300 0-1.700-1.600-.7-2.300zM7.500 17.700v2.500h9v-2.500"/>',
    learn: '<path d="M12 6.500c-2.200-1.600-5-2-8.200-1.800v12.600c3.200-.2 6 .2 8.200 1.800 2.200-1.600 5-2 8.200-1.800V4.700C17 4.500 14.200 4.900 12 6.500zM12 6.500v12.600"/>',
    trips: '<path d="M20.200 3.800c-1-1-2.500-.7-3.500.3l-3.100 3.100-8-2.200L4 6.600l6.700 3.900-3.100 3.100-2.700-.5-1.200 1.200 3.600 2.100 2.100 3.600 1.200-1.200-.5-2.700 3.100-3.100 3.900 6.700 1.600-1.600-2.200-8 3.100-3.100c1-1 1.300-2.500.3-3.500z" transform="translate(.2 .2)"/>',
    profile: '<circle cx="12" cy="8" r="3.900"/><path d="M4.800 20.300c.5-3.900 3.200-6 7.200-6s6.700 2.100 7.200 6"/>'
  };
  Object.assign(G, { tasks: G.todo, feel: G.wellbeing,
    board: '<rect x="3.500" y="4.500" width="8" height="9" rx="1.500"/><rect x="14.500" y="4.500" width="6" height="5" rx="1.500"/><rect x="14.500" y="12.500" width="6" height="7" rx="1.500"/><path d="M3.500 17h8M3.500 19.500h5"/>',
    notes: '<path d="M5 4.500h14V14l-5.500 5.500H5zM19 14h-5.500v5.500M8.500 8.500h7M8.500 11.800h4"/>',
    reset: '<path d="M4.500 12a7.500 7.500 0 0113-5.100l1.500 1.600M19.500 12a7.500 7.500 0 01-13 5.100L5 15.500M19.200 4.500v4h-4M4.800 19.500v-4h4"/>',
    settings: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h7M15 17h5"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>' });
  P.logo = k => (G[k] ? `<svg class="ic lgo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${G[k]}</svg>` : P.icon(P.navIcon[k] || 'star'));

  /* ---------- lo acumulado: una fecha por cada cosa hecha, repartida en ramas ---------- */
  const STG = [[0, .04, 'Recién plantado', 'Just planted'], [12, .16, 'Plantita', 'Seedling'], [45, .36, 'Arbolito', 'Sapling'], [140, .58, 'Árbol joven', 'Young tree'], [380, .8, 'Árbol', 'Tree'], [900, 1, 'Gran árbol', 'Great tree']];
  const collect = () => {
    const S = P.S, k = o => Object.keys(o).filter(d => o[d] && (typeof o[d] !== 'object' || Object.keys(o[d]).length)), D = { today: k(S.log), todo: S.tasks.map(x => x.done), habits: [], goals: S.goals.flatMap(g => g.ms.map(m => m.done).concat(g.achieved)), calendar: S.events.map(e => e.date), journal: k(S.journal), wellbeing: k(S.mood).concat(Object.keys(S.stress), Object.keys(S.songs)), weeks: Object.keys(S.reviews), gym: S.workouts.map(w => w.date), recipes: k(S.meals), money: S.money.map(m => m.date), media: S.media.flatMap(m => m.logs), trips: S.trips.flatMap(x => [x.to || x.from].concat((x.pack || []).filter(p => p.done).map(() => x.created || P.today()))), profile: Object.values(S.profile.self || {}).filter(Boolean).map(() => P.today()) }; ['health', 'learn', 'wardrobe'].forEach(c => { D[c] = (P.tabDates && P.tabDates[c] && P.tabDates[c]()) || []; });
    for (const d in S.log) for (const id in S.log[d]) if (S.log[d][id] > 0) D.habits.push(d); /* sin mirar objetivos ni si el hábito sigue: lo hecho no se pierde */ const wk = new Set(D.today.map(d => P.week(d)[0])); D.weeks = D.weeks.concat([...wk]);
    for (const c in D) D[c] = D[c].filter(d => typeof d === 'string' && d && d <= P.today()).sort(); D.fruit = S.goals.map(g => g.achieved).filter(Boolean).sort(); return D;
  };
  const upTo = (a, d) => { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] <= d) lo = m + 1; else hi = m; } return lo; };
  /* las diez primeras, una hoja cada una; después, cada vez más despacio para que la copa no se tape */
  const leaves = n => Math.round(n <= 10 ? n : 10 + 18 * (1 - Math.exp(-(n - 10) / 45)));
  const size = n => { let i = STG.length - 1; while (i && n < STG[i][0]) i--; const a = STG[i], b = STG[i + 1]; return { st: i, m: b ? a[1] + (b[1] - a[1]) * ((n - a[0]) / (b[0] - a[0])) : 1, next: b ? b[0] - n : 0, q: b ? (n - a[0]) / (b[0] - a[0]) : 1 }; };
  P.grown = () => { const D = collect(), memo = {}; return d => memo[d] || (memo[d] = (() => { const n = {}, lv = {}, fw = {}; let all = 0; P.cats14.forEach(c => { n[c] = upTo(D[c], d); if (c !== 'today' && c !== 'weeks') all += n[c]; lv[c] = leaves(n[c]); fw[c] = Math.min(4, Math.floor(n[c] / 25)); }); if (P._grow !== undefined) all = P._grow; return Object.assign({ n, lv, fw, fr: { goals: Math.min(5, upTo(D.fruit, d)) }, all }, size(all)); })()); };
  P.stageName = i => L(STG[i][2], STG[i][3]);

  /* dibujo fijo de cada edad, para la lista */
  const sprig = (m, fitted) => {
    const D = 5, lm = .95 + m * (D + .15), r = P.rng(5), W = [], F = [], s0 = 11 + 16 * m, go = (x, y, a, l, j) => { const f = P.clamp(lm - j, 0, 1); if (f <= .03 || j > D) return; const X = x + Math.cos(a) * l * f, Y = y + Math.sin(a) * l * f; W.push([x, y, X, Y, Math.max(1, (lm - j) * (.5 + m * .75))]); const n = lm - j < 2 ? (m < .1 ? 2 : 1 + (r() < .75 ? 1 : 0)) : 0; for (let i = 0; i < n; i++) F.push([X, Y, a + (i ? -1 : 1) * (.5 + r() * .7), m < .3 ? 11 : 7 + r() * 2]); if (j < D) { go(X, Y, a - .3, l * .78, j + 1); go(X, Y, a + .3, l * .78, j + 1); } };
    (m < .1 ? [-1.57] : [-2, -1.57, -1.14]).forEach(a => go(0, 0, a, s0, 0)); const p = v => v.toFixed(1);
    return ((h = Math.max(...W.map(w => -w[3])) + 14, w = Math.max(...W.map(w => Math.abs(w[2]))) + 14) => `<svg viewBox="${fitted ? `${-Math.max(w, h * .58)} ${-h} ${2 * Math.max(w, h * .58)} ${h + 6}` : '-60 -100 120 108'}" aria-hidden="true"><ellipse cx="0" cy="1" rx="${p(8 + 14 * m)}" ry="3" class="so"/>${W.map(([a, b, c, d, w]) => `<path class="w" d="M${p(a)} ${p(b)}L${p(c)} ${p(d)}" stroke-width="${p(w)}"/>`).join('')}${F.map(([x, y, a, s], i) => { const q = o => `${p(x + Math.cos(a + o) * s * .62)} ${p(y + Math.sin(a + o) * s * .62)}`, z = `${p(x + Math.cos(a) * s)} ${p(y + Math.sin(a) * s)}`; return `<path class="h h${i % 5 ? i % 2 : 2}" d="M${p(x)} ${p(y)}Q${q(-.6)} ${z}Q${q(.6)} ${p(x)} ${p(y)}Z"/>`; }).join('')}</svg>`)();
  };
  A.growth = () => {
    const g = P.grown()(P.today()), top = P.cats14.filter(c => g.n[c] && c !== 'today' && c !== 'weeks').sort((a, b) => g.n[b] - g.n[a]), mx = Math.max(1, ...top.map(c => g.n[c]));
    const dg = P.dialog({ title: t('cr_t'), wide: true, body: `<ol class="ages">${STG.map(([n, m], i) => `<li class="${i === g.st ? 'now' : i < g.st ? 'was' : ''}">${sprig(m)}<b>${P.stageName(i)}</b><small class="tn">${i > g.st ? L(`desde ${n} hojas`, `from ${n} leaves`) : i === g.st ? L('estás aquí', 'you are here') : L('ya pasada', 'done')}</small></li>`).join('')}</ol><p class="crn">${g.next ? L(`Tu árbol tiene <b class="tn">${P.num(g.all)}</b> hojas en total. Con ${P.num(g.next)} más será ${P.stageName(g.st + 1).toLowerCase()}.`, `Your tree has <b class="tn">${P.num(g.all)}</b> leaves in all. ${P.num(g.next)} more and it becomes a ${P.stageName(g.st + 1).toLowerCase()}.`) : L(`Tu árbol tiene <b class="tn">${P.num(g.all)}</b> hojas y ya ha alcanzado su mayor tamaño.`, `Your tree has <b class="tn">${P.num(g.all)}</b> leaves and is fully grown.`)}</p><ul class="crk"><li><i class="k1"></i>${L('Una hoja por cada tarea, hábito o registro', 'A leaf for each task, habit or entry')}</li><li><i class="k2"></i>${L('Una flor cada 25 hojas en la misma rama', 'A flower for every 25 leaves on a branch')}</li><li><i class="k3"></i>${L('Un fruto por cada meta cumplida', 'A fruit for each goal you reach')}</li></ul><p class="muted fine">${L('Si pasas unos días sin entrar, conserva todo lo que ha crecido.', 'If you are away for a few days, it keeps everything it has grown.')}</p>${top.length ? `<h3>${L('Hojas por rama', 'Leaves by branch')}</h3><ul class="crb">${top.map(c => `<li><button data-go="${c}">${P.logo(c)}<span>${P.catName(c)}</span><i style="--w:${((g.n[c] / mx) * 100).toFixed(1)}%"></i><b class="tn">${P.num(g.n[c])}</b></button></li>`).join('')}</ul>` : ''}<button class="btn main" data-play>${P.icon('play')} ${L('Ver cómo ha crecido', 'Watch it grow')}</button>` });
    dg.addEventListener('click', e => { const b = e.target.closest('[data-go]'), p = e.target.closest('[data-play]'); if (!b && !p) return; dg.close2(); if (b) location.hash = 'vision/' + b.dataset.go; else { if (location.hash !== '#vision') location.hash = 'vision'; setTimeout(P.sceneReplay, 700); } });
  };
  Object.assign(P.T, { cr_t: ['Cómo crece tu árbol', 'How your tree grows'] });
  P.growChip = g => `<button class="grw" data-a="growth" aria-label="${t('cr_t')}">${sprig(STG[g.st][1], 1)}<span><b>${P.stageName(g.st)}</b><small class="tn">${g.all === 1 ? L('1 hoja', '1 leaf') : L(`${P.num(g.all)} hojas`, `${P.num(g.all)} leaves`)}${g.next ? L(`, faltan ${P.num(g.next)} para crecer`, `, ${P.num(g.next)} to grow`) : ''}</small><i style="--w:${(g.q * 100).toFixed(1)}%"></i></span></button>`;

  /* ---------- hojas, flores y frutos sobre el lienzo del árbol ---------- */
  const HOJ = [[92, 142, 88], [134, 166, 78], [208, 150, 58]], hash = n => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5; return x - Math.floor(x); }, cop = n => [5, 7, 3, 11, 13, 1].find(k => { let a = k, b = n; while (b) [a, b] = [b, a % b]; return a === 1; });
  P.foliage = (c, F) => {
    const { L: Z, items, lf, fw, fr, m, t: now, night, EX, EY, SX, SY, EA, vis } = F, T = Z.T, mid = Z.mid, s0 = (Z.band ? 5.4 : Z.nar ? 8 : 11) + (1 - m) * (Z.band ? 4 : 8), B = HOJ.map(() => []), fl = [], fu = [];
    const spot = (z, q, up) => { let i = Z.tips[Math.min(Z.tips.length - 1, z.a + q)]; while (up-- > 0 && T.G[i].p >= 0) i = T.G[i].p; while (vis[i] <= .05) { if (T.G[i].p < 0) { i = mid; break; } i = T.G[i].p; } return i; };
    items.forEach((k, ki) => {
      const z = Z.pt[k.id], n = lf[k.id] || 0, sp = Math.max(1, z.b - z.a), st = cop(sp) || 1;
      for (let i = 0; i < n; i++) { const h = hash(i + z.a * 31 + ki), g = hash(i * 3 + ki * 17 + 5), f = Math.min(1, n - i), j = spot(z, (i * st) % sp, Math.floor(i / sp)), al = 1 - g * (m < .35 ? .6 : .45), x = SX[j] + (EX[j] - SX[j]) * al, y = SY[j] + (EY[j] - SY[j]) * al, a = EA[j] + (h < .5 ? -1 : 1) * (.35 + g * .95) + .13 * Math.sin(now * 2.3 + i + ki), s = s0 * (.72 + h * .5) * (1 - (1 - f) ** 3); if (s < .6) continue; B[g < .16 ? 2 : h < .5 ? 0 : 1].push(x, y, a, s); }
      const nf = Math.round(fw[k.id] || 0), nu = Math.round(fr[k.id] || 0); for (let i = 0; i < nf; i++) fl.push(spot(z, Math.floor(((i + .5) / nf) * sp), i % 2)); for (let i = 0; i < nu; i++) fu.push([spot(z, Math.floor(((i + .3) / nu) * sp), 1), i]);
    });
    if (m < .3 && vis[mid] > .5) [[-1, 0], [1, 1]].forEach(([d, q]) => B[q].push(EX[mid], EY[mid], -Math.PI / 2 + d * (.95 + .06 * Math.sin(now * 1.7 + q)), s0 * 1.15 * Math.min(1, (.3 - m) * 6)));
    B.forEach((Q, k) => { c.fillStyle = `rgb(${HOJ[k].map(v => (v * (1 - night * .18)) | 0)})`; c.beginPath(); for (let i = 0; i < Q.length; i += 4) { const x = Q[i], y = Q[i + 1], a = Q[i + 2], s = Q[i + 3], tx = x + Math.cos(a) * s, ty = y + Math.sin(a) * s; c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a - .62) * s * .68, y + Math.sin(a - .62) * s * .68, tx, ty); c.quadraticCurveTo(x + Math.cos(a + .62) * s * .68, y + Math.sin(a + .62) * s * .68, x, y); } c.fill(); });
    const r = s0 * .25 * F.bloom; if (!F.bloom) return; fl.forEach((j, i) => { const x = EX[j], y = EY[j]; c.fillStyle = '#fbe4d8'; c.beginPath(); for (let p = 0; p < 5; p++) { const a = (p / 5) * TAU + i + .08 * Math.sin(now * 2 + i), u = x + Math.cos(a) * r * 1.15, v = y + Math.sin(a) * r * 1.15; c.moveTo(u + r, v); c.arc(u, v, r, 0, TAU); } c.fill(); c.fillStyle = '#d9772b'; c.beginPath(); c.arc(x, y, r * .72, 0, TAU); c.fill(); });
    fu.forEach(([j, i]) => { const x = EX[j] + Math.sin(now * 1.6 + i) * .8, y = EY[j] + s0 * .75, q = s0 * .46; c.fillStyle = '#c2452b'; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,226,196,.75)'; c.beginPath(); c.arc(x - q * .32, y - q * .34, q * .26, 0, TAU); c.fill(); });
  };
})();
