/* Invierno: las categorías del árbol y las raíces que unen las cajas de cada pestaña. */
(function () {
  const P = window.P, t = P.t, esc = P.esc, L = (es, en) => (P.lang === 'es' ? es : en), $ = P.$, $$ = P.$$, c01 = v => P.clamp(v, 0, 1), pct = v => Math.round(c01(v) * 100) + '%';
  const D = (d, o) => esc(P.fmt(d, o || { day: 'numeric', month: 'short' }));

  /* ---------- las categorías y cómo va cada una en una semana ---------- */
  P.cats14 = ['todo', 'habits', 'goals', 'calendar', 'journal', 'wellbeing', 'weeks', 'gym', 'recipes', 'money', 'media', 'trips', 'profile'];
  P.catIcon = { today: 'dawn', todo: 'list', habits: 'check', goals: 'peak', calendar: 'calendar', journal: 'pen', wellbeing: 'pulse', weeks: 'areas', gym: 'dumbbell', recipes: 'cup', money: 'wallet', media: 'play', trips: 'plane', profile: 'people' };
  P.catName = k => (k === 'weeks' ? L('Mi año', 'My year') : P.navName(k));
  const nextTrip = () => P.S.trips.filter(x => x.from && (x.to || x.from) >= P.today()).sort((a, b) => a.from.localeCompare(b.from))[0];
  P.catWeek = w => {
    const S = P.S, T = P.today(), W = P.week(w), ds = W.filter(d => d <= T), V = P.vitals(ds), now = W.includes(T), n = k => (V[k] ? V[k].v / 100 : 0), tx = k => (V[k] ? V[k].v + '%' : '–'), cnt = o => ds.filter(d => o[d]).length;
    const tk = S.tasks.filter(k => k.done && W.includes(k.done)).length, op = now ? P.tasksOn(T).filter(k => !k.done).length + P.overdue().length : 0, jr = cnt(S.journal), ev = W.reduce((a, d) => a + P.itemsOn(d).filter(x => ['bday', 'events', 'trips'].includes(x.k)).length, 0), wk = S.workouts.filter(x => W.includes(x.date)).length, ml = cnt(S.meals), out = S.money.filter(m => m.type === 'out' && W.includes(m.date)).reduce((a, m) => a + m.amount, 0), md = S.media.reduce((a, m) => a + m.logs.filter(d => W.includes(d)).length, 0), tr = nextTrip(), gp = S.goals.filter(g => +g.year === +T.slice(0, 4)).map(P.goalPct), all = Object.values(V).filter(Boolean).map(x => x.v), av = all.length ? P.avg(all) / 100 : 0;
    const dp = now ? (P._dayRing || 0) : P.avg(ds.map(d => P.dayPct(d))) || 0, mac = now ? P.macros(T) : null;
    const f = { today: dp, todo: now ? c01(tk / Math.max(1, tk + op)) : c01(tk / 7), habits: n('disc'), goals: gp.length ? P.avg(gp) : 0, calendar: c01(ev / 3), journal: c01(jr / 5), wellbeing: n('mood'), weeks: av, gym: c01(wk / 4), recipes: now ? c01(mac.kcal / ((P.foodTarget && P.foodTarget(T)) || S.foodGoal).kcal) : c01(ml / 7), money: n('save'), media: c01(md / 4), trips: tr ? c01(1 - P.diff(T, tr.from) / 90) : 0, profile: c01(P.level().xp / P.level().need) };
    const txt = { today: pct(dp), todo: now && op ? L(op + ' por hacer', op + ' to do') : L(tk + ' hechas', tk + ' done'), habits: tx('disc'), goals: gp.length ? pct(P.avg(gp)) : '–', calendar: L(ev === 1 ? '1 plan' : ev + ' planes', ev === 1 ? '1 plan' : ev + ' plans'), journal: L(jr === 1 ? '1 día' : jr + ' días', jr === 1 ? '1 day' : jr + ' days'), wellbeing: tx('mood'), weeks: all.length ? pct(av) : '–', gym: L(wk === 1 ? '1 entreno' : wk + ' entrenos', wk === 1 ? '1 workout' : wk + ' workouts'), recipes: now ? P.num(mac.kcal, 0) + ' kcal' : L(ml + ' días', ml + ' days'), money: P.cash(Math.round(out)), media: L(md === 1 ? '1 vez' : md + ' veces', md === 1 ? 'once' : md + ' times'), trips: tr ? (P.diff(T, tr.from) > 0 ? L('en ' + P.diff(T, tr.from) + ' días', 'in ' + P.diff(T, tr.from) + ' days') : t('tr_now')) : '–', profile: t('level') === 'level' ? L('nivel ', 'level ') + P.level().n : L('nivel ', 'level ') + P.level().n };
    /* de una semana pasada no se sabe cómo iban metas, viajes ni nivel: se deja en blanco en vez de enseñar lo de hoy */
    if (!now) ['goals', 'trips', 'profile'].forEach(k => { txt[k] = '–'; f[k] = 0; });
    return { f, txt, ring: av };
  };

  /* ---------- raíces: unen las cajas de cada pestaña con el árbol de arriba ---------- */
  const taper = (p, w0, w1) => { const N = 18, at = u => { const v = 1 - u; return [0, 1].map(i => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]); }, A = [], Z = []; for (let i = 0; i <= N; i++) { const u = i / N, a = at(u), b = at(Math.min(1, u + .01)), c = at(Math.max(0, u - .01)), d = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1, w = (w0 + (w1 - w0) * u) / 2, x = -(b[1] - c[1]) / d * w, y = (b[0] - c[0]) / d * w; A.push(`${(a[0] + x).toFixed(1)} ${(a[1] + y).toFixed(1)}`); Z.unshift(`${(a[0] - x).toFixed(1)} ${(a[1] - y).toFixed(1)}`); } return 'M' + A.concat(Z).join('L') + 'Z'; };
  const SEL = '.panel,.hart,.stat,.sug,.rgrid>li,.mlist>li,.tgrid>li,.h-goals>svg,.scan3,.toks,.net,.pbody';
  let sig = '', key = '', T0 = [];
  P.roots = fresh => {
    const el = $('#view'), svg = $('#roots'), top = el && el.querySelector('.topo'); if (!svg || !top) return; const nar = innerWidth < 761; if (document.body.classList.contains('tree') && !nar) { svg.innerHTML = ''; svg.style.height = 0; sig = ''; return; }
    const v = el.getBoundingClientRect(), Y = scrollY, X = scrollX, b0 = top.getBoundingClientRect().bottom + Y, gx = nar ? 8 : 128, seen = [];
    $$(SEL, el).forEach(x => { if (x.closest('.topo') || x.parentElement.closest(SEL)) return; const r = x.getBoundingClientRect(); if (r.width < 30 || r.height < 20) return; seen.push({ x, l: r.left + X, t: r.top + Y, w: r.width, h: r.height }); });
    const H = v.bottom + Y, Q = seen.filter(r => r.t > b0 - 40 && r.t < 9000).slice(0, 60), s = JSON.stringify([gx, b0, H].concat(Q.map(r => [r.l | 0, r.t | 0, r.w | 0]))); T0 = Q; if (s === sig && !fresh) return; sig = s;
    svg.style.height = Math.min(H, 9400) + 'px'; if (!Q.length) { svg.innerHTML = ''; return; }
    const L0 = Math.min(...Q.map(r => r.l)), out = [], hook = []; Q.forEach(r => { const left = r.l - L0 < 40, yh = r.t + Math.min(40, r.h / 2), y0 = left ? Math.max(b0, yh - 46) : Math.max(b0, r.t - 74), xe = left ? r.l + 3 : r.l + Math.min(56, r.w / 3), p = left ? [[gx, y0], [gx, yh - 8], [gx + 6, yh], [xe, yh]] : [[gx, y0], [gx + 6, r.t - 12], [xe - Math.min(150, (xe - gx) * .3), r.t - 26], [xe, r.t + 4]]; out.push(`<path d="${taper(p, left ? 4.4 : 5, 1.8)}"/>`); hook.push(left ? [xe, yh] : [xe, r.t]); });
    const end = Math.max(...Q.map(r => r.t + 34)), sp = []; for (let y = b0 - 2, n = 0; y <= end; y += 26, n++) sp.push([gx + Math.sin(n * .55) * (nar ? 1.4 : 3.4) * Math.min(1, n / 3), y]); const w = u => (nar ? 4.4 : 8) * (1 - u * .72) / 2, a = sp.map((p, i) => `${(p[0] + w(i / sp.length)).toFixed(1)} ${p[1]}`), z = sp.map((p, i) => `${(p[0] - w(i / sp.length)).toFixed(1)} ${p[1]}`).reverse();
    svg.innerHTML = `<path class="sp" d="M${a.concat(z).join('L')}Z"/>` + out.join('') + hook.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4"/>`).join(''); const k = P.ui.view + (P.ui.br || ''); if (k !== key) { key = k; svg.classList.remove('in'); void svg.getBoundingClientRect(); svg.classList.add('in'); }
  };
  document.addEventListener('pointerover', e => { const svg = $('#roots'); if (!svg || !T0.length) return; const x = e.target.closest && e.target.closest(SEL), i = x ? T0.findIndex(r => r.x === x || r.x.contains(x)) : -1; $$('path:not(.sp)', svg).forEach((p, j) => p.classList.toggle('hot', j === i)); $$('circle', svg).forEach((p, j) => p.classList.toggle('hot', j === i)); });
})();
