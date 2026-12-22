/* Versión A: Proyecto tú */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions, $ = P.$;
  const AC = (P.areaColor = { health: '#f6c98a', mind: '#8fb0f0', work: '#b79ae8', money: '#8cc98a', home: '#f2b23e', social: '#f08fa8', growth: '#5fc4b8', travel: '#5c86e6', creative: '#ef7f5a' });
  /* el menú va por grupos: el día, el cuerpo y la cabeza, la vida, el año */
  const nav = [[['today', 'dawn'], ['todo', 'list'], ['habits', 'check'], ['calendar', 'calendar']], [['wellbeing', 'pulse'], ['journal', 'pen'], ['gym', 'dumbbell'], ['recipes', 'cup']], [['money', 'wallet'], ['media', 'play'], ['trips', 'plane']], [['goals', 'peak'], ['profile', 'people']]];
  P.T.nav_calendar = ['Calendario', 'Calendar']; P.T.nav_recipes = ['Recetas', 'Recipes']; P.T.nav_money = ['Dinero', 'Money'];
  const U = (P.ui = { view: 'vision', hday: null, hmonth: null, only: null });
  P.compact = true; /* una sola cabecera por pestaña y la ayuda tras el botón «?» */
  const pct = n => Math.round(n * 100);
  const motto = () => esc(P.nm(P.S.settings, 'motto')).replace(/\*(.+?)\*/g, '<em>$1</em>');

  /* ---------- hoy ---------- */
  const task = k => `<li class="task ${k.done ? 'ok' : ''}" data-k="${esc(k.id)}" style="--c:${AC[k.area] || '#d3e9d8'}"><button class="box ${k.done ? 'on' : ''}" data-a="tick" data-id="${esc(k.id)}" aria-label="${k.done ? t('uncheck') : t('checkit')}: ${esc(P.nm(k, 'title'))}">${ic('check')}</button><button class="ttl" data-a="editTask" data-id="${esc(k.id)}">${esc(P.nm(k, 'title'))}</button><small>${k.time ? k.time + ' &nbsp;' : ''}${t('s_' + (k.area || 'home'))}</small><button class="flag ibtn ${k.flag ? 'on' : ''}" data-a="flag" data-id="${esc(k.id)}" aria-pressed="${!!k.flag}" aria-label="${t('f_flag')}">${ic('flag')}</button></li>`;
  const energyText = v => t(v < 15 ? 'en0' : v < 40 ? 'en1' : v < 60 ? 'en2' : v < 85 ? 'en3' : 'en4');
  const habitRow = (h, d) => {
    const v = P.val(h, d), ok = P.isDone(h, d), id = esc(h.id), cups = h.type === 'count' && h.target <= 10 && h.target % 1 === 0;
    const right = cups ? `<span class="tn">${P.num(v)}/${h.target}</span>` : (h.type !== 'check' && !ok ? `<button class="ibtn" data-a="hadd" data-id="${id}" data-d="${d}" aria-label="+">${ic('plus')}</button>` : '') + `<button class="circ ${ok ? 'on' : ''}" data-a="htog" data-id="${id}" data-d="${d}" aria-pressed="${ok}" aria-label="${esc(P.nm(h))}">${ic('check')}</button>`;
    return `<li class="hrow ${ok ? 'ok' : ''}" data-k="${id}" style="--c:${AC[h.area]}"><span class="hic">${ic(h.icon)}</span><b>${esc(P.nm(h))}${cups ? `<div class="cups">${Array.from({ length: h.target }, (_, i) => `<button class="cup ${i < v ? 'on' : ''}" data-a="cup" data-id="${id}" data-d="${d}" data-n="${i + 1}" aria-label="${i + 1}">${ic(h.icon)}</button>`).join('')}</div>` : h.type !== 'check' ? `<small class="tn">${P.num(v)} / ${P.num(h.target)} ${esc(P.nm(h, 'unit'))}</small>` : ''}</b>${right}</li>`;
  };
  Object.assign(P.T, { td_nums: ['Hoy en números', 'Today in numbers'], td_streak: ['Mejor racha', 'Best streak'], td_xp: ['XP de hoy', 'XP today'], td_dial: ['Tu día', 'Your day'], td_dial_s: ['Un pétalo por hábito; toca para marcarlo. Los puntos son tus tareas a su hora.', 'One petal per habit; tap to tick it. The dots are your tasks at their time.'], td_none: ['Añade un hábito y aquí empezará a crecer tu día.', 'Add a habit and your day will start growing here.'], td_pause: ['Hacer una pausa', 'Take a pause'] });
  const views = {};
  views.today = () => {
    const S = P.S, T = P.today(), ts = P.tasksOn(T), open = ts.filter(k => !k.done), od = P.overdue().length, e = S.energy[T] ?? 50, hd = U.hday || T, slot = P.slotNow(), lk = P.link, sl = P.sleepOn(T), H = S.habits, m = S.mood[T], st = P.bestStreak();
    const pm = P.date(T); pm.setDate(0); const pmi = P.iso(pm), pend = `<button class="chip" data-a="moveToday">${t('unfinished')} · ${od} ${ic('right')}</button>`;
    const nums = [[`${ts.length - open.length}/${ts.length}`, t('tasks'), lk('todo')], [`${H.filter(h => P.isDone(h, T)).length}/${H.length}`, t('habits'), lk('habits')], [st, t('td_streak'), lk('habits')], [P.xp(T), t('td_xp'), lk('profile')], [sl ? P.num(sl) + ' h' : '–', t('v_sleep'), lk('wellbeing', { f: '.step' })], [m ? t('mood' + m) : '–', t('mood'), 'data-a="mnow"'], [S.stress[T] ? t('st' + S.stress[T]) : '–', t('stress'), lk('wellbeing', { f: '.stress' })], [S.journal[T] ? '✓' : '–', t('journal'), lk('journal')]];
    return `<i class="today"></i><div class="vision tday"><section class="panel hero"><div class="cap dateline" data-a="dayo" data-d="${T}">${esc(P.long(T))}<!--q--></div><div class="clock" id="clock" ${lk('calendar', { d: T })}>${clock()}</div><p class="motto wipe" data-a="settings" style="--i:0">${motto()}</p><button class="chip" data-a="wrapped" data-m="${pmi}">${t('wrapped')} · ${esc(P.month(pmi))}</button></section>
<section class="panel nums"><div class="cap">${t('td_nums')}</div><div class="g">${nums.map(([n, l, a], i) => `<button class="num" ${a} style="--i:${i}"><b class="tn">${typeof n === 'number' ? P.num(n) : esc(n)}</b><span title="${esc(l)}">${esc(l)}</span></button>`).join('')}</div></section>
<section class="panel tdt1"><div class="hd"><h2>${t('tasks')}</h2><button class="ibtn" data-a="newTask" aria-label="${t('addtask')}">${ic('plus')}</button></div>${od ? pend : ''}
${P.slots.map(s => { const L = open.filter(k => (k.slot || 'morning') === s).sort(P.byTime); return `<div class="slot" data-k="${s}"><div class="slothd"><span class="cap">${t(s)}</span>${s === slot ? `<span class="now">${t('now')}</span>` : ''}</div><ul>${L.map(task).join('') || `<li class="free" data-k="free"><button data-a="newTask" data-slot="${s}">${t('empty_slot')}</button></li>`}</ul></div>`; }).join('')}</section>
<section class="panel tdial"><h2>${t('td_dial')}</h2><p class="fine muted">${H.length ? t('td_dial_s') : ''}</p>${H.length ? P.dayDial() : `<p class="muted">${t('td_none')}</p><button class="btn main" data-a="newHabit">${ic('plus')} ${t('newhabit')}</button>`}</section>
<section class="panel tdh"><div class="hd"><h2>${t('habits')}</h2><span class="dnav"><button class="ibtn" data-a="hday" data-n="-1" aria-label="${t('prevday')}">${ic('chevl')}</button><span class="cap">${hd === T ? t('today') : esc(P.fmt(hd, { day: 'numeric', month: 'short' }))}</span><button class="ibtn" data-a="hday" data-n="1" ${hd >= T ? 'disabled' : ''} aria-label="${t('nextday')}">${ic('chevr')}</button></span></div><ul>${H.map(h => habitRow(h, hd)).join('')}<li class="hrow" data-k="add"><button class="hic" data-a="newHabit" aria-label="${t('newhabit')}">${ic('plus')}</button><b><button data-a="newHabit">${t('newhabit')}</button></b></li></ul></section>
<section class="panel energy"><div class="hd"><h2>${t('energy')}</h2><span class="pc tn" id="epc">${e}%</span></div>
<div class="slider"><div class="ticks" data-keep>${Array.from({ length: 21 }, (_, i) => `<i class="${i * 5 <= e ? 'on' : ''}"></i>`).join('')}</div><input type="range" min="0" max="100" step="5" value="${e}" data-i="energy" data-c="energy" aria-label="${t('energy')}"><div class="knob" data-keep style="left:calc(${e}% - ${e * .26}px)"></div></div><p id="etx">${energyText(e)}</p></section>
<section class="panel tdm"><div class="hd"><h2>${t('mood')}</h2><button class="chip" data-a="mnow">${t('td_pause')} ${ic('right')}</button></div>${P.moodPick(T)}</section></div>`;
  };
  const clock = () => { const d = new Date(); if (P.lang === 'es') return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; const h = d.getHours(); return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}<sup>${h < 12 ? 'AM' : 'PM'}</sup>`; };
  setInterval(() => { const c = $('#clock'); if (c) c.innerHTML = clock(); }, 5000);

  /* ---------- visión ---------- */
  function weekTasks(W, T) {
    const all = W.flatMap(P.tasksOn), dn = all.filter(k => k.done).length, p = all.length ? dn / all.length : 0;
    return `<section class="panel"><div class="hd"><div><div class="cap">${t('tasksweek')}</div><p><b class="serif" style="font-size:20px">${dn}</b> ${t('of')} ${all.length}</p></div><div class="tring tn"><svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="6" stroke-dasharray="1.9 1.87"/><circle class="v" cx="28" cy="28" r="24" fill="none" stroke="#f3f6ec" stroke-width="6" stroke-dasharray="${p * 150.8} 151" style="transition:stroke-dasharray .8s"/></svg><span style="position:relative">${pct(p)}%</span></div></div>
