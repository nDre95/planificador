/* Lo que toca hoy en cada categoría. Lo usan las portadas de todos los diseños, para que ninguna sepa más que otra. */
(function () {
  const P = window.P, t = P.t, esc = P.esc, L = (es, en) => (P.lang === 'es' ? es : en), lk = (...x) => P.link(...x), sum = a => a.reduce((x, y) => x + y, 0);
  const A = P.actions;
  /* marcar, sumar y mover: valen en cualquier diseño si no trae los suyos */
  P._tick = d => { const k = P.find('tasks', d.id); if (!k) return; const was = k.done; P.change(() => { k.done = was ? null : P.today(); }); if (!was) P.toast(t('added_done'), { label: t('undo'), fn: () => P.change(() => { k.done = null; }) }); };
  if (!A.tick) A.tick = (e, d) => P._tick(d);
  if (!A.hadd) A.hadd = (e, d) => { const h = P.find('habits', d.id); P.change(() => P.setVal(h, d.d, P.val(h, d.d) + (h.step || (h.type === 'min' ? 15 : 1)))); };
  if (!A.hsub) A.hsub = (e, d) => { const h = P.find('habits', d.id); P.change(() => P.setVal(h, d.d, Math.max(0, P.val(h, d.d) - (h.step || (h.type === 'min' ? 15 : 1))))); };
  if (!A.cup) A.cup = (e, d) => { const h = P.find('habits', d.id), n = +d.n; P.change(() => P.setVal(h, d.d, P.val(h, d.d) === n ? n - 1 : n)); };
  /* las secciones completas (con .full) mandan sobre las propias de cada diseño: la misma función en todos */
  P.viewFn = (views, v) => (P.sections[v] && P.sections[v].full ? P.sections[v] : views[v] || P.sections[v]);
  /* devuelve [{k, n, i, f 0..1 o null, x resumen corto, items: [{n, s, ok, a, o, i}]}] */
  /* los hábitos que tocan ese día: sin los pausados ni los de otros días */
  P.tabToday = {}; P.tabWeek = {}; P.tabDates = {};
  P.habsOn = d => P.S.habits.filter(h => !P.habitDue || P.habitDue(h, d) || P.isDone(h, d));
  P.todayBy = () => {
    const S = P.S, T = P.today(), out = [], put = (k, f, x, items) => out.push({ k, n: P.navName(k), i: P.navIcon[k], f, x, items: items.filter(Boolean) }), safe = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
    /* tareas */
    const ts = P.tasksHoy(T).sort((a, b) => !!a.done - !!b.done || P.byTime(a, b)), od = P.overdue();
    put('todo', ts.length ? ts.filter(k => k.done).length / ts.length : null, ts.length ? `${ts.filter(k => k.done).length}/${ts.length}` : L('libre', 'free'), [...ts.map(k => ({ k: 't_' + k.id, n: esc(P.nm(k, 'title')), s: k.time ? esc(k.time) : '', ok: !!k.done, a: `data-a="tick" data-id="${esc(k.id)}"`, o: `data-a="editTask" data-id="${esc(k.id)}"`, i: 'list' })), od.length && { n: L(`${od.length} de otros días`, `${od.length} from other days`), s: L('Tócalo para pasarlas a hoy', 'Tap to move them to today'), a: 'data-a="moveToday"', i: 'reset' }]);
    /* hábitos */
    const H = P.habsOn(T), hd = H.filter(h => P.isDone(h, T)).length;
    put('habits', H.length ? hd / H.length : null, H.length ? `${hd}/${H.length}` : L('ninguno', 'none'), H.map(h => ({ k: 'h_' + h.id, n: esc(P.nm(h)), s: (P.habHora(h, T) ? esc(P.habHora(h, T)) + (h.type === 'check' ? '' : ' · ') : '') + (h.type === 'check' ? '' : `${P.num(P.val(h, T))} / ${P.num(h.target)} ${esc(P.nm(h, 'unit') || '')}`), ok: P.isDone(h, T), a: `data-a="htog" data-id="${esc(h.id)}" data-d="${T}"`, o: `data-a="editHabit" data-id="${esc(h.id)}"`, i: h.icon })));
    /* calendario */
    const ev = P.itemsOn(T).filter(x => ['bday', 'events', 'trips'].includes(x.k)); let nx = null; for (let i = 1; i < 15 && !nx; i++) { const d = P.add(T, i), q = P.itemsOn(d).find(x => ['bday', 'events'].includes(x.k)); if (q) nx = [q, i]; }
    put('calendar', null, ev.length ? L(ev.length === 1 ? '1 plan' : ev.length + ' planes', ev.length === 1 ? '1 plan' : ev.length + ' plans') : L('libre', 'free'), [...ev.map(x => ({ n: esc(x.n), s: x.h ? esc(x.h) : L('Hoy', 'Today'), a: `data-a="${x.a}" data-id="${esc(x.id)}"`, i: x.i })), nx && { n: esc(nx[0].n), s: nx[1] === 1 ? L('Mañana', 'Tomorrow') : L(`En ${nx[1]} días`, `In ${nx[1]} days`), a: `data-a="${nx[0].a}" data-id="${esc(nx[0].id)}"`, i: nx[0].i }]);
    /* metas: el siguiente paso de la más cercana */
    const G = S.goals.filter(g => !g.achieved).sort((a, b) => P.goalPct(b) - P.goalPct(a)), gp = G.length ? P.avg(G.map(P.goalPct)) : null;
    put('goals', gp, gp === null ? '–' : Math.round(gp * 100) + '%', G.slice(0, 2).map(g => { const m = g.kind !== 'number' && g.ms.find(x => !x.done); return { n: m ? esc(P.nm(m, 't')) : esc(P.nm(g, 'title')), s: m ? esc(P.nm(g, 'title')) : Math.round(P.goalPct(g) * 100) + '%', a: m ? `data-a="ms" data-id="${esc(g.id)}" data-m="${esc(m.id)}"` : lk('goals', { f: `[data-k="${g.id}"]` }), o: lk('goals', { f: `[data-k="${g.id}"]` }), i: g.icon }; }));
    /* ánimo, sueño y canción */
    const sl = P.sleepOn(T), tl = (S.tasteLog || {})[T], sg = S.songs[T] || (tl && tl.title ? tl : null);
    put('wellbeing', (!!S.mood[T] + !!sl + !!sg) / 3, S.mood[T] ? t('mood' + S.mood[T]) : L('sin apuntar', 'not logged'), [{ n: L('Cómo estás', 'How you feel'), s: S.mood[T] ? t('mood' + S.mood[T]) : '', ok: !!S.mood[T], a: lk('wellbeing', { f: '.moods' }), i: 'heart' }, { n: L('Horas de sueño', 'Hours of sleep'), s: sl ? P.num(sl) + ' h' : '', ok: !!sl, a: 'data-a="sleepOpen"', i: 'moon' }, { n: L('Canción del día', 'Song of the day'), s: sg ? esc(sg.title) : '', ok: !!sg, a: `data-a="song" data-d="${T}"`, i: 'music' }]);
    put('journal', S.journal[T] ? 1 : 0, S.journal[T] ? L('escrito', 'written') : L('en blanco', 'blank'), [{ n: L('Escribir unas líneas', 'Write a few lines'), ok: !!S.journal[T], a: lk('journal', { f: '.page' }), i: 'pen' }]);
    /* gimnasio: lo que propone el plan, si hay */
    const wk = S.workouts.filter(w => w.date === T), pl = safe(() => P.trainToday && P.trainToday(), null), b = safe(() => P.burn && P.burn(T), null);
    put('gym', wk.length ? 1 : pl ? 0 : null, wk.length ? L('hecho', 'done') : pl ? (pl.rest ? L('descanso', 'rest') : L('toca', 'planned')) : L('sin plan', 'no plan'), [...wk.map(w => ({ n: esc(P.nm(w)), s: b && b.kcal ? `${P.num(b.kcal, 0)} kcal` : '', ok: true, a: `data-a="editWorkout" data-id="${esc(w.id)}"`, i: 'dumbbell' })), !wk.length && { n: pl ? esc(pl.n) : L('Generar un entreno', 'Generate a workout'), s: pl ? esc(pl.s || '') : '', a: (pl && pl.a) || lk('gym'), i: 'dumbbell' }]);
    const m = P.macros(T), go = safe(() => P.foodTarget && P.foodTarget(T), null) || S.foodGoal;
    put('recipes', P.clamp(m.kcal / go.kcal, 0, 1), `${P.num(m.kcal, 0)} kcal`, [{ n: L('Apuntar una comida', 'Log a meal'), s: L(`${P.num(m.kcal, 0)} de ${P.num(go.kcal, 0)} kcal`, `${P.num(m.kcal, 0)} of ${P.num(go.kcal, 0)} kcal`), ok: m.kcal >= go.kcal * .9, a: lk('recipes', { f: '.food' }), i: 'cup' }]);
    const mo = S.money.filter(x => x.date === T && x.type === 'out'), sp = safe(() => P.daySafe && P.daySafe(), null);
    put('money', null, P.cash(Math.round(sum(mo.map(x => x.amount)))), [{ n: L('Apuntar un gasto', 'Log an expense'), s: sp !== null ? L(`Hoy puedes gastar ${P.cash(sp)}`, `You can spend ${P.cash(sp)} today`) : '', a: 'data-a="newMoney"', i: 'wallet' }]);
    const md = S.media.filter(x => x.logs.includes(T)), now = S.media.filter(x => x.status === 'now').slice(0, 2);
    put('media', md.length ? 1 : 0, md.length ? String(md.length) : L('nada aún', 'nothing yet'), [...md.map(x => ({ n: esc(x.title), s: t('ty_' + x.type), ok: true, a: `data-a="editMedia" data-id="${esc(x.id)}"`, i: x.type === 'book' ? 'book' : x.type === 'music' ? 'music' : 'play' })), ...(md.length ? [] : now.map(x => ({ n: L('Seguir con ', 'Continue ') + esc(x.title), s: t('ty_' + x.type), a: `data-a="logMedia" data-id="${esc(x.id)}"`, o: `data-a="editMedia" data-id="${esc(x.id)}"`, i: x.type === 'book' ? 'book' : 'play' }))), !md.length && !now.length && { n: L('Qué has visto o leído hoy', 'What you watched or read today'), a: 'data-a="newMedia"', i: 'play' }]);
    const tr = S.trips.filter(x => x.from && (x.to || x.from) >= T).sort((x, y) => x.from.localeCompare(y.from))[0];
    if (tr) { const n = P.diff(T, tr.from), pk = tr.pack.filter(p => !p.done); put('trips', tr.pack.length ? 1 - pk.length / tr.pack.length : null, n > 0 ? L(`en ${n} d`, `in ${n} d`) : L('ahora', 'now'), pk.length ? pk.slice(0, 2).map(p => ({ n: L('Preparar: ', 'Pack: ') + esc(P.nm(p, 't')), s: esc(P.nm(tr, 'title')), a: `data-a="pack" data-id="${esc(tr.id)}" data-p="${esc(p.id)}"`, o: `data-a="openTrip" data-id="${esc(tr.id)}"`, i: 'plane' })) : [{ n: esc(P.nm(tr, 'title')), a: `data-a="openTrip" data-id="${esc(tr.id)}"`, i: 'plane' }]); } else put('trips', null, '–', [{ n: L('Planear un viaje', 'Plan a trip'), a: 'data-a="newTrip"', i: 'plane' }]);
    /* P.tabToday.<pestaña>() → {f, x, items} */
    for (const k in P.tabToday) { const q = safe(() => P.tabToday[k](), null); if (q) put(k, q.f ?? null, q.x || '', q.items || []); }
    return out.filter(x => P.navKeys().includes(P.navOf ? P.navOf(x.k) : x.k));
  };
})();
