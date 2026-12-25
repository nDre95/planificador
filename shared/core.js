/* Núcleo compartido: datos, fechas, idioma, métricas y renderizado. */
(function () {
  const P = (window.P = window.P || {});
  const KEY = 'planner.v1';
  const PREVIEW = new URLSearchParams(location.search).has('preview');
  P.preview = PREVIEW; P.design = location.pathname.split('/').slice(-2)[0] || 'proyecto';
  let S = null, ver = 0;
  Object.defineProperty(P, 'S', { get: () => S });

  /* ---------- utilidades ---------- */
  P.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  P.id = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  P.clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  P.rng = seed => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  P.calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (P.$ = (s, r) => (r || document).querySelector(s));
  P.$$ = (s, r) => [...(r || document).querySelectorAll(s)];

  /* ---------- fechas (siempre 'AAAA-MM-DD' en hora local) ---------- */
  const p2 = n => String(n).padStart(2, '0');
  P.iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  P.date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  P.today = () => P.iso(new Date());
  P.add = (s, n) => { const d = P.date(s); d.setDate(d.getDate() + n); return P.iso(d); };
  P.monday = s => P.add(s, -((P.date(s).getDay() + 6) % 7));
  P.week = s => { const m = P.monday(s); return [0, 1, 2, 3, 4, 5, 6].map(i => P.add(m, i)); };
  P.diff = (a, b) => Math.round((P.date(b) - P.date(a)) / 864e5);
  const loc = () => (P.lang === 'es' ? 'es-ES' : 'en-GB');
  P.fmt = (s, o) => new Intl.DateTimeFormat(loc(), o).format(typeof s === 'string' ? P.date(s) : s);
  P.wd = (s, len) => P.fmt(s, { weekday: len || 'short' }).replace('.', '');
  P.long = s => { const f = P.fmt(s, { weekday: 'long', day: 'numeric', month: 'long' }); return f[0].toUpperCase() + f.slice(1); };
  P.month = s => { const f = P.fmt(s, { month: 'long', year: 'numeric' }).replace(' de ', ' '); return f[0].toUpperCase() + f.slice(1); };
  P.num = (n, d) => new Intl.NumberFormat(loc(), { maximumFractionDigits: d ?? 1 }).format(n);
  /* totales sin céntimos; cada apunte, siempre con dos decimales */
  const money = (n, d) => new Intl.NumberFormat(loc(), { style: 'currency', currency: S.settings.currency, minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  P.cash2 = n => money(n, 2); P.cash = n => (n && Math.abs(n) < 1 ? P.cash2(n) : money(Math.round(n) || 0, 0));
  P.slotNow = () => { const h = new Date().getHours(); return h < 13 ? 'morning' : h < 20 ? 'afternoon' : 'evening'; };
  P.slots = ['morning', 'afternoon', 'evening'];

  /* ---------- idioma ---------- */
  Object.defineProperty(P, 'lang', { get: () => (S && S.settings.lang) || P._lang || ((navigator.language || 'es').startsWith('es') ? 'es' : 'en') });
  P.t = (k, v) => { const e = P.T[k]; let s = e ? e[P.lang === 'es' ? 0 : 1] : k; if (v) for (const x in v) s = s.replaceAll('{' + x + '}', v[x]); return s; };
  /* Los ejemplos guardan una clave (k) para poder traducirse; al editarlos pasan a texto propio. */
  P.nm = (o, f) => { f = f || 'name'; return o['k_' + f] ? P.t(o['k_' + f]) : o[f] || ''; };
  P.setNm = (o, f, v) => { if (v !== P.nm(o, f)) { delete o['k_' + f]; o[f] = v; } };

  P.areas = ['health', 'mind', 'work', 'money', 'home', 'social', 'growth', 'travel', 'creative'];
  P.flowers = ['daisy', 'anemone', 'lupin', 'tulip', 'cosmos', 'bell'];
  P.colors = ['blue', 'coral', 'violet', 'sage', 'amber', 'peach', 'orchid', 'rose', 'teal'];

  /* ---------- estado ---------- */
  const blank = () => ({ v: 1, settings: { name: '', lang: P.lang, currency: 'EUR', motto: '', k_motto: 'motto0', booksTarget: 12 }, habits: [], log: {}, tasks: [], goals: [], energy: {}, mood: {}, sleep: {}, stress: {}, tags: {}, songs: {}, moments: {}, journal: {}, breathe: {}, notes: [], media: [], workouts: [], weight: {}, recipes: [], meals: {}, foodGoal: { kcal: 2200, p: 130 }, events: [], trips: [], budgets: {}, profile: { self: {}, focus: '', about: '' }, money: [], vision: [], reviews: {}, badges: {}, countdown: null, sleepLog: {}, body: {}, routines: [], trainPlan: {}, foodLog: {}, foods: [], plans: [], fixed: [], challenges: [], tasteLog: {}, extra: {} });
  function normalize(o) {
    if (!o || typeof o !== 'object' || !o.settings || !Array.isArray(o.habits) || !Array.isArray(o.tasks)) return null;
    const b = blank();
    for (const k in b) if (o[k] === undefined || (b[k] !== null && (o[k] === null || typeof o[k] !== typeof b[k] || Array.isArray(b[k]) !== Array.isArray(o[k])))) o[k] = b[k]; else if (Array.isArray(b[k])) o[k] = o[k].filter(x => x && typeof x === 'object');
    /* registros por día: solo fechas y valores posibles */
    ['log', 'energy', 'mood', 'sleep', 'stress', 'tags', 'moments', 'journal', 'breathe', 'meals', 'sleepLog', 'foodLog', 'tasteLog'].forEach(k => { for (const d in o[k]) if (!/^\d{4}-\d\d-\d\d$/.test(d) || o[k][d] === null) delete o[k][d]; });
    const nums = (k, lo, hi) => { for (const d in o[k]) { const v = +o[k][d]; if (v >= lo && v <= hi) o[k][d] = v; else delete o[k][d]; } }; nums('mood', 1, 5); nums('stress', 1, 5); nums('energy', 0, 100); nums('sleep', 0, 24); for (const d in o.mood) o.mood[d] = Math.round(o.mood[d]); for (const d in o.stress) o.stress[d] = Math.round(o.stress[d]);
    for (const d in o.moments) { const L = Array.isArray(o.moments[d]) ? o.moments[d].filter(x => x && +x.m >= 1 && +x.m <= 5).map(x => Object.assign(x, { m: Math.round(+x.m) })) : []; if (L.length) o.moments[d] = L; else delete o.moments[d]; }
    for (const d in o.songs) { const x = o.songs[d]; if (!/^\d{4}-\d\d-\d\d$/.test(d) || !x || typeof x.title !== 'string' || !x.title.trim()) { delete o.songs[d]; continue; } o.songs[d] = { title: x.title.slice(0, 160), by: String(x.by || '').slice(0, 120), img: P.okCover && P.okCover(x.img) ? x.img : '' }; }
    const area = (x, z) => { if (!P.areas.includes(x.area)) x.area = z; }; o.habits.forEach(h => area(h, 'growth')); o.tasks.forEach(k => area(k, 'home')); o.goals.forEach(g => { area(g, ''); g.year = +g.year || new Date().getFullYear(); if (g.kind !== 'number' && !Array.isArray(g.ms)) g.ms = []; });
    o.settings = Object.assign(b.settings, o.settings);
    if (!['es', 'en'].includes(o.settings.lang)) o.settings.lang = 'es';
    try { new Intl.NumberFormat('es', { style: 'currency', currency: o.settings.currency }); } catch (e) { o.settings.currency = 'EUR'; }
    o.habits.forEach(h => { h.target = Math.max(1, +h.target || 1); if (!P.colors.includes(h.color)) h.color = 'blue'; if (!P.flowers.includes(h.flower)) h.flower = 'daisy'; });
    const okImg = x => /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(x);
    o.vision = o.vision.filter(x => !x.img || okImg(x.img));
    o.recipes = o.recipes.filter(x => x && x.id); o.recipes.forEach(x => { if (x.img && !okImg(x.img)) delete x.img; if (x.page && !/^https?:\/\//i.test(x.page)) delete x.page; });
    o.media.forEach(x => { if (x.img && !okImg(x.img) && !(P.okCover && P.okCover(x.img))) delete x.img; });
    o.trips.forEach(x => (x.photos = (x.photos || []).filter(okImg)));
    return o;
  }
  P.save = () => { ver++; if (PREVIEW) return true; try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { P.toast(P.t('full')); return false; } };
  P.load = () => { try { S = normalize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { S = null; } if (!S && PREVIEW) S = P.seed(); ver++; return !!S; };
  P.start = (withExamples, name) => { S = withExamples ? P.seed() : blank(); S.settings.name = name || ''; P.save(); };
  P.replace = o => { let n = null; try { n = normalize(o); } catch (e) { } if (!n) return false; S = n; return P.save(); };
  P.setLang = l => { P._lang = l; if (S) { S.settings.lang = l; P.save(); } document.documentElement.lang = l; };
  /* una meta ligada a un hábito se cumple sola al llegar al 100 % */
  const linked = () => S.goals.forEach(g => { if (g.kind !== 'number' || !g.link || !P.find('habits', g.link)) return; const p = P.goalPct(g); if (p >= 1 && !g.achieved) { g.achieved = P.today(); if (P.won) P.won(); P.toast(P.t('xp_goal')); } else if (p < 1 && g.achieved === P.today()) g.achieved = null; });
  /* dentro de un cambio: lo memorizado ya no vale */
  P.fresh = () => { ver++; };
  P.change = (fn, undo) => {
    const before = undo ? JSON.stringify(S) : null;
    fn(S); ver++; linked(); P.checkBadges(); P.save(); P.draw();
    if (undo) P.toast(undo, { label: P.t('undo'), fn: () => { S = JSON.parse(before); P.save(); P.draw(); } });
  };
  addEventListener('storage', e => { if (e.key === KEY && !PREVIEW) { P.load(); if (S) P.draw(); else location.reload(); } });
  P.find = (list, id) => S[list].find(x => x.id === id);

  /* ---------- memo por versión de datos ---------- */
  const memo = {}; let mv = -1;
  const cached = P.cached = (k, fn) => { if (mv !== ver) { for (const x in memo) delete memo[x]; mv = ver; } return k in memo ? memo[k] : (memo[k] = fn()); };

  /* ---------- métricas ---------- */
  P.val = (h, d) => (S.log[d] && S.log[d][h.id]) || 0;
  P.weekHit = (h, d) => P.week(d).some(x => P.val(h, x) >= h.target);
  P.isDone = (h, d) => (h.per === 'week' ? P.weekHit(h, d) : P.val(h, d) >= h.target);
  P.frac = (h, d) => (P.isDone(h, d) ? 1 : P.clamp(P.val(h, d) / h.target, 0, 1));
  P.setVal = (h, d, v) => { S.log[d] = S.log[d] || {}; v = Math.max(0, Math.round(v * 100) / 100); if (v) S.log[d][h.id] = v; else delete S.log[d][h.id]; if (!Object.keys(S.log[d]).length) delete S.log[d]; };
  P.toggleHabit = (h, d) => { if (P.isDone(h, d)) { if (h.per === 'week') P.week(d).forEach(x => P.setVal(h, x, 0)); else P.setVal(h, d, 0); } else P.setVal(h, d, h.target); };
  P.alive = (h, d) => !h.created || h.created <= d;
  P.dayPct = d => cached('dp' + d, () => { const hs = S.habits.filter(h => h.per !== 'week' && P.alive(h, d)); return hs.length ? hs.filter(h => P.val(h, d) >= h.target).length / hs.length : 0; });
  P.streak = h => cached('st' + h.id, () => {
    let d = P.today(), n = 0; const step = h.per === 'week' ? 7 : 1;
    if (!P.isDone(h, d)) d = P.add(d, -step);
    while (P.isDone(h, d) && n < 4000) { n++; d = P.add(d, -step); }
    return n;
  });
  P.bestStreak = () => cached('bs', () => Math.max(0, ...S.habits.filter(h => h.per !== 'week').map(P.streak)));
  P.linkSum = g => {
    const h = g.link && P.find('habits', g.link); if (!h) return 0;
    let s = 0; for (const d in S.log) if (d >= g.created) { const v = P.val(h, d); s += h.type === 'check' ? (v ? 1 : 0) : h.type === 'min' ? v / 60 : v; }
    return s;
  };
  P.goalVal = g => cached('gv' + g.id, () => (g.value || 0) + P.linkSum(g));
  /* si el área filtrada se queda sin metas, se quita el filtro */
  P.goalFilter = () => { if (P.ui.ga && !S.goals.some(g => g.area === P.ui.ga)) P.ui.ga = ''; };
  P.goalPct = g => cached('gp' + g.id, () => g.kind === 'number' ? P.clamp(P.goalVal(g) / (g.target || 1), 0, 1) : g.ms.length ? g.ms.filter(m => m.done).length / g.ms.length : g.achieved ? 1 : 0);
  P.syncGoal = g => { ver++; const p = P.goalPct(g); if (p >= 1 && !g.achieved) { g.achieved = P.today(); return true; } if (p < 1) g.achieved = null; return false; };
  P.goalAmount = (g, v) => (g.unit === '$' ? P.cash(v) : `${P.num(v)}${g.unit || g.k_unit ? ' ' + P.nm(g, 'unit') : ''}`);
  /* «59 de 100 sesiones»: la unidad va una sola vez */
  P.goalOf = g => [P.num(P.goalVal(g)), P.goalAmount(g, g.target)];
  P.areaPct = (a, y) => { const gs = S.goals.filter(g => g.area === a && (!y || +g.year === y)); return gs.length ? gs.reduce((s, g) => s + P.goalPct(g), 0) / gs.length : null; };
  P.tasksOn = d => S.tasks.filter(t => t.date === d);
  P.booksDone = y => S.media.filter(b => b.type === 'book' && b.status === 'done' && (!y || (b.logs[0] || '').startsWith(String(y))));
  P.open = () => S.tasks.filter(t => !t.done);
  P.overdue = () => S.tasks.filter(t => !t.done && t.date && t.date < P.today());
  P.byTime = (a, b) => (a.time || '99') .localeCompare(b.time || '99');
  P.avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  P.energyIn = ds => P.avg(ds.map(d => S.energy[d]).filter(x => x !== undefined));

  /* XP: se calcula a partir de los datos, así nunca se descuadra al desmarcar. */
  P.xpMap = () => cached('xp', () => {
    const m = {}, a = (d, n) => { if (d) m[d] = (m[d] || 0) + n; }, by = {}; S.habits.forEach(h => (by[h.id] = h));
    for (const d in S.log) for (const id in S.log[d]) if (by[id] && S.log[d][id] >= by[id].target) a(d, 20);
    S.tasks.forEach(t => t.hv === undefined && a(t.done, 10));
    S.goals.forEach(g => { g.ms.forEach(x => a(x.done, 40)); a(g.achieved, 100); });
    for (const d in S.journal) if (S.journal[d]) a(d, 15);
    for (const d in S.mood) a(d, 5);
    for (const d in S.breathe) a(d, 10);
    for (const d in S.stress) a(d, 5);
    S.workouts.forEach(w => a(w.date, 20));
    S.media.forEach(x => x.logs.forEach(d => a(d, 5)));
    for (const w in S.reviews) a(S.reviews[w].at, 50);
    return m;
  });
  P.xp = d => P.xpMap()[d] || 0;
  P.level = () => cached('lv', () => {
    let x = Object.values(P.xpMap()).reduce((a, b) => a + b, 0), n = 1;
    while (n < 13 && x >= n * 400) { x -= n * 400; n++; }
    return { n, xp: x, need: n * 400, name: P.lvName(n), next: P.lvName(Math.min(13, n + 1)) };
  });
  P.lvName = n => P.levels[n - 1][P.lang === 'es' ? 0 : 1];

  /* insignias */
  const doneDays = f => { let n = 0; for (const d in S.log) if (f(d)) n++; return n; };
  P.badgeDefs = [
    ['first', 'sprout', 1, () => doneDays(() => 1) > 0], ['week', 'flame', 2, () => P.bestStreak() >= 7], ['month', 'flame', 3, () => P.bestStreak() >= 30], ['hundred', 'dawn', 3, () => P.bestStreak() >= 100],
    ['perfect', 'star', 1, () => S.habits.length > 2 && doneDays(d => P.dayPct(d) === 1) > 0], ['water', 'drops', 2, () => { const h = S.habits.find(x => x.role === 'water'); return h && doneDays(d => P.val(h, d) >= h.target) >= 30; }],
    ['diary', 'journal', 1, () => Object.values(S.journal).some(Boolean)], ['story', 'pen', 2, () => Object.values(S.journal).filter(Boolean).length >= 30], ['calm', 'leaf', 2, () => Object.keys(S.breathe).length >= 5],
    ['book', 'book', 1, () => P.booksDone().length > 0], ['worm', 'book', 2, () => P.booksDone().length >= 10], ['step', 'peak', 2, () => S.goals.reduce((n, g) => n + g.ms.filter(m => m.done).length, 0) >= 5],
    ['goal', 'trophy', 3, () => S.goals.some(g => g.achieved)], ['vision', 'image', 1, () => S.vision.length >= 3], ['money', 'receipt', 1, () => S.money.length >= 10], ['saver', 'piggy', 1, () => S.money.filter(m => m.type === 'save').length >= 3],
    ['fresh', 'sparkle', 1, () => Object.keys(S.reviews).length > 0], ['tasks', 'check', 2, () => S.tasks.filter(t => t.done).length >= 100]
  ].map(([id, icon, tier, test]) => ({ id, icon, tier, test }));
  P.checkBadges = quiet => {
    ver++;
    P.badgeDefs.forEach(b => { if (!S.badges[b.id] && b.test()) { S.badges[b.id] = P.today(); if (!quiet) setTimeout(() => P.toast(P.t('newbadge') + ': ' + P.t('b_' + b.id)), 900); } });
  };

  /* datos del cuerpo con valores de partida mientras no se rellenan en Ajustes */
  P.bodyData = () => { const b = S.body || {}, w = Object.keys(S.weight).sort().pop(), y = +P.today().slice(0, 4); return { kg: +(w ? S.weight[w] : b.kg) || 75, h: +b.h || 175, age: b.born ? y - +String(b.born).slice(0, 4) : +b.age || 30, sex: b.sex || '', act: +b.act || 1.4, aim: b.aim || 'keep', tw: +b.tw || 0, days: +b.days || 3, level: b.level || 'mid', gear: b.gear || 'gym', known: !!(b.h && (b.born || b.age) && b.sex) }; };
  /* el mes que paga cada movimiento: la nómina cobrada a final de mes es para vivir el siguiente */
  P.moneyMonth = x => { const m = x.date.slice(0, 7), e = (S.extra || {}).dinero || {}; if (x.type !== 'in' || (x.cat && x.cat !== 'salary') || e.nomsig === false || +x.date.slice(8) < 20) return m; return P.iso(new Date(+m.slice(0, 4), +m.slice(5), 1)).slice(0, 7); };
  P.tripSpent = x => S.money.filter(m => m.type === 'out' && (m.trip === x.id || (!m.trip && m.cat === 'travel' && x.from && m.date >= x.from && m.date <= (x.to || x.from)))).reduce((a, m) => a + m.amount, 0);
  /* las mismas pestañas en todos los diseños; en Ajustes se ordenan y se ocultan */
  P.navIcon = { vision: P.design === 'invierno' ? 'tree' : 'dash', today: 'dash', todo: 'list', habits: 'check', calendar: 'calendar', goals: 'peak', wellbeing: 'pulse', journal: 'pen', gym: 'dumbbell', recipes: 'cup', health: 'heart', learn: 'book', money: 'wallet', media: 'play', trips: 'plane', wardrobe: 'shirt', board: 'image', notes: 'note', reset: 'reset', profile: 'people', settings: 'gear' };
  P.navAll = () => ['today', 'todo', 'habits', 'calendar', 'goals', 'wellbeing', 'journal', 'gym', 'recipes', 'health', 'learn', 'money', 'media', 'trips', 'wardrobe', 'board', 'notes', 'reset', 'profile'].filter(k => k === 'today' || !P.sections || P.sections[k] || !/health|learn|wardrobe/.test(k)).filter(k => !P.navOf || P.navOf(k) === k);
  P.navKeys = () => { const all = P.navAll(), n = S.settings.nav || {}, off = n.off || [], o = (n.order || []).filter(k => all.includes(k)); return o.concat(all.filter(k => !o.includes(k))).filter(k => k === 'today' || !off.includes(k)); };
  /* saludo con el nombre de Ajustes, y la frase propia solo si la has escrito tú */
  P.greet = () => { const h = new Date().getHours(), n = (S.settings.name || '').trim(); return P.t(h < 6 ? 'gn' : h < 13 ? 'gm' : h < 20 ? 'ga' : h < 21 ? 'ge' : 'gn') + (n ? ', ' + P.esc(n) : ''); };
  P.motto = () => { const m = P.nm(S.settings, 'motto').trim(); return /^(Merezco \*?disfrutar|I deserve to \*?enjoy)/.test(m) ? '' : P.esc(m).replace(/\*(.+?)\*/g, '<em>$1</em>'); };
  P.navName = k => { if (k === 'today' || k === 'vision') return 'Dashboard'; if (k === 'level') return P.t('lvl_t'); if (k === 'area') return P.t('lifeareas'); const q = P.T['nx_' + k]; return q ? P.t('nx_' + k) : P.t(k); };
  P.role = r => S.habits.find(h => h.role === r);
  P.sleepOn = d => S.sleep[d] ?? (P.role('sleep') && P.val(P.role('sleep'), d)) ?? 0;
  P.setSleep = (d, v) => { if (v) S.sleep[d] = v; else delete S.sleep[d]; const h = P.role('sleep'); if (h) P.setVal(h, d, v); };
  P.tagList = ['workhard', 'friends', 'family', 'partner', 'sport', 'outside', 'alone', 'ill', 'badsleep', 'screens', 'travel', 'rest'];
  P.val2 = (o, id, d) => (o.log[d] && o.log[d][id]) || 0;
  P.cats = ['home', 'food', 'eatout', 'transport', 'subs', 'shop', 'health', 'fun', 'travel', 'other'];

  /* ---------- ejemplos ---------- */
  P.seed = () => {
    const o = blank(), T = P.today(), Y = +T.slice(0, 4), r = P.rng(27), H = (k, icon, area, color, flower, type, target, unit, x) => Object.assign({ id: 'h_' + k, k_name: 'h_' + k, icon, area, color, flower, type, target, per: 'day', created: P.add(T, -132) }, unit ? { k_unit: unit } : {}, x || {});
    o.habits = [H('water', 'glass', 'health', 'blue', 'bell', 'count', 8, 'u_glass', { role: 'water' }), H('gym', 'dumbbell', 'health', 'coral', 'daisy', 'min', 45, 'u_min', { role: 'gym' }), H('sleep', 'moon', 'health', 'violet', 'anemone', 'count', 8, 'u_hour', { role: 'sleep' }), H('medit', 'lotus', 'mind', 'sage', 'lupin', 'min', 10, 'u_min'), H('read', 'book', 'growth', 'amber', 'tulip', 'count', 20, 'u_page', { step: 5 }), H('deep', 'laptop', 'work', 'blue', 'bell', 'min', 120, 'u_min'), H('am', 'sparkle', 'health', 'peach', 'tulip', 'check', 1), H('pm', 'sparkle', 'health', 'orchid', 'cosmos', 'check', 1), H('nospend', 'piggy', 'money', 'sage', 'lupin', 'check', 1), H('family', 'phone', 'social', 'rose', 'lupin', 'check', 1, null, { per: 'week' }), H('lang', 'lang', 'growth', 'teal', 'daisy', 'min', 20, 'u_min'), H('vit', 'pill', 'health', 'amber', 'cosmos', 'check', 1), H('clean', 'home', 'home', 'rose', 'anemone', 'check', 1)];
    const p = { water: .62, gym: .42, sleep: .66, medit: .7, read: .66, deep: .5, am: .9, pm: .75, nospend: .45, lang: .45, vit: .8, clean: .35 }, run = { water: 28, sleep: 3, medit: 17, read: 10, deep: 16, am: 47, pm: 9, vit: 12, clean: 2 };
    for (let i = 131; i >= 1; i--) {
      const d = P.add(T, -i), L = {};
      o.habits.forEach(h => { const k = h.id.slice(2); if (k === 'family') { if (i % 7 === 3 && i < 36) L[h.id] = 1; return; } const hit = run[k] ? (i <= run[k] ? 1 : i === run[k] + 1 ? 0 : r() < p[k]) : i === 1 ? 0 : r() < p[k]; if (hit) L[h.id] = h.role === 'sleep' ? 8 + (r() < .3 ? 1 : 0) : h.target; else if (h.role === 'sleep') L[h.id] = 5 + Math.floor(r() * 3); else if (h.type !== 'check' && r() < .5) L[h.id] = Math.max(1, Math.round(h.target * r() * .8)); });
      o.log[d] = L;
    }
    o.log[T] = { h_water: 5, h_sleep: 8, h_medit: 10, h_read: 8, h_deep: 45, h_am: 1 };
    const start = `${Y}-01-01`, n = P.diff(start, T);
    for (let i = 0; i <= n; i++) { const d = P.add(start, i); if (r() < .88 || i > n - 6) o.energy[d] = P.clamp(Math.round((58 + 22 * Math.sin(i / 24) + (r() - .5) * 44) / 5) * 5, 10, 100); if (i > n - 120 && r() < .7 && i < n) o.mood[d] = 1 + Math.floor(P.clamp(r() * 3.4 + 1.4, 0, 4)); }
    [[4, 2, 'j_ex1'], [2, 1, 'j_ex2'], [1, 0, 'j_ex3']].forEach(([a, b, k]) => (o.journal[P.add(T, -a)] = P.t(k)));
    const tk = (k, area, off, slot, x) => o.tasks.push(Object.assign({ id: 't_' + o.tasks.length, k_title: 't_' + k, area, date: off === null ? null : P.add(T, off), slot: slot || null, time: '', flag: false, done: null }, x || {}));
    tk('frame', 'home', 0, 'morning'); tk('invoice', 'work', 0, 'morning', { flag: true }); tk('maria', 'social', 0, 'afternoon'); tk('gift', 'home', 0, 'afternoon'); tk('yoga', 'health', 0, 'evening', { time: '19:30' }); tk('read', 'growth', 0, 'evening');
    tk('plan', 'work', 0, 'morning', { done: T }); tk('drawer', 'home', 0, 'morning', { done: T });
    tk('dentist', 'health', 2, 'morning', { time: '09:30' }); tk('flight', 'travel', 4, 'evening'); tk('photos', 'creative', null); tk('drawer', 'home', null);
    const pool = [['frame', 'home'], ['maria', 'social'], ['yoga', 'health'], ['read', 'growth'], ['invoice', 'work'], ['photos', 'creative']];
    for (let i = 1; i < 60; i++) for (let j = 0; j < 1 + Math.floor(r() * 2.4); j++) { const [k, a] = pool[Math.floor(r() * pool.length)], d = P.add(T, -i); tk(k, a, -i, P.slots[Math.floor(r() * 3)], { done: d }); }
    const gl = (k, icon, area, year, dl, x) => o.goals.push(Object.assign({ id: 'g_' + k, k_title: 'g_' + k, k_why: 'gw_' + k, icon, area, year, deadline: dl, kind: 'number', value: 0, target: 1, ms: [], link: null, achieved: null, created: T }, x));
    const ms = (ks, d) => ks.map((k, i) => ({ id: k, k_t: k, done: i < d ? P.add(T, -20 + i * 6) : null }));
    gl('medit', 'leaf', 'mind', Y, `${Y + 1}-03-31`, { value: 59, target: 100, k_unit: 'u_session', link: null }); gl('news', 'rocket', 'work', Y, `${Y + 1}-04-30`, { kind: 'ms', ms: ms(['ms_n1', 'ms_n2', 'ms_n3', 'ms_n4', 'ms_n5'], 2) }); gl('half', 'feet', 'health', Y, `${Y + 1}-05-31`, { kind: 'ms', ms: ms(['ms_r1', 'ms_r2', 'ms_r3', 'ms_r4', 'ms_r5'], 3) });
    gl('books', 'book', 'growth', Y, `${Y}-12-31`, { value: 11, target: 24, k_unit: 'u_book' }); gl('save', 'piggy', 'money', Y, `${Y + 1}-10-31`, { value: 3900, target: 6000, unit: '$' }); gl('trip', 'plane', 'travel', Y, `${Y + 1}-02-01`, { kind: 'ms', ms: ms(['ms_t1', 'ms_t2', 'ms_t3'], 1) }); gl('paint', 'palette', 'creative', Y, null, { value: 3, target: 12 });
    [['Piranesi', 'Susanna Clarke'], ['The Midnight Library', 'Matt Haig'], ['Hábitos atómicos', 'James Clear'], ['Circe', 'Madeline Miller'], ['Deep Work', 'Cal Newport'], ['Normal People', 'Sally Rooney'], ['The Overstory', 'Richard Powers'], ['Nada', 'Carmen Laforet'], ['Quiet', 'Susan Cain'], ['Pedro Páramo', 'Juan Rulfo'], ['Kitchen', 'Banana Yoshimoto']].forEach(([title, author], i) => { const f = P.add(T, -12 - i * 29); o.media.push({ id: 'b_' + i, type: 'book', title, by: author, status: 'done', rating: 3 + (i * 7) % 3, review: '', mood: 3 + i % 3, logs: [f < start ? start : f] }); });
    [['book', 'Rayuela', 'Julio Cortázar', 'now', 0, 0, []], ['book', 'The Waves', 'Virginia Woolf', 'want', 0, 0, []],
      ['film', 'Arrival', 'Denis Villeneuve', 'done', 5, 5, [3]], ['film', 'Blade Runner 2049', 'Denis Villeneuve', 'done', 5, 4, [11]], ['film', 'Perfect Days', 'Wim Wenders', 'done', 4, 5, [19]], ['film', 'Volver', 'Pedro Almodóvar', 'done', 4, 4, [33]], ['film', 'Dune', 'Denis Villeneuve', 'want', 0, 0, []],
      ['series', 'Severance', 'Dan Erickson', 'now', 4, 4, [1, 8, 15]], ['series', 'The Bear', 'Christopher Storer', 'done', 5, 3, [24, 25, 27]], ['music', 'In Rainbows', 'Radiohead', 'done', 5, 4, [2, 9, 16, 30]], ['music', 'El mal querer', 'Rosalía', 'done', 4, 5, [6, 13]], ['music', 'Discovery', 'Daft Punk', 'done', 5, 5, [5, 12, 21]]
    ].forEach(([type, title, by, status, rating, mood, off], i) => o.media.push({ id: 'x_' + i, type, title, by, status, rating, mood, review: '', logs: off.map(n => P.add(T, -n)) }));
    o.media.find(x => x.title === 'Arrival').k_review = 'ex_rev'; o.settings.booksTarget = 24;
    const mo = (d, type, amount, k, cat) => o.money.push({ id: 'm_' + o.money.length, date: d, type, amount, k_label: k, cat: cat || null });
    for (let m = 0; m < 4; m++) { const b = new Date(Y, +T.slice(5, 7) - 1 - m, 1), D = x => P.iso(new Date(b.getFullYear(), b.getMonth(), x)); [[1, 'in', 2150, 'x_salary'], [2, 'out', 720, 'x_rent', 'home'], [3, 'save', 300, 'x_save'], [4, 'out', 12.99, 'x_stream', 'subs'], [4, 'out', 29.9, 'x_gymfee', 'health'], [5, 'out', 64.2 + m * 2, 'x_food', 'food'], [7, 'out', 10.99, 'x_musicsub', 'subs'], [9, 'out', 40, 'x_train', 'transport'], [10, 'out', m ? 31 : 58.4, 'x_dinner', 'eatout'], [12, 'out', 71.35, 'x_food', 'food'], [15, 'out', m ? 38.5 : 66.2, 'x_cafe', 'eatout'], [17, 'out', m ? 45 : 129, 'x_clothes', 'shop'], [19, 'out', 58.9, 'x_food', 'food']].forEach(([x, a, n2, k, c]) => D(x) <= T && mo(D(x), a, Math.round(n2 * 100) / 100, k, c)); }
    o.notes = [{ id: 'n1', k_title: 'nt_1', k_text: 'nt_1b', c: 0, at: T }, { id: 'n2', k_title: 'nt_2', k_text: 'nt_2b', c: 1, at: T }];
    o.vision = [{ id: 'v1', k_cap: 'vb_1', art: 0 }, { id: 'v2', k_cap: 'vb_2', art: 1 }, { id: 'v3', k_cap: 'vb_3', art: 2 }];
    o.countdown = { k_name: 'cd_ph', date: `${Y + 1}-02-01` };
    for (let i = 1; i < 9; i++) o.breathe[P.add(T, -i * 5)] = 3;
    o.reviews[P.monday(P.add(T, -7))] = { at: P.add(P.monday(T), -1), well: '', love: ['g_news'], intention: '' };
    for (let i = 1; i < 70; i++) { const d = P.add(T, -i), m = o.mood[d]; if (m && r() < .85) o.stress[d] = P.clamp(Math.round(5.6 - m + (r() - .5) * 2.2 - (P.val2(o, 'h_gym', d) ? .5 : 0)), 1, 5); if (m && r() < .6) o.tags[d] = P.tagList.filter(() => r() < .22).slice(0, 3); }
    const rout = [[['bench', 60, 8], ['row', 50, 10], ['press', 35, 8]], [['squat', 80, 6], ['deadlift', 100, 5], ['lunge', 20, 12]], [['pullup', 0, 8], ['bench', 57.5, 10], ['curl', 12, 12]]];
    let wi = 0; for (let i = 84; i >= 1; i -= 2 + (wi % 3 === 0 ? 1 : 0)) { const up = Math.floor((84 - i) / 14) * 2.5; o.workouts.push({ id: 'w_' + wi, date: P.add(T, -i), k_name: ['wn_a', 'wn_b', 'wn_c'][wi % 3], mins: 45 + (wi * 7) % 25, note: '', ex: rout[wi % 3].map(([k, kg, reps]) => ({ k_n: 'ex_' + k, sets: [0, 1, 2].map(j => ({ kg: kg ? kg - 10 + up : 0, reps: reps - (j === 2 ? 1 : 0) })) })) }); wi++; }
    for (let i = 84; i >= 0; i -= 7) o.weight[P.add(T, -i)] = Math.round((74.8 - (84 - i) * .017 + (r() - .5) * .5) * 10) / 10;
    o.meals[T] = [{ id: 'ml1', rid: 'oats', n: 1 }]; o.meals[P.add(T, -1)] = [{ id: 'ml2', rid: 'yogurt', n: 1 }, { id: 'ml3', rid: 'chicken', n: 1 }, { id: 'ml4', rid: 'salmon', n: 1 }];
    const ev = (k, date, type, x) => o.events.push(Object.assign({ id: 'e_' + k, k_title: 'ev_' + k, date, type, time: '', yearly: type === 'birthday' }, x || {}));
    ev('mum', P.add(T, 6), 'birthday'); ev('lucia', P.add(T, 19), 'birthday'); ev('concert', P.add(T, 9), 'event', { time: '21:00' }); ev('nye', `${Y}-12-31`, 'event', { time: '20:30' });
    o.trips = [{ id: 'tr1', k_title: 'cd_ph', place: 'Lisboa', from: `${Y + 1}-02-01`, to: `${Y + 1}-02-07`, budget: 900, rating: 0, review: '', photos: [], pack: ['pk_1', 'pk_2', 'pk_3', 'pk_4'].map((k, i) => ({ id: k, k_t: k, done: i === 0 })), plan: [['01', 'pl_1'], ['02', 'pl_2'], ['04', 'pl_3']].map(([d, k]) => ({ id: k, date: `${Y + 1}-02-${d}`, k_t: k })) }, { id: 'tr2', title: 'Porto', place: 'Porto', from: P.add(T, -95), to: P.add(T, -91), budget: 450, rating: 4, k_review: 'tr_rev', review: '', photos: [], pack: [], plan: [] }];
    o.profile.self = { health: 3, mind: 3, work: 4, money: 3, home: 2, social: 4, growth: 4, travel: 3, creative: 2 };
    const old = { first: 131, week: 120, diary: 70, perfect: 113, book: 83, month: 90, calm: 76, worm: 89, step: 40, vision: 15, money: 21, saver: 27, fresh: 34, water: 60 };
    const keep = S; S = o; ver++; P.checkBadges(true); ver++; for (const k in o.badges) o.badges[k] = P.add(T, -(old[k] || 9)); S = keep; ver++;
    return o;
  };

  /* ---------- render: compara y actualiza sin recrear, para que las transiciones se vean ---------- */
  function morph(a, b) {
    if (a.tagName === 'CANVAS') return; if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
    for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
    const live = document.activeElement === a;
    if (a.tagName === 'INPUT') { if (!live) a.value = b.getAttribute('value') || ''; if (a.checked !== b.hasAttribute('checked')) a.checked = b.hasAttribute('checked'); return; }
    if (a.tagName === 'TEXTAREA') { if (!live && a.value !== b.textContent) a.value = b.textContent; return; }
    if (a.hasAttribute('data-keep')) return;
    kids(a, b);
  }
  /* en los enlaces y filtros, data-k es su parámetro y no una clave de la fila */
  const kOf = n => (n && n.dataset && n.dataset.k && !['jump', 'set', 'month', 'vital', 'mus'].includes(n.dataset.a) ? n.dataset.k : '');
  function kids(a, b) {
    const keyed = {}; for (const c of a.children) if (kOf(c)) keyed[kOf(c)] = c;
    let cur = a.firstChild;
    for (const n of [...b.childNodes]) {
      const k = kOf(n); let m = k ? keyed[k] : cur;
      if (!k && m && (m.nodeType !== n.nodeType || m.nodeName !== n.nodeName || kOf(m))) m = null;
      if (m && m.nodeName === n.nodeName) { if (m !== cur) a.insertBefore(m, cur); else cur = cur.nextSibling; morph(m, n); if (k) delete keyed[k]; }
      else { if (k) n.classList.add('born'); a.insertBefore(n, cur); }
    }
    while (cur) { const x = cur.nextSibling; cur.remove(); cur = x; }
  }
  P.paint = (el, html, fresh) => {
    if (fresh || !el.firstChild) { el.innerHTML = html; return; }
    const t = document.createElement(el.tagName); t.innerHTML = html; kids(el, t);
  };

  /* ---------- eventos: data-a="accion" ---------- */
  P.actions = {};
  document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el || el.disabled) return; const f = P.actions[el.dataset.a]; if (f) { if (el.tagName === 'A') e.preventDefault(); f(el, el.dataset, e); } });
  document.addEventListener('change', e => { const f = P.actions['ch:' + e.target.dataset.c]; if (f) f(e.target, e.target.dataset, e); });
  document.addEventListener('input', e => { const f = P.actions['in:' + e.target.dataset.i]; if (f) f(e.target, e.target.dataset, e); });
  P.timer = {}; /* guardado con retraso para textos largos */
  P.later = (k, fn, ms) => { clearTimeout(P.timer[k]); P.timer[k] = setTimeout(() => { delete P.timer[k]; fn(); }, ms || 400); };

  /* ---------- avisos ---------- */
  P.toast = (msg, act) => {
    let box = $('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); document.body.append(box); }
    const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = `<span>${P.esc(msg)}</span>`;
    const bye = () => { el.classList.add('out'); setTimeout(() => el.remove(), 350); };
    if (act) { const b = document.createElement('button'); b.type = 'button'; b.textContent = act.label; b.onclick = () => { const d = el.closest('dialog[data-av]'); act.fn(); bye(); if (d && d.close2) d.close2(); }; el.append(b); }
    box.append(el); while (box.children.length > 3) box.firstChild.remove();
    setTimeout(bye, act ? 7000 : 3200);
    /* con una ventana abierta, lo de fuera no se puede pulsar: el aviso pasa dentro y vuelve al cerrarla.
       Si se deshace desde ahí, la ventana se cierra, porque enseñaría lo que ya no es */
    if (act) setTimeout(P.toastIn = () => { const box = $('#toasts'), el = box && box.querySelector('button'); if (!el) return; const d = [...document.querySelectorAll('dialog[open]')].pop(); if (!d || d.classList.contains('out') || !el.isConnected || el.closest('dialog')) return; d.dataset.av = 1; d.append(box); d.addEventListener('close', () => { const o = document.querySelector('body > #toasts'); if (o && o !== box) o.append(...box.children); else document.body.append(box); }, { once: true }); }, 260);
  };

  /* ---------- tooltip para gráficos: data-tip ---------- */
  let tip;
  const showTip = el => { if (!tip) { tip = document.createElement('div'); tip.id = 'tip'; document.body.append(tip); } tip.textContent = el.dataset.tip; const r = el.getBoundingClientRect(); tip.className = 'on'; const w = tip.offsetWidth; tip.style.left = P.clamp(r.left + r.width / 2 - w / 2, 6, innerWidth - w - 6) + 'px'; if (el.closest('.pn')) { tip.style.left = r.right + 14 + 'px'; tip.style.top = r.top + r.height / 2 - tip.offsetHeight / 2 + 'px'; return; } tip.style.top = (r.top < 50 ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + 'px'; };
  document.addEventListener('pointerover', e => { let el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.matches('.pn a:not(.lvb)') && el.closest('.pn').dataset.m !== 'ico') el = null; if (el) showTip(el); else if (tip) tip.className = ''; });
  document.addEventListener('focusin', e => { if (e.target.dataset && e.target.dataset.tip && e.target.matches(':focus-visible')) showTip(e.target); });
  document.addEventListener('focusout', () => tip && (tip.className = '')); addEventListener('hashchange', () => tip && (tip.className = ''));

  /* ---------- partículas ---------- */
  P.burst = (x, y, colors, n) => {
    if (P.calm()) return; const c = document.createElement('canvas'), k = devicePixelRatio || 1; c.className = 'fx'; c.width = innerWidth * k; c.height = innerHeight * k; document.body.append(c); const g = c.getContext('2d'); g.scale(k, k);
    const ps = Array.from({ length: n || 26 }, () => { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 4.5; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, r: 2 + Math.random() * 4, a: Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)] }; });
    const t0 = performance.now(); (function f(t) { const q = (t - t0) / 1100; g.clearRect(0, 0, innerWidth, innerHeight); if (q >= 1) return c.remove(); g.globalAlpha = 1 - q * q; ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .11; p.vx *= .98; p.a += .1; g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * .5, p.a, 0, 7); g.fill(); }); requestAnimationFrame(f); })(t0);
  };

  /* ---------- arranque ---------- */
  P.boot = draw => {
    P.draw = draw; document.documentElement.lang = P.lang;
    if (P.load()) { P.checkBadges(true); document.documentElement.lang = P.lang; draw(true); } else P.welcome(() => { document.documentElement.lang = P.lang; draw(true); });
    if (PREVIEW) { const b = document.createElement('div'); b.id = 'prb'; b.textContent = P.t('prb'); document.body.append(b); }
    let day = P.today(); setInterval(() => { if (S && P.today() !== day) { day = P.today(); P.newDay && P.newDay(); P.draw(); } }, 30000);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !PREVIEW) navigator.serviceWorker.register('../sw.js').catch(() => {});
  };
})();