<div class="week7">${W.map((d, i) => { const L = P.tasksOn(d), q = L.length ? L.filter(k => k.done).length / L.length : 0, f = d > T || !L.length; return `<div class="${d > T ? 'dim' : ''}" data-a="dayo" data-d="${d}" data-tip="${esc(P.long(d))}: ${L.filter(k => k.done).length}/${L.length}" style="--i:${i}"><span class="tn">${f ? '–' : pct(q) + '%'}</span><div class="segs">${Array.from({ length: 12 }, (_, j) => `<i class="${!f && 12 - j <= Math.round(q * 12) ? 'on' : ''}" style="--j:${j}"></i>`).join('')}</div><span>${esc(P.wd(d))}</span></div>`; }).join('')}</div></section>`;
  }
  function weekHabits(W, T) {
    const daily = P.S.habits.filter(h => h.per !== 'week'), by = {}; daily.forEach(h => (by[h.area] = by[h.area] || []).push(h));
    const ar = Object.keys(by).sort((a, b) => by[b].length - by[a].length).slice(0, 4), n = W.filter(d => d <= T).length, X = i => 8 + i * 40, Y = v => 96 - v * 86;
    const val = (a, d) => by[a].filter(h => P.isDone(h, d)).length / by[a].length;
    const shapes = ar.filter(a => !U.only || U.only === a).map(a => { const pts = W.slice(0, n).map((d, i) => `${X(i)},${Y(val(a, d)).toFixed(1)}`); return `<polygon points="${X(0)},96 ${pts.join(' ')} ${X(n - 1)},96" fill="${AC[a]}" opacity=".26"/><polyline points="${pts.join(' ')}" fill="none" stroke="${AC[a]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${n === 1 ? `<circle cx="${X(0)}" cy="${Y(val(a, W[0]))}" r="4" fill="${AC[a]}"/>` : ''}`; }).join('');
    return `<section class="panel"><div class="cap">${t('habitsweek')}</div><svg class="chart" viewBox="0 0 256 116" style="margin-top:12px" role="img" aria-label="${t('habitsweek')}"><path d="M8 10H248M8 53H248M8 96H248" stroke="rgba(255,255,255,.35)"/><g class="wipe" style="--i:0">${shapes}</g><path d="M${X(n - 1)} 6V98" stroke="#fff" stroke-dasharray="2 3" opacity=".7"/>${W.map((d, i) => `<text x="${X(i)}" y="112" text-anchor="middle" opacity="${d > T ? .6 : 1}">${esc(P.wd(d))}</text>${d <= T ? `<rect x="${X(i) - 20}" y="0" width="40" height="98" fill="transparent" data-a="dayo" data-d="${d}" data-tip="${esc(P.wd(d))} · ${ar.map(a => `${t('s_' + a)} ${pct(val(a, d))}%`).join(' · ')}"/>` : ''}`).join('')}</svg><div class="legend">${ar.map((a, i) => `<button class="chip ${U.only && U.only !== a ? 'off' : ''}" data-a="only" data-v="${a}" aria-pressed="${U.only === a}" style="--c:${AC[a]};--i:${i}"><span class="dot"></span>${t('s_' + a)}</button>`).join('')}</div></section>`;
  }
  function pie(y) {
    const L = P.areas.map(a => [a, P.areaPct(a, y)]).filter(x => x[1] !== null); if (!L.length) return `<p class="muted">${t('goals_empty')}</p>`;
    const n = L.length, R = 138, st = 360 / n, pt = (r, d) => { const q = ((d - 90) * Math.PI) / 180; return [150 + r * Math.cos(q), 150 + r * Math.sin(q)].map(v => v.toFixed(1)).join(' '); };
    const arc = (r, i) => n === 1 ? `M150 ${150 - r}A${r} ${r} 0 1 1 149.9 ${150 - r}Z` : `M150 150L${pt(r, i * st)}A${r} ${r} 0 ${st > 180 ? 1 : 0} 1 ${pt(r, (i + 1) * st)}Z`;
    return `<svg viewBox="0 0 300 300" role="img" aria-label="${t('balance', { y })}"><defs><filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><radialGradient id="cw"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<circle cx="150" cy="150" r="${R}" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.55)"/>${n > 1 ? L.map((_, i) => `<path d="M150 150L${pt(R, i * st)}" stroke="rgba(255,255,255,.4)"/>`).join('') : ''}
${L.map(([a, v], i) => { const r = R * (.24 + .76 * v); return `<g class="sec" ${P.link('goals', { k: 'ga', val: a })} style="--i:${i}" data-tip="${t('a_' + a)}: ${pct(v)}%"><path d="${arc(r, i)}" fill="${AC[a]}" filter="url(#gl)" opacity=".75"/><path d="${arc(r, i)}" fill="${AC[a]}" opacity=".88"/></g>`; }).join('')}
<circle cx="150" cy="150" r="52" fill="url(#cw)" pointer-events="none"/>${L.map(([a, v], i) => { const [x, yy] = (n === 1 ? '150 150' : pt(98, (i + .5) * st)).split(' '); return `<g pointer-events="none"><text class="pc" x="${x}" y="${yy}">${pct(v)}%</text><text class="lb" x="${x}" y="${+yy + 13}">${t('s_' + a)}</text></g>`; }).join('')}</svg>`;
  }
  views.vision = () => {
    const S = P.S, T = P.today(), W = P.week(T), y = +T.slice(0, 4), ys = String(y), inY = o => Object.keys(o).filter(d => d.startsWith(ys));
    const cnt = {}; for (const d of inY(S.log)) for (const id in S.log[d]) { const h = P.find('habits', id); if (h && S.log[d][id] >= h.target) cnt[id] = (cnt[id] || 0) + 1; }
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 2), saved = S.money.filter(m => m.type === 'save' && m.date.startsWith(ys)).reduce((a, m) => a + m.amount, 0);
    const lk = P.link, nums = [[S.tasks.filter(k => k.done && k.done.startsWith(ys)).length, t('n_tasks'), lk('todo'), '#ffe3a8'], [S.goals.filter(g => g.achieved && g.achieved.startsWith(ys)).length, t('n_goals'), lk('goals'), '#ffcdb0'], ...[0, 1].map(i => top[i] ? [top[i][1], P.nm(P.find('habits', top[i][0])), lk('habits', { f: `tr[data-k="${top[i][0]}"]` }), i ? '#cfe9ff' : '#c4f0d2'] : [0, t('n_habits'), lk('habits'), '#c4f0d2']), [P.cash(saved), t('n_saved'), lk('money'), '#b9f3dc'], [P.booksDone(y).length, t('n_books'), lk('media', { k: 'mt', val: 'book' }), '#ffcfe9'], [inY(S.energy).filter(d => S.energy[d] >= 70).length, t('n_energy'), lk('wellbeing'), '#dccdff'], [inY(S.journal).filter(d => S.journal[d]).length, t('n_journal'), lk('journal'), '#ffd3da']];
    const jan1 = `${y}-01-01`, wk = i => Array.from({ length: 7 }, (_, j) => P.add(jan1, i * 7 + j)), cur = Math.min(51, Math.floor(P.diff(jan1, T) / 7)), left = 51 - cur;
    const we = P.energyIn(W.filter(d => d <= T)), ya = P.energyIn(inY(S.energy)), wds = [0, 1, 2, 3, 4, 5, 6].map(i => P.energyIn(inY(S.energy).filter(d => (P.date(d).getDay() + 6) % 7 === i))), best = wds.indexOf(Math.max(...wds.map(x => x || 0)));
    const ga = P.areas.map(a => [a, P.areaPct(a, y), S.goals.filter(g => g.area === a && +g.year === y).length]).filter(x => x[2]);
    const by = {}; S.habits.forEach(h => (by[h.area] = by[h.area] || []).push(h));
    return `<div class="vision"><section class="panel hero"><div class="cap">${t('py')} · ${t('vision')}<!--q--></div><i>${t('py_s')}</i><p class="motto wipe" data-a="settings" style="--i:0">${motto()}</p><button class="chip" data-a="go" data-v="today">${t('today')} ${ic('right')}</button></section>
<section class="panel nums"><div class="cap">${t('innumbers', { y })}</div><div class="g">${nums.map(([n, l, a, c], i) => `<button class="num" ${a} style="--i:${i}"><b class="tn">${typeof n === 'number' ? P.num(n) : esc(n)}</b><span title="${esc(l)}">${esc(l)}</span></button>`).join('')}</div></section>
${weekTasks(W, T)}${weekHabits(W, T)}
<section class="panel bal"><h2>${t('balance', { y })}</h2><div class="cap" style="margin-top:4px">${left === 1 ? t('week1left') : t('weeksleft', { n: left })}</div><div class="weeks">${Array.from({ length: 52 }, (_, i) => { const e = P.energyIn(wk(i)); return `<i class="${i > cur ? 'fut' : i === cur ? 'cur' : ''}" ${P.link('calendar', { d: wk(i)[0], f: '.daycard' })} style="--i:${i};--e:${e === null ? 0 : P.clamp((e - 25) * 1.6, 4, 100).toFixed(0)}" data-tip="${esc(P.fmt(wk(i)[0], { day: 'numeric', month: 'short' }))}${e === null ? '' : ` · ${t('energy')} ${Math.round(e)}%`}"></i>`; }).join('')}</div><div class="scale">${t('low')} <u></u> ${t('high')} &nbsp; ${t('weekcolour')}</div><div class="pie">${pie(y)}</div></section>
<section class="panel allh"><div class="cap">${t('allhabits')}</div>${Object.keys(by).map((a, ai) => `<h3 class="wipe" style="--i:${ai * 4}">${t('s_' + a)}<small class="tn">${by[a].filter(h => P.isDone(h, T)).length}/${by[a].length}</small></h3><ul>${by[a].map((h, i) => { const ds = W.map(d => (h.per === 'week' ? P.val(h, d) >= h.target : P.isDone(h, d))); return `<li class="hl wipe" ${lk('habits', { f: `tr[data-k="${h.id}"]` })} style="--i:${ai * 4 + i + 1};--c:${AC[a]}">${ic(h.icon)}<span>${esc(P.nm(h))}</span><span class="dots">${ds.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span><span class="n tn">${ds.filter(Boolean).length}/${h.per === 'week' ? 1 : 7}</span></li>`; }).join('')}</ul>`).join('')}</section>
<section class="panel gwrap"><div class="hd"><span class="cap">${t('goalsyear')}</span><button class="ibtn" data-a="go" data-v="goals" aria-label="${t('goals')}">${ic('right')}</button></div><div class="gmini">${ga.map(([a, v, n], i) => `<div class="wipe" ${lk('goals', { k: 'ga', val: a })} style="--i:${i * 3};--c:${AC[a]}"><b>${t('s_' + a)}</b><span class="n tn">${pct(v)}%</span><div class="track" style="--w:${pct(v)}%"><i></i></div><small>${n === 1 ? t('goal1') : t('ngoals', { n })}</small></div>`).join('') || `<p class="muted">${t('goals_empty')}</p>`}</div></section>
<section class="panel"><div class="cap">${t('energy')}</div><p><span class="big tn">${we === null ? '–' : Math.round(we) + '%'}</span> ${t('thisweek')}</p><div class="ebars">${W.map((d, i) => { const e = S.energy[d], no = e === undefined; return `<div class="${no ? 'no' : ''} ${d === T ? 'now0' : ''}" data-a="dayo" data-d="${d}" data-tip="${esc(P.long(d))}${no ? '' : ': ' + e + '%'}" style="--i:${i}"><b class="tn">${no ? '' : e}</b><i style="--h:${no ? 4 : e * .74}%"></i><span>${esc(P.wd(d, 'narrow'))}</span></div>`; }).join('')}</div>${ya === null ? '' : `<small>${t('yearavg', { a: Math.round(ya), d: esc(P.wd(P.add(W[0], best), 'long')) })}</small>`}</section></div>`;
  };

  /* ---------- hábitos, tareas, metas ---------- */
  views.habits = () => {
    const T = P.today(), m = U.hmonth || T.slice(0, 7), d0 = m + '-01', n = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), ds = Array.from({ length: n }, (_, i) => P.add(d0, i));
    return `<header class="vh1"><div><h1>${t('habits')}</h1><p>${t('habits_s')}</p></div><div class="r"><button class="ibtn" data-a="hmonth" data-n="-1" aria-label="${t('prevmonth')}">${ic('chevl')}</button><b>${esc(P.month(d0))}</b><button class="ibtn" data-a="hmonth" data-n="1" ${m >= T.slice(0, 7) ? 'disabled' : ''} aria-label="${t('nextmonth')}">${ic('chevr')}</button><button class="btn main" data-a="newHabit">${ic('plus')} ${t('newhabit')}</button></div></header>
<section class="panel matrix"><table><thead><tr><th class="nm"></th>${ds.map(d => `<th class="${d === T ? 'tdy' : ''}">${+d.slice(8)}</th>`).join('')}<th class="st" style="font-size:12px;font-family:var(--sans)">${t('streak')}</th></tr></thead><tbody>${P.S.habits.map(h => `<tr data-k="${esc(h.id)}" style="--c:${AC[h.area]}"><th class="nm"><button data-a="editHabit" data-id="${esc(h.id)}">${ic(h.icon)} ${esc(P.nm(h))}</button></th>${ds.map(d => `<td><button data-a="htog" data-id="${esc(h.id)}" data-d="${d}" ${d > T ? 'disabled' : ''} style="--p:${d > T ? 0 : h.per === 'week' ? (P.val(h, d) >= h.target ? 1 : 0) : P.frac(h, d).toFixed(2)}" data-tip="${esc(P.fmt(d, { day: 'numeric', month: 'short' }))}${h.type === 'check' ? '' : ` · ${P.num(P.val(h, d))}/${P.num(h.target)}`}" aria-label="${esc(P.nm(h))} ${d}"></button></td>`).join('')}<td class="st tn">${P.streak(h)}</td></tr>`).join('')}</tbody></table></section>`;
  };
  views.todo = () => {
    const T = P.today(), S = P.S, op = P.open(), G = [['overdue', P.overdue()], ['today', op.filter(k => k.date === T).sort(P.byTime)], ['upcoming', op.filter(k => k.date > T).sort((a, b) => a.date.localeCompare(b.date))], ['someday', op.filter(k => !k.date)]], dn = S.tasks.filter(k => k.done).sort((a, b) => b.done.localeCompare(a.done)).slice(0, 14);
    return `<header class="vh1"><div><h1>${t('todo')}</h1></div><button class="btn main" data-a="newTask">${ic('plus')} ${t('newtask')}</button></header><div class="cols3">${G.filter(([k, L]) => L.length || k !== 'overdue').map(([k, L]) => `<section class="panel" data-k="${k}"><div class="hd"><span class="cap">${t(k)} · ${L.length}</span>${k === 'overdue' ? `<button class="chip" data-a="moveToday">${t('movetoday')}</button>` : ''}</div><ul>${L.map(x => k === 'upcoming' || k === 'overdue' ? task(x).replace('<small>', `<small>${esc(P.fmt(x.date, { weekday: 'short', day: 'numeric', month: 'short' }))} &nbsp;`) : task(x)).join('') || `<li class="free">${t('todo_empty')}</li>`}</ul></section>`).join('')}<section class="panel" data-k="dn"><span class="cap">${t('completed')}</span><ul>${dn.map(task).join('') || `<li class="free">${t('todo_empty')}</li>`}</ul></section></div>`;
  };
  views.goals = () => (P.goalFilter(), 0) || `<header class="vh1"><div><h1>${t('goalsyear')}</h1><p>${t('goals_s')}</p></div><button class="btn main" data-a="newGoal">${ic('plus')} ${t('goal')}</button></header><div class="kinds gaf">${[...new Set(P.S.goals.map(g => g.area).filter(Boolean))].map(a => `<button class="chip ${U.ga === a ? 'on' : ''}" data-a="set" data-k="ga" data-v="${U.ga === a ? '' : a}" aria-pressed="${U.ga === a}" style="--c:${AC[a]}"><i class="dot"></i>${t('s_' + a)}</button>`).join('')}</div><div class="goals">${P.S.goals.filter(g => !U.ga || g.area === U.ga).map(g => { const p = P.goalPct(g), id = esc(g.id), h = g.link && P.find('habits', g.link); return `<section class="panel goal" data-k="${id}" style="--c:${AC[g.area] || '#f3f6ec'}"><div class="hd"><div><small class="cap">${g.area ? t('s_' + g.area) : g.year}${g.deadline ? ` · ${esc(P.fmt(g.deadline, { month: 'short', year: 'numeric' }))}` : ''}</small><h2>${esc(P.nm(g, 'title'))}</h2></div><button class="ibtn" data-a="editGoal" data-id="${id}" aria-label="${t('edit')}">${ic('dots')}</button></div>${P.nm(g, 'why') ? `<p class="why">${esc(P.nm(g, 'why'))}</p>` : ''}${g.kind === 'number' ? `<div class="val"><b class="tn">${esc(P.goalOf(g)[0])}</b> ${t('of')} ${esc(P.goalAmount(g, g.target))}<span class="sp"></span><button class="ibtn" data-a="goalPlus" data-n="-1" data-id="${id}" aria-label="−">${ic('minus')}</button><button class="ibtn" data-a="goalPlus" data-n="1" data-id="${id}" aria-label="+">${ic('plus')}</button></div>` : ''}<div class="track" style="--w:${pct(p)}%"><i></i></div>${g.kind === 'ms' ? `<div class="msl">${g.ms.map(m => `<button class="${m.done ? 'ok' : ''}" data-a="ms" data-id="${id}" data-m="${esc(m.id)}" aria-pressed="${!!m.done}"><span class="box ${m.done ? 'on' : ''}">${ic('check')}</span><span>${esc(P.nm(m, 't'))}</span></button>`).join('')}</div>` : ''}${h ? `<p class="link">${ic('link')} ${t('counting', { n: esc(P.nm(h)) })}</p>` : ''}</section>`; }).join('') || `<p>${t('goals_empty')}</p>`}</div>`;

  /* ---------- pintar ---------- */
  let last = null, tm;
  function draw(fresh) {
    if (!P.S) return; const v = views[U.view] || (P.sections && P.sections[U.view]) ? U.view : 'vision', nw = fresh || v !== last, el = $('#view');
    document.title = `${t(v)} · ${t('pick_a')}`;
    $('#rail').innerHTML = `<a href="#vision" class="fab ${v === 'vision' ? 'on' : ''}" ${v === 'vision' ? 'aria-current="page"' : ''} aria-label="${t('vision')}"><i>${ic('compass')}</i><span>${t('nav_vision')}</span></a><button class="plus" data-a="quick" data-tip="Ctrl K">${ic('plus')}<span>${t('add')}</span></button>` + nav.map(g => `<div class="grp">${g.map(([k, i]) => `<a href="#${k}" data-v="${k}" class="${k === v ? 'on' : ''}" ${k === v ? 'aria-current="page"' : ''}><i>${ic(i)}</i><span>${t('nav_' + k)}</span></a>`).join('')}</div>`).join('') + `<div class="grp"><a href="#" data-a="settings"><i>${ic('gear')}</i><span>${t('settings')}</span></a></div>`;
    const go = () => { document.body.dataset.v = v; if (nw) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); } P.paint(el, P.dress(v, (views[v] || P.sections[v])(U)), nw); P.live(el, nw); if (nw) { if (!fresh) scrollTo(0, 0); if (P.moteColor) P.moteColor(); if (P.after && P.after[v]) P.after[v](el); } };
    if (nw) { clearTimeout(tm); tm = setTimeout(() => el.classList.remove('enter'), 3200); } const mv = nw && last && !fresh; last = v; P.swap(go, mv);
  }
  const route = () => { U.help = null; U.view = location.hash.slice(1) || 'vision'; draw(); };
  addEventListener('hashchange', route);
  A.go = (e, d) => { location.hash = d.v; };

  /* ---------- acciones ---------- */
  A.hday = (e, d) => { U.hday = P.add(U.hday || P.today(), +d.n); if (U.hday >= P.today()) U.hday = null; draw(); };
  A.hmonth = (e, d) => { const m = U.hmonth || P.today().slice(0, 7), x = new Date(+m.slice(0, 4), +m.slice(5) - 1 + +d.n, 1); U.hmonth = P.iso(x).slice(0, 7); draw(); };
  A.only = (e, d) => { U.only = U.only === d.v ? null : d.v; draw(); };
  A.htog = (e, d) => { const h = P.find('habits', d.id); P.change(() => P.toggleHabit(h, d.d)); if (P.isDone(h, d.d)) { const r = e.getBoundingClientRect(); P.burst(r.left + r.width / 2, r.top + r.height / 2, ['#d3e9d8', '#f7f0e5', '#f6c98a'], 14); } };
  A.hadd = (e, d) => { const h = P.find('habits', d.id); P.change(() => P.setVal(h, d.d, P.val(h, d.d) + (h.step || (h.type === 'min' ? 15 : 1)))); };
  A.cup = (e, d) => { const h = P.find('habits', d.id), n = +d.n; P.change(() => P.setVal(h, d.d, P.val(h, d.d) === n ? n - 1 : n)); };
  A.moveToday = () => { const T = P.today(); P.change(() => P.overdue().forEach(k => (k.date = T)), t('moved')); };
  A['in:energy'] = el => { const v = +el.value; $('#epc').textContent = v + '%'; $('#etx').textContent = energyText(v); $('.knob').style.left = `calc(${v}% - ${v * .26}px)`; P.$$('.ticks i').forEach((x, i) => x.classList.toggle('on', i * 5 <= v)); };
  A['ch:energy'] = el => P.change(s => { s.energy[P.today()] = +el.value; });
  A.tick = async (e, d) => {
    const k = P.find('tasks', d.id), row = e.closest('.task'); if (row.classList.contains('busy')) return;
    if (k.done) return P.change(() => { k.done = null; });
    row.classList.add('busy', 'ok'); e.classList.add('on'); await wait(330); if (!P.calm()) await dissolve(row);
    P.change(() => { k.done = P.today(); });
    P.toast(t('added_done'), { label: t('undo'), fn: () => P.change(() => { k.done = null; }) });
  };
  const wait = n => new Promise(r => setTimeout(r, n));

  /* La tarea se deshace en polvo de izquierda a derecha, como en el vídeo. */
  function dissolve(row) {
    return new Promise(res => {
      const R = row.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), pad = 70, w = R.width + pad * 2, h = R.height + pad * 2, src = document.createElement('canvas'); src.width = w * k; src.height = h * k;
      const g = src.getContext('2d', { willReadFrequently: true }); g.scale(k, k); const at = el => { const r = el.getBoundingClientRect(); return [r.left - R.left + pad, r.top - R.top + pad, r.width, r.height]; };
      const [bx, by, bw, bh] = at(P.$('.box', row)); g.fillStyle = '#d3e9d8'; g.beginPath(); g.roundRect ? g.roundRect(bx, by, bw, bh, 7) : g.rect(bx, by, bw, bh); g.fill(); g.strokeStyle = '#25332f'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx + 6, by + 12); g.lineTo(bx + 10, by + 16); g.lineTo(bx + 17, by + 8); g.stroke();
      const tt = P.$('.ttl', row), cs = getComputedStyle(tt), [tx, ty, tw, th] = at(tt); g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.fillStyle = '#f7f0e5'; g.textBaseline = 'middle'; g.fillText(tt.textContent, tx, ty + th / 2, tw); g.fillRect(tx, ty + th * .55, tw, 1.5);
      const D = g.getImageData(0, 0, src.width, src.height).data, ps = [], st = Math.max(2, Math.round(1.6 * k)), x1 = tx + tw;
      for (let y = 0; y < src.height; y += st) for (let x = 0; x < src.width; x += st) { const i = (y * src.width + x) * 4; if (D[i + 3] > 90) { const X = x / k, Y = y / k; ps.push({ x: X, y: Y, c: `rgb(${D[i]},${D[i + 1]},${D[i + 2]})`, d: ((X - bx) / (x1 - bx)) * .42 + Math.random() * .12, vx: 14 + Math.random() * 60, vy: -(16 + Math.random() * 52), s: Math.random() * 6 }); } }
      const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; Object.assign(c.style, { position: 'fixed', left: R.left - pad + 'px', top: R.top - pad + 'px', width: w + 'px', height: h + 'px', pointerEvents: 'none', zIndex: 50 }); document.body.append(c); const q = c.getContext('2d'); q.scale(k, k);
      row.classList.add('gone'); row.style.height = R.height + 'px'; const t0 = performance.now(), sz = st / k; let fold = false;
      (function f(now) {
        const T = (now - t0) / 1000; q.clearRect(0, 0, w, h);
        for (const p of ps) { const a = T - p.d; if (a <= 0) { q.globalAlpha = 1; q.fillStyle = p.c; q.fillRect(p.x, p.y, sz, sz); continue; } const u = a / .75; if (u >= 1) continue; q.globalAlpha = 1 - u; q.fillStyle = p.c; const e = 1 - (1 - u) * (1 - u); q.fillRect(p.x + p.vx * e * .8 + Math.sin(p.s + a * 5) * 3, p.y + p.vy * e, sz * (1 - u * .4), sz * (1 - u * .4)); }
        if (T > .8 && !fold) { fold = true; row.style.height = '0px'; row.style.paddingTop = row.style.paddingBottom = '0px'; setTimeout(res, 340); }
        if (T < 1.4) requestAnimationFrame(f); else c.remove();
      })(t0);
    });
  }

  /* resumen del mes en formato historia */
  A.wrapped = (e, d) => {
    const S = P.S, m = d.m.slice(0, 7), M = P.fmt(d.m, { month: 'long' }), inM = o => Object.keys(o).filter(x => x.startsWith(m)), nx = P.date(m + '-01'); nx.setMonth(nx.getMonth() + 1);
    const hb = S.habits.map(h => [h, inM(S.log).filter(x => P.val(h, x) >= h.target).length]).sort((a, b) => b[1] - a[1])[0], en = inM(S.energy), avg = P.energyIn(en), bd = en.sort((a, b) => S.energy[b] - S.energy[a])[0], nd = t('nodata');
    const sl = [['#5b5a86', t('w1'), S.tasks.filter(k => k.done && k.done.startsWith(m)).length, t('w1b', { m: M })], ['#3f7068', t('w2'), hb && hb[1] ? hb[1] : '–', hb && hb[1] ? `${esc(P.nm(hb[0]))} · ${t('w2b', { n: hb[1] })}` : nd], ['#7a6340', t('w3'), avg === null ? '–' : Math.round(avg) + '%', bd ? t('w3b', { d: P.fmt(bd, { day: 'numeric', month: 'long' }) }) : nd], ['#6a4660', t('w4'), inM(S.journal).filter(x => S.journal[x]).length, t('w4b')], ['#46608a', t('w5', { m: P.fmt(nx, { month: 'long' }) }), P.fmt(nx, { month: 'short' }).replace('.', ''), t('w5b')]];
    const el = document.createElement('div'); el.className = 'story'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', t('wrapped')); let i = 0, tm; document.body.append(el);
    const end = () => { clearTimeout(tm); removeEventListener('keydown', key); el.remove(); }, show = n => { clearTimeout(tm); if (n < 0) n = 0; if (n >= sl.length) return end(); i = n; const s = sl[i]; el.style.setProperty('--sc', s[0]); el.innerHTML = `<div class="bars">${sl.map((_, j) => `<i class="${j < i ? 'past' : j === i ? 'cur' : ''}"></i>`).join('')}</div><button class="ibtn" aria-label="${t('close')}">${ic('x')}</button><div><p>${s[1]}</p><div class="big serif">${s[2]}</div><p>${s[3]}</p></div>`; el.querySelector('.ibtn').focus(); tm = setTimeout(() => show(i + 1), 4600); };
    const key = ev => { if (ev.key === 'Escape') end(); if (ev.key === 'ArrowRight') show(i + 1); if (ev.key === 'ArrowLeft') show(i - 1); };
    el.onclick = ev => { if (ev.target.closest('.ibtn')) return end(); show(ev.clientX < innerWidth * .3 ? i - 1 : i + 1); }; addEventListener('keydown', key); show(0);
  };

  /* la luz de los paneles sigue al puntero, despacio */
  let gx = 58, gy = 62, tx = 58, ty = 62, run = false;
  if (matchMedia('(pointer:fine)').matches && !P.calm()) addEventListener('pointermove', e => { tx = (e.clientX / innerWidth) * 100; ty = (e.clientY / innerHeight) * 100; if (!run) { run = true; requestAnimationFrame(glow); } });
  function glow() { gx += (tx - gx) * .06; gy += (ty - gy) * .06; const s = document.documentElement.style; s.setProperty('--gx', gx.toFixed(1) + '%'); s.setProperty('--gy', gy.toFixed(1) + '%'); if (Math.abs(tx - gx) + Math.abs(ty - gy) > .4) requestAnimationFrame(glow); else run = false; }

  P.newDay = () => { U.hday = null; };
  U.view = location.hash.slice(1) || 'vision';
  P.boot(draw); P.motes();
})();
