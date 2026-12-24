/* Versión C: Invierno */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions, $ = P.$, L = (es, en) => (P.lang === 'es' ? es : en), lk = P.link;
  const AC = (P.areaColor = { health: '#cf7f28', mind: '#4f86a3', work: '#86699e', money: '#5a8a5b', home: '#a9822f', social: '#c75f58', growth: '#37897f', travel: '#4678a8', creative: '#c9592f' });
  Object.assign(P.vitColor, { sleep: '#7d74b0', mood: '#c75f74', calm: '#4f8fb0', energy: '#cf7f28', food: '#6f8f3c', body: '#c9592f', disc: '#a9822f', focus: '#37897f', save: '#5a8a5b' });
  P.onDark = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .55 + 255 * .45).toString(16).padStart(2, '0')).join('');
  /* árbol y hoy son la misma pestaña: «vision»; «today» lleva a ella */
  const nm = P.navName;
  Object.assign(P.T, {
    nav_vision: ['Árbol', 'Tree'], in_root: ['Volver al árbol', 'Back to the tree'], in_go: ['Abrir {n}', 'Open {n}'], in_feel: ['Cómo estás', 'How you are'],
    nav_calendar: ['Calendario', 'Calendar'], nav_recipes: ['Nutrición', 'Nutrition'], nav_money: ['Finanzas', 'Finances'], more: ['Más', 'More'], menu: ['Todas las secciones', 'All sections'],
    in_line: ['{a} de {b} hábitos y {c} de {d} tareas', '{a} of {b} habits and {c} of {d} tasks'], in_ring: ['Tu día', 'Your day'], in_nums: ['{y} en números', '{y} in numbers'], in_areas: ['Metas por área', 'Goals by area'], in_week: ['Energía de la semana', 'This week’s energy'], in_28: ['Últimos 28 días', 'Last 28 days'],
    in_empty: ['Añade tu primer hábito para encender la primera rama.', 'Add your first habit to light the first branch.'], in_pause: ['Hacer una pausa', 'Take a pause'], in_tree: ['Cada punto del árbol es un hábito o una tarea de hoy.', 'Each dot on the tree is one of today’s habits or tasks.'], in_tree2: ['Tus semanas en el árbol', 'Your weeks on the tree'], in_sun2: ['Semana', 'Week'], in_thisw: ['Esta semana', 'This week'], in_avg: ['media {n}%', '{n}% average'], in_done: ['hecho', 'done'], in_pend: ['pendiente', 'to do'], in_slot0: ['nada pendiente', 'nothing pending'], in_nar: ['Toca un punto para ir a su fila.', 'Tap a dot to go to its row.'], in_wid: ['Toca un punto para marcarlo.', 'Tap a dot to tick it.'],
    in_map: ['El relieve de tus semanas', 'The relief of your weeks'], in_map_s: ['Cada cresta es una señal tuya: cuanto más alta y ámbar, mejor fue esa semana.', 'Each ridge is one of your signals: the higher and more amber, the better that week was.'], in_out: ['Pasa por el mapa para leerlo y toca una semana para abrirla.', 'Move over the map to read it, and tap a week to open it.'], in_best: ['Mejor semana', 'Best week'], in_low: ['Más floja', 'Hardest'], in_wk: ['Semana del {d}', 'Week of {d}'], in_nod: ['sin datos', 'no data'], in_few: ['Con unas semanas de registros verás aquí tu relieve.', 'After a few weeks of logging you will see your relief here.'],
    in_open: ['Abrir el día', 'Open the day'], in_free: ['No queda nada pendiente para hoy.', 'Nothing left for today.'], in_hw: ['Hábitos de la semana', 'This week’s habits'],
    hp_vision: [['Junto a cada categoría ves cómo va hoy. Tócala y crecerá su rama.', 'Dentro de cada rama está lo que toca hoy, listo para marcar.', 'Cada cosa que haces es una hoja; con las flechas ves otras semanas.'], ['Next to each category you see how today is going. Tap it and its branch grows.', 'Inside each branch is what today needs, ready to tick.', 'Everything you do is a leaf; use the arrows to see other weeks.']]
  });
  const U = (P.ui = { view: 'vision', br: null, hday: null, hmonth: null }), pct = n => Math.round(n * 100), D = (d, o) => esc(P.fmt(d, o || { day: 'numeric', month: 'short' }));
  P.compact = true;
  const views = {}, add = (a, l) => `<button class="btn main" data-a="${a}">${ic('plus')} ${l}</button>`;
  /* arco de avance, el mismo gesto que el destello de la foto */
  const arc = (f, s) => `<svg viewBox="0 0 40 40" class="arcp" style="--s:${s || 40}px" aria-hidden="true"><path d="M8.700 31.300A16 16 0 1 1 31.300 31.300" pathLength="100"/><path d="M8.700 31.300A16 16 0 1 1 31.300 31.300" class="v" pathLength="100" stroke-dasharray="${f > 0 ? pct(P.clamp(f, .01, 1)) : 0} 200"/></svg>`;
  const motto = P.motto;

  /* ---------- la escena: el árbol de la portada con tu día dentro ---------- */
  P._scene = {};
  const hour = () => P._hour ?? new Date().getHours() + new Date().getMinutes() / 60, hh = h => { const m = Math.round((h * 60) / 30) * 30; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  const ROOTS = () => { const S = P.S, T = P.today(), ts = P.tasksHoy(T), a = ts.filter(k => k.done).length, HB = P.habsOn(T), b = HB.filter(h => P.isDone(h, T)).length; return [['tasks', 'list', t('tasks'), `${a}/${ts.length}`, ts.length ? a / ts.length : 0], ['habits', 'check', t('habits'), `${b}/${HB.length}`, HB.length ? b / HB.length : 0], ['feel', 'heart', t('in_feel'), S.mood[T] ? t('mood' + S.mood[T]) : '–', S.mood[T] ? 1 : 0]].map(([id, i, n, x, f]) => ({ id, i, n, x, f, say: `${n} · ${x}` })); };
  const dayData = () => {
    const S = P.S, T = P.today(), ts = P.tasksHoy(T), I = [], put = (a, k) => { a = AC[a] ? a : 'home'; k.a = a; I.push(k); };
    P.habsOn(T).slice(0, 18).forEach(x => put(x.area, { id: 'h_' + x.id, t: 'h', x, i: x.icon, n: P.nm(x), f: P.isDone(x, T) ? 1 : Math.min(.96, P.frac(x, T)) })); [...ts].sort((a, b) => !!a.done - !!b.done).slice(0, 10).forEach(x => put(x.area, { id: 't_' + x.id, t: 't', x, i: 'list', n: P.nm(x, 'title'), f: x.done ? 1 : 0 }));
    const by = [...new Set(I.map(k => k.a))]; I.sort((a, b) => by.indexOf(a.a) - by.indexOf(b.a)); const all = P.habsOn(T).length + ts.length, dn = P.habsOn(T).filter(x => P.isDone(x, T)).length + ts.filter(k => k.done).length;
    P._dayRing = all ? dn / all : 0; const gr = P.grown()(T), lv = {}, fw = {}; I.forEach(k => { const n = P.clamp(Math.round(150 / Math.max(1, I.length)), 6, 14); lv[k.id] = Math.round(n * (k.f === 1 ? 1 : k.f * .8)); fw[k.id] = k.t === 'h' && k.f === 1 && P.streak(k.x) >= 7 ? 1 : 0; }); return (P._scene.day = { mode: 'day', open: U.view === 'today' ? U.br : null, roots: ROOTS(), h: hour(), ring: all ? dn / all : 0, gr: Object.assign({}, gr, { lv, fw, fr: {} }), items: I, tell: k => [k.n, t('s_' + k.a), k.f === 1 ? t('in_done') : k.t === 'h' && k.x.type !== 'check' ? `${P.num(P.val(k.x, T))} / ${P.num(k.x.target)} ${P.nm(k.x, 'unit') || ''}`.trim() : k.x.time || t('in_pend')].join(' · ') });
  };
  const catData = () => {
    const S = P.S, T = P.today(), W0 = P.week(T)[0], first = [S.log, S.mood, S.energy, S.stress].map(o => Object.keys(o).sort()[0]).filter(Boolean).sort()[0] || T, last = P.clamp(Math.floor(P.diff(P.week(first)[0], W0) / 7), 1, 40), memo = {}, G = P.grown();
    const at = w => memo[w] || (memo[w] = Object.assign({}, P.catWeek(P.add(W0, (w - last) * 7)), { say: w === last ? t('in_thisw') : t('in_wk', { d: P.fmt(P.add(W0, (w - last) * 7), { day: 'numeric', month: 'short' }) }), gr: G(w === last ? T : P.add(W0, (w - last) * 7 + 6)) })), now = at(last);
    /* esta semana, cada nombre del árbol dice cómo va hoy */
    P._by = P.todayBy(); P._by.forEach(x => { if (!now.txt[x.k]) return; now.txt[x.k] = x.x; if (x.f !== null) now.f[x.k] = x.f; });
    return (P._scene.weeks = { mode: 'weeks', open: U.view === 'vision' ? U.br : null, h: hour(), last, gr: now.gr, view: at, items: P.cats14.map(k => ({ id: k, n: P.catName(k), i: P.catIcon[k], f: now.f[k] })), tell: (k, w) => `${k.n} · ${at(w ?? last).txt[k.id]} · ${P.num(at(w ?? last).gr.n[k.id])} ${L('hojas', 'leaves')}` });
  };
  const frame = (id, o, nodes) => { const d = id !== 'day' ? '' : t(innerWidth < 761 ? 'in_nar' : 'in_wid'); return `<figure class="topo" data-scene="${id}" data-k="sc-${id}" data-s="${P.lightNow(o.h)}" role="group" aria-label="${t(id === 'day' ? 'in_tree' : 'in_tree2')}"><canvas aria-hidden="true"></canvas>${nodes}<figcaption>${P.growChip(P.grown()(P.today()))}${id === 'day' ? '' : `<span class="wkn" role="group" aria-label="${t('in_sun2')}"><button data-a="wkStep" data-n="-1" aria-label="${L('Semana anterior', 'Previous week')}">${ic('chevl')}</button><b aria-live="polite">${t('in_thisw')}</b><button data-a="wkStep" data-n="1" disabled aria-label="${L('Semana siguiente', 'Next week')}">${ic('chevr')}</button></span>`}<span class="sro" data-d="${d}">${d}</span></figcaption></figure>`; };
  A.wkStep = (e, d) => P.sceneStep(+d.n);
  const topoW = () => { const o = catData(), x = o.view(o.last).txt; return frame('weeks', o, o.items.map(k => `<button class="tl wk" data-k="v_${k.id}" data-n="${k.id}" data-a="grow" data-id="${k.id}" aria-expanded="${U.br === k.id}" aria-label="${k.n}, ${x[k.id]}" style="--f:${pct(k.f)}%"><i>${P.logo(k.id)}</i><span>${k.n}<b class="tn">${x[k.id]}</b></span></button>`).join('')); };
  /* abrir una rama y volver al árbol: va en la dirección, así el botón de atrás también funciona */
  P.grow = id => { location.hash = U.view + '/' + id; }; P.toTree = () => { if (U.br) location.hash = U.view; };
  A.grow = (e, d) => { if (U.br !== d.id) P.grow(d.id); else if (U.view === 'vision' && d.id !== 'weeks') location.hash = d.id; else P.toTree(); }; A.toTree = () => P.toTree();
  addEventListener('keydown', e => { if (e.key === 'Escape' && U.br && !$('dialog[open]') && !e.defaultPrevented) P.toTree(); });
  A.tnode = (e, d) => { if (e.closest('.nar')) return P.jump({ v: 'vision/' + (d.t === 'h' ? 'habits' : 'todo'), f: `[data-k="${CSS.escape(d.id)}"].${d.t === 'h' ? 'hrow' : 'task'}` }); if (d.t === 'h') A.htog(e, { id: d.id, d: P.today() }); else A.tick(e, d); };
  const dayAll = () => (P._scene.day || dayData()).ring;
  const greet = P.greet;
  const clock = () => new Date().toLocaleTimeString(P.lang, { hour: 'numeric', minute: '2-digit' });
  const line = () => { const T = P.today(), H = P.habsOn(T), ts = P.tasksHoy(T); return t('in_line', { a: H.filter(h => P.isDone(h, T)).length, b: H.length, c: ts.filter(k => k.done).length, d: ts.length }); };

  /* ---------- filas ---------- */
  const task = (k, when) => `<li class="task ${k.done ? 'ok' : ''}" data-k="${esc(k.id)}" style="--c:${AC[k.area] || '#5f8b95'}"><button class="box ${k.done ? 'on' : ''}" data-a="tick" data-id="${esc(k.id)}" aria-pressed="${!!k.done}" aria-label="${k.done ? t('uncheck') : t('checkit')}: ${esc(P.nm(k, 'title'))}">${ic('check')}</button><button class="ttl" data-a="editTask" data-id="${esc(k.id)}">${esc(P.nm(k, 'title'))}<small>${[when ? D(k.date, { weekday: 'short', day: 'numeric', month: 'short' }) : '', k.time ? esc(k.time) : '', t('s_' + (k.area || 'home'))].filter(Boolean).join(' · ')}</small></button><button class="flag ibtn ${k.flag ? 'on' : ''}" data-a="flag" data-id="${esc(k.id)}" aria-pressed="${!!k.flag}" aria-label="${t('f_flag')}">${ic('flag')}</button></li>`;
  const habit = (h, d) => { const v = P.val(h, d), ok = P.isDone(h, d), id = esc(h.id), f = ok ? 1 : Math.min(1, P.frac(h, d)); return `<li class="hrow ${ok ? 'ok' : ''}" data-k="${id}" style="--c:${AC[h.area]};--f:${pct(f)}%">${ic(h.icon)}<button class="hn" data-a="editHabit" data-id="${id}">${esc(P.nm(h))}${h.type === 'check' ? '' : `<small class="tn">${P.num(v)} / ${P.num(h.target)} ${esc(P.nm(h, 'unit') || '')}</small>`}</button>${h.type !== 'check' && !ok ? `<button class="ibtn" data-a="hadd" data-id="${id}" data-d="${d}" aria-label="+ ${esc(P.nm(h))}">${ic('plus')}</button>` : ''}<button class="circ ${ok ? 'on' : ''}" data-a="htog" data-id="${id}" data-d="${d}" aria-pressed="${ok}" aria-label="${esc(P.nm(h))}">${ic('check')}</button></li>`; };
  const energyText = v => t(v < 15 ? 'en0' : v < 40 ? 'en1' : v < 60 ? 'en2' : v < 85 ? 'en3' : 'en4');

  /* ---------- hoy ---------- */
  const KIT = { AC, arc, task, habit, line, energyText };
  const stage = (head, scene, br, name, go, body) => `<div class="stage ${br ? 'open' : ''}" data-k="stage"><header class="vh1">${br ? `<button class="back" data-a="toTree">${ic('left')} ${t('in_root')}</button>` : head}</header>${scene}${br ? `<div class="bxs" data-k="bxs-${br}"><div class="bxg"><div class="bxh"><h1>${name}</h1>${go || ''}</div>${body}</div></div>` : ''}</div>`;
  /* lo que toca hoy, rama por rama, debajo del árbol */
  const K = P.kit, CK = { todo: 1, habits: 5, calendar: 6, goals: 7, wellbeing: 4, journal: 3, gym: 8, recipes: 5, health: 3, learn: 7, money: 2, media: 4, trips: 6, wardrobe: 4 };
  const box = (x, br) => { const op = x.items.filter(i => !i.ok), dn = x.items.length - op.length, Q = op.concat(x.items.filter(i => i.ok)), all = br || (U.hall || {})[x.k], S2 = all ? Q : Q.slice(0, 5); return `<section class="panel wd hoyb" data-k="hoy-${x.k}" style="--c:var(--k${CK[x.k] || 1})"><button class="hoyh" ${br ? lk(x.k) : `data-a="grow" data-id="${x.k}"`}><span class="hoyr" style="--f:${pct(x.f || 0)}%"><i>${P.logo(x.k)}</i></span><b>${br ? t('today') : x.n}</b><small class="tn">${x.x}</small></button>${K.ticks(S2, t('in_free'))}${Q.length > S2.length ? `<button class="chip" data-a="hoyAll" data-v="${x.k}">${L(`${Q.length - 5} más`, `${Q.length - 5} more`)}</button>` : ''}</section>`; };
  A.hoyAll = (e, d) => { (U.hall = U.hall || {})[d.v] = 1; draw(); };

  /* ---------- visión: el relieve de tus semanas ---------- */
  const reliefData = () => {
    const S = P.S, T = P.today(), W0 = P.week(T)[0], first = [S.log, S.mood, S.energy, S.stress].map(o => Object.keys(o).sort()[0]).filter(Boolean).sort()[0] || T, n = P.clamp(Math.floor(P.diff(P.week(first)[0], W0) / 7) + 1, 8, 26), weeks = Array.from({ length: n }, (_, i) => P.add(W0, (i - n + 1) * 7)), V = weeks.map(w => P.vitals(P.week(w).filter(d => d <= T)));
    const rows = ['disc', 'mood', 'energy', 'calm', 'sleep', 'body', 'focus'].filter(k => V.some(v => v[k])).map(k => ({ k, n: t('v_' + k), raw: V.map(v => (v[k] ? v[k].v : null)), v: V.map(v => (v[k] ? P.clamp(v[k].v / 100, .04, 1) : 0)) }));
    const av = weeks.map((w, i) => { const r = rows.map(x => x.raw[i]).filter(x => x !== null); return r.length >= 3 && P.diff(w, T) >= 3 ? [i, P.avg(r)] : null; }).filter(Boolean).sort((a, b) => b[1] - a[1]), pins = av.length >= 4 ? [{ w: av[0][0] }, { w: av[av.length - 1][0], low: 1 }] : [];
    return (P._relief = { rows, weeks, pins, ok: av.length >= 2, say: (r, i) => `${t('in_wk', { d: P.fmt(weeks[i], { day: 'numeric', month: 'short' }) })} · ${r.n} ${r.raw[i] === null ? t('in_nod') : r.raw[i] + '%'}` });
  };
  const GO = { disc: ['habits'], mood: ['wellbeing', '.mmap'], energy: ['wellbeing', '.checkin'], calm: ['wellbeing', '.stress'], sleep: ['wellbeing', '.step'], body: ['gym'], focus: ['todo'] };
  KIT.relief = () => { const M = reliefData(), n = M.weeks.length, mon = M.weeks.map((w, i) => (i === 0 || w.slice(5, 7) !== M.weeks[i - 1].slice(5, 7) ? [i, D(w, { month: 'short' })] : null)).filter(Boolean).filter((m, i, a) => !a[i + 1] || a[i + 1][0] - m[0] > 1); return `<section class="panel bx wide rel" data-k="bx-rel"><div class="hd"><h2>${t('in_map')}</h2><p class="rout" id="rout" data-d="${t('in_out')}" aria-live="off">${t('in_out')}</p></div>${M.ok ? `<div class="rg"><div class="rl2">${M.rows.map(r => `<button ${lk(GO[r.k][0], GO[r.k][1] ? { f: GO[r.k][1] } : {})} aria-label="${r.n}">${ic(P.vitIcon[r.k])}<span>${r.n}</span></button>`).join('')}</div><div class="rm" data-relief data-k="rm"><canvas role="img" aria-label="${t('in_map_s')}"></canvas><i class="rdot" hidden></i>${M.pins.map(p => `<button class="pin ${p.low ? 'lo' : ''}" style="--x:${(((p.w + .5) / n) * 100).toFixed(1)}%" ${lk('calendar', { d: M.weeks[p.w], f: '.daycard' })}>${t(p.low ? 'in_low' : 'in_best')} · ${D(M.weeks[p.w])}</button>`).join('')}</div><div class="rx">${mon.map(([i, m]) => `<span style="left:${((i / n) * 100).toFixed(1)}%">${m}</span>`).join('')}</div></div><p class="fine muted">${t('in_map_s')}</p>` : `<p class="muted">${t('in_few')}</p>`}</section>`; };
  KIT.year = () => P.yearNums(+P.today().slice(0, 4));
  views.vision = () => {
    const br = P.cats14.includes(U.br) ? U.br : (U.br = null); dayData(); const sc = topoW();
    return stage(`<div><h1>${greet()}</h1><p>${esc(P.long(P.today()))} · <span class="tn" id="clock">${clock()}</span><span class="ln"> · <b class="tn">${pct(dayAll())}%</b> ${esc(line())}</span></p></div>${motto() ? `<p class="mot" data-a="settings">${motto()}</p>` : ''}`, sc, br, br && P.catName(br), br && br !== 'weeks' ? `<a class="btn main" href="#${br}">${t('in_go', { n: P.catName(br) })} ${ic('right')}</a>` : '', br && (P._by.find(x => x.k === br) ? box(P._by.find(x => x.k === br), 1) : '') + P.branch(br, KIT)) ;
  };
  /* la franja de arriba de cada pestaña: el mismo árbol, con su rama encendida */
  const band = v => { dayData(); const c = P.catWeek(P.today()); P._scene.band = { mode: 'band', h: hour(), gr: P.grown()(P.today()), on: v, items: P.cats14.map(k => ({ id: k, n: '', f: c.f[k] })) }; return `<figure class="topo band" data-scene="band" data-k="band" data-s="${P.lightNow(hour())}"><canvas aria-hidden="true"></canvas><a class="tback" href="#vision">${ic('left')}<span>${t('in_root')}</span></a></figure>`; };

  /* ---------- menú y pintado ---------- */
  const bar = v => P.panel(v, { logo: P.logo, brand: `<a class="brand2" href="#vision" aria-label="${t('pick_c')}, ${t('vision')}"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="19" cy="9" r="4.500"/><path d="M14 25V15M14 19L8 11M14 17l5-7M8 11L4.500 8M8 11l.5-5M19 10l5-2.500M19 10l-1-5M14 15l-.5-7"/></svg><b>${t('pick_c')}</b></a>` });
  let last = null, lbr = null, tm; const read = () => { const [v, b] = location.hash.slice(1).split('/'); const td = v === 'today'; U.view = !td && (views[v] || P.sections[v]) ? v : 'vision'; U.br = (td && { tasks: 'todo', feel: 'wellbeing' }[b]) || b || null; };
  function draw(fresh) {
    if (!P.S) return; const v = views[U.view] || P.sections[U.view] ? U.view : 'vision', nw = fresh || v !== last, el = $('#view'); document.title = `${nm(v)} · ${t('pick_c')}`; P.paint($('#bar'), bar(v)); P.panelFit();
    const go = () => { const tree = v === 'vision', B = document.body, R = document.documentElement; B.dataset.v = v; B.dataset.l = P.lightNow(hour()); B.classList.toggle('tree', tree); B.classList.toggle('br', !!(tree && U.br)); R.style.setProperty('--w0', P.waterNow(hour())); R.classList.toggle('tr', tree); if (nw) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); } P.paint(el, (tree ? '' : band(v)) + P.dress(v, P.viewFn(views, v)(U)), nw); P.live(el, nw); P.snowMount(el); P.countUp(el); P.roots(); if (nw && !fresh) scrollTo(0, 0); else if (tree && U.br !== lbr && innerWidth < 761) scrollTo({ top: 0, behavior: P.calm() ? 'auto' : 'smooth' }); lbr = U.br; };
    if (nw) { clearTimeout(tm); tm = setTimeout(() => el.classList.remove('enter'), 2400); } const mv = nw && last && !fresh; last = v; P.swap(go, mv);
  }
  addEventListener('hashchange', () => { U.help = null; read(); draw(); }); A.go = (e, d) => { location.hash = d.v; };
  setInterval(() => { const c = $('#clock'); if (c) c.textContent = clock(); }, 5000); setInterval(() => { if (U.view === 'vision' && !document.hidden && !$('dialog[open]')) draw(); }, 600000);

  /* ---------- acciones ---------- */
  A.hday = (e, d) => { U.hday = P.add(U.hday || P.today(), +d.n); if (U.hday >= P.today()) U.hday = null; draw(); };
  A.htog = (e, d) => { const h = P.find('habits', d.id); P.change(() => P.toggleHabit(h, d.d)); };
  A.hadd = (e, d) => { const h = P.find('habits', d.id); P.change(() => P.setVal(h, d.d, P.val(h, d.d) + (h.step || (h.type === 'min' ? 15 : 1)))); };
  A.moveToday = () => { const T = P.today(); P.change(() => P.overdue().forEach(k => (k.date = T)), t('moved')); };
  A.tick = (e, d) => { const k = P.find('tasks', d.id); P.change(() => { k.done = k.done ? null : P.today(); }); if (k.done) P.toast(t('added_done'), { label: t('undo'), fn: () => P.change(() => { k.done = null; }) }); };
  A['in:energy'] = el => { const v = +el.value; $('#epc').textContent = v + '%'; $('#etx').textContent = energyText(v); el.style.setProperty('--v', v + '%'); }; A['ch:energy'] = el => P.change(s => { s.energy[P.today()] = +el.value; });
  P.newDay = () => { U.hday = null; };
  read(); P.boot(draw); if (window.ResizeObserver) new ResizeObserver(() => P.roots()).observe($('#view'));
})();
