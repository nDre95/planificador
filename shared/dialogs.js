/* Formularios y diálogos comunes. Cada versión les da su aspecto con CSS. */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions;

  P.dialog = ({ title, sub, body, ok, cancel, onOk, extra, wide, onMount, locked }) => {
    const d = document.createElement('dialog'); d.className = 'dlg' + (wide ? ' wide' : ''); d.setAttribute('aria-label', title);
    d.innerHTML = `<form method="dialog" novalidate><header><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${locked ? '' : `<button type="button" class="ibtn" data-x aria-label="${t('close')}">${ic('x')}</button>`}</header><div class="dbody">${body}</div>${ok || extra ? `<footer>${extra || ''}<span class="sp"></span>${locked ? '' : `<button type="button" class="btn ghost" data-x>${esc(cancel || t('cancel'))}</button>`}${ok ? `<button class="btn main">${esc(ok)}</button>` : ''}</footer>` : ''}</form>`;
    document.body.append(d);
    const close = () => { d.classList.add('out'); setTimeout(() => { d.close(); d.remove(); }, P.calm() ? 0 : 180); };
    d.close2 = close;
    d.addEventListener('cancel', e => { if (e.target !== d) return; e.preventDefault(); if (!locked) close(); });
    d.addEventListener('mousedown', e => { if (e.target === d && !locked) close(); });
    d.addEventListener('click', e => { if (e.target.closest('[data-x]')) close(); });
    P.$('form', d).addEventListener('submit', e => {
      e.preventDefault();
      const bad = [...d.querySelectorAll('[required]')].find(x => !x.value.trim() && x.offsetParent);
      if (bad) { bad.classList.remove('bad'); void bad.offsetWidth; bad.classList.add('bad'); bad.focus(); return; }
      if (!onOk || onOk(P.read(d), d) !== false) close();
    });
    d.showModal(); if (onMount) onMount(d);
    const f = d.querySelector('[autofocus]') || d.querySelector('.dbody input:not([type=radio]):not([type=checkbox]), .dbody textarea');
    if (f && !locked) f.focus();
    return d;
  };
  P.read = r => { const o = {}; r.querySelectorAll('[name]').forEach(e => { if (e.type === 'radio') { if (e.checked) o[e.name] = e.value; } else if (e.type === 'checkbox') o[e.name] = e.checked; else o[e.name] = e.value.trim(); }); return o; };

  /* campos */
  const F = (P.F = {
    text: (n, label, v, o = {}) => `<label class="fld ${o.cls || ''}"><span>${esc(label)}</span><input name="${n}" type="${o.type || 'text'}" value="${esc(v ?? '')}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.req ? 'required' : ''} ${o.min !== undefined ? `min="${o.min}"` : ''} ${o.max !== undefined ? `max="${o.max}"` : ''} ${o.step ? `step="${o.step}"` : ''} ${o.list ? `list="${o.list}"` : ''} autocomplete="off"></label>`,
    area: (n, label, v, ph, rows) => `<label class="fld"><span>${esc(label)}</span><textarea name="${n}" rows="${rows || 2}" placeholder="${esc(ph || '')}">${esc(v || '')}</textarea></label>`,
    sel: (n, label, v, opts, cls) => `<label class="fld ${cls || ''}"><span>${esc(label)}</span><select name="${n}">${opts.map(([k, l]) => `<option value="${esc(k)}" ${String(k) === String(v ?? '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`,
    seg: (n, label, v, opts) => `<fieldset class="fld"><legend>${esc(label)}</legend><div class="seg">${opts.map(([k, l]) => `<label><input type="radio" name="${n}" value="${k}" ${String(k) === String(v) ? 'checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div></fieldset>`,
    icons: (n, label, v, list) => `<fieldset class="fld"><legend>${esc(label)}</legend><div class="icons">${list.map(k => `<label><input type="radio" name="${n}" value="${k}" aria-label="${k}" ${k === v ? 'checked' : ''}><span>${ic(k)}</span></label>`).join('')}</div></fieldset>`,
    stars: (n, label, v) => `<fieldset class="fld"><legend>${esc(label)}</legend><div class="starin">${[5, 4, 3, 2, 1].map(k => `<input type="radio" id="${n}${k}" name="${n}" value="${k}" aria-label="${k}" ${+v === k ? 'checked' : ''}><label for="${n}${k}">${ic('star')}</label>`).join('')}</div></fieldset>`,
    faces: (n, label, v) => `<fieldset class="fld"><legend>${esc(label)}</legend><div class="facein">${[1, 2, 3, 4, 5].map(k => `<label><input type="radio" name="${n}" value="${k}" ${+v === k ? 'checked' : ''}>${P.face(k)}<span>${t('mood' + k)}</span></label>`).join('')}</div></fieldset>`,
    check: (n, label, v) => `<label class="chk"><input type="checkbox" name="${n}" ${v ? 'checked' : ''}><i>${ic('check')}</i><span>${esc(label)}</span></label>`,
    row: (...x) => `<div class="frow">${x.join('')}</div>`
  });
  /* caras de estado de ánimo, dibujadas para que se vean igual en todos los equipos */
  const M = { 1: 'M9 22c3-5 11-5 14 0', 2: 'M10 21c3-2.5 9-2.5 12 0', 3: 'M10 20.5h12', 4: 'M10 19c3 3.5 9 3.5 12 0', 5: 'M9 18c2 6.5 12 6.5 14 0z' };
  P.face = (n, cls) => `<svg class="face f${n} ${cls || ''}" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" class="fbg"/><circle cx="11.5" cy="13" r="1.7" class="feye"/><circle cx="20.5" cy="13" r="1.7" class="feye"/><path d="${M[n]}" class="fmouth ${n === 5 ? 'full' : ''}"/></svg>`;
  P.areaOpts = withNone => [...(withNone ? [['', t('none')]] : []), ...P.areas.map(a => [a, t('a_' + a)])];
  const delBtn = () => `<button type="button" class="btn ghost danger" data-del>${ic('trash')} ${t('del')}</button>`;
  const wireDel = (d, list, o, name) => { const b = d.querySelector('[data-del]'); if (b) b.onclick = () => { d.close2(); P.change(s => { s[list] = s[list].filter(x => x.id !== o.id); }, t('deleted', { n: name })); }; };
  P.wireDel = wireDel; P.delBtn = delBtn;
  const put = (list, o, isNew) => P.change(s => { if (isNew) s[list].push(o); });
  P.put = put;

  /* ---------- hábito ---------- */
  P.habitForm = h => {
    const n = !h; h = h || { id: P.id(), icon: 'leaf', area: 'health', color: P.colors[P.S.habits.length % 9], flower: P.flowers[P.S.habits.length % 6], type: 'check', target: 1, per: 'day', created: P.today() };
    const d = P.dialog({
      title: n ? t('newhabit') : t('edithabit'), sub: n ? t('newhabit_s') : '', ok: t('save'), extra: n ? '' : delBtn(),
      body: F.text('name', t('f_name'), P.nm(h), { ph: t('habit_ph'), req: 1 }) + F.icons('icon', t('f_icon'), h.icon, P.habitIcons) + F.seg('type', t('f_track'), h.type, [['check', t('tr_check')], ['count', t('tr_count')], ['min', t('tr_min')]]) + `<div class="frow" data-amount>${F.text('target', t('f_target'), h.target, { type: 'number', min: 1, step: 'any' })}${F.text('unit', t('f_unit'), P.nm(h, 'unit'), { ph: t('unit_ph'), cls: 'u' })}</div>` + F.row(F.sel('area', t('f_area'), h.area, P.areaOpts()), F.sel('per', t('f_per'), h.per, [['day', t('per_day')], ['week', t('per_week')]])),
      onOk: v => {
        P.setNm(h, 'name', v.name); h.icon = v.icon; h.type = v.type; h.area = v.area; h.per = v.per;
        h.target = v.type === 'check' ? 1 : Math.max(1, parseFloat(v.target) || 1);
        if (v.type === 'count') P.setNm(h, 'unit', v.unit); else if (v.type === 'min') h.k_unit = 'u_min';
        h.role = v.type === 'check' && v.icon !== 'dumbbell' ? undefined : { glass: 'water', moon: 'sleep', dumbbell: 'gym' }[v.icon];
        put('habits', h, n);
      },
      onMount: d => { const f = () => { const v = P.read(d).type; d.querySelector('[data-amount]').hidden = v === 'check'; d.querySelector('.u').hidden = v === 'min'; }; d.addEventListener('change', f); f(); }
    });
    wireDel(d, 'habits', h, P.nm(h));
  };

  /* ---------- tarea ---------- */
  P.taskForm = (k, preset) => {
    const n = !k; k = k || Object.assign({ id: P.id(), title: '', area: 'home', date: P.today(), slot: P.slotNow(), time: '', flag: false, done: null }, preset);
    const d = P.dialog({
      title: n ? t('newtask') : t('edittask'), ok: t('save'), extra: n ? '' : delBtn(),
      body: F.text('title', t('f_what'), P.nm(k, 'title'), { ph: t('task_ph'), req: 1 }) + F.row(F.text('date', t('f_date'), k.date, { type: 'date' }), F.text('time', t('f_time'), k.time, { type: 'time' }), F.sel('slot', t('f_slot'), k.slot || 'morning', P.slots.map(s => [s, t(s)]))) + F.sel('area', t('f_area'), k.area, P.areaOpts()) + F.check('flag', t('f_flag'), k.flag),
      onOk: v => { P.setNm(k, 'title', v.title); k.date = v.date || null; k.time = v.time; k.slot = v.time ? P.slotOf(v.time) : v.slot; k.area = v.area; k.flag = v.flag; put('tasks', k, n); }
    });
    wireDel(d, 'tasks', k, P.nm(k, 'title'));
  };
  P.slotOf = h => (h < '13' ? 'morning' : h < '19' ? 'afternoon' : 'evening');

  /* ---------- meta ---------- */
  P.goalForm = g => {
    const n = !g; g = g || { id: P.id(), title: '', why: '', icon: 'target', area: '', year: +P.today().slice(0, 4), deadline: '', kind: 'ms', ms: [], value: 0, target: 10, unit: '', link: null, achieved: null, created: P.today() };
    const mrow = (v, id) => `<div class="msrow"><input data-ms="${esc(id || '')}" value="${esc(v)}" placeholder="${esc(t('ms_ph'))}" aria-label="${t('milestones')}"><button type="button" class="ibtn" data-mx aria-label="${t('del')}">${ic('x')}</button></div>`;
    const d = P.dialog({
      title: n ? t('newgoal') : t('editgoal'), sub: n ? t('newgoal_s') : '', ok: n ? t('creategoal') : t('save'), wide: 1, extra: n ? '' : delBtn(),
      body: F.text('title', t('f_goal'), P.nm(g, 'title'), { ph: t('goal_ph'), req: 1 }) + F.area('why', t('f_why'), P.nm(g, 'why'), t('why_ph')) + F.icons('icon', t('f_icon'), g.icon, P.goalIcons) + F.row(F.sel('area', t('f_area'), g.area, P.areaOpts(1)), F.text('year', t('f_year'), g.year, { type: 'number', min: 2000, max: 2100 }), F.text('deadline', t('f_deadline'), g.deadline, { type: 'date' })) + F.seg('kind', t('f_measure'), g.kind, [['ms', t('milestones')], ['number', t('anumber')]]) +
        `<div data-kms>${(g.ms.length ? g.ms.map(m => mrow(P.nm(m, 't'), m.id)) : [mrow(''), mrow('')]).join('')}<button type="button" class="btn ghost" data-madd>${ic('plus')} ${t('addms')}</button></div><div data-knum>` + F.row(F.text('value', t('f_now'), g.value, { type: 'number', step: 'any' }), F.text('target', t('f_target'), g.target, { type: 'number', step: 'any', min: 0 }), F.text('unit', t('f_unit'), g.unit === '$' ? '$' : P.nm(g, 'unit'))) + F.sel('link', t('f_link'), g.link, [['', t('none')], ...P.S.habits.map(h => [h.id, P.nm(h)])]) + '</div>',
      onMount: d => {
        const f = () => { const k = P.read(d).kind; d.querySelector('[data-kms]').hidden = k !== 'ms'; d.querySelector('[data-knum]').hidden = k !== 'number'; }; d.addEventListener('change', f); f();
        d.querySelector('[data-madd]').onclick = e => { e.target.closest('button').insertAdjacentHTML('beforebegin', mrow('')); const r = d.querySelectorAll('.msrow input'); r[r.length - 1].focus(); };
        d.addEventListener('click', e => { const b = e.target.closest('[data-mx]'); if (b) b.parentNode.remove(); });
      },
      onOk: (v, d) => {
        P.setNm(g, 'title', v.title); P.setNm(g, 'why', v.why); g.icon = v.icon; g.area = v.area; g.year = +v.year || g.year; g.deadline = v.deadline || null; g.kind = v.kind;
        g.ms = v.kind === 'ms' ? P.$$('[data-ms]', d).filter(i => i.value.trim()).map(i => { const m = g.ms.find(x => x.id === i.dataset.ms) || { id: P.id(), done: null }; P.setNm(m, 't', i.value.trim()); return m; }) : [];
        g.value = parseFloat(v.value) || 0; g.target = Math.max(0.01, parseFloat(v.target) || 1);
        if (v.unit === '$' || v.unit === '€') { g.unit = '$'; delete g.k_unit; } else P.setNm(g, 'unit', v.unit);
        g.link = v.link || null; if (n) P.S.goals.push(g); P.syncGoal(g); put('goals', g, false);
      }
    });
    wireDel(d, 'goals', g, P.nm(g, 'title'));
  };
  P.bumpGoal = (g, dir) => { const big = g.target >= 1000 ? 100 : g.target >= 200 ? 10 : 1; P.change(() => { g.value = Math.max(0, Math.round((g.value + dir * big) * 100) / 100); if (P.syncGoal(g)) { P.won(); P.toast(t('xp_goal')); } }); };
  P.tickMs = (g, id) => { let win = false; const m = g.ms.find(x => x.id === id); P.change(() => { m.done = m.done ? null : P.today(); win = P.syncGoal(g); }); if (m.done) P.toast(win ? t('xp_goal') : t('xp_ms')); if (win) P.won(); };
  P.won = () => P.burst(innerWidth / 2, innerHeight / 2.4, ['#f6c98a', '#f2b23e', '#8cc98a', '#6f93e6', '#ef7f5a'], 70);

  /* ---------- añadir rápido ---------- */
  P.parseTask = s => {
    let date = P.today(), time = ''; s = ' ' + s + ' ';
    s = s.replace(/\s(pasado mañana|the day after tomorrow)\s/i, () => { date = P.add(P.today(), 2); return ' '; }).replace(/\s(mañana|tomorrow)\s/i, () => { date = P.add(P.today(), 1); return ' '; }).replace(/\s(hoy|today)\s/i, ' ');
    s = s.replace(/\s(?:a las |at )?([01]?\d|2[0-3])[:.]([0-5]\d)\s/i, (_, h, m) => { time = h.padStart(2, '0') + ':' + m; return ' '; });
    return { title: s.trim(), date, time, slot: time ? P.slotOf(time) : P.slotNow() };
  };
  P.quickAdd = () => {
    const kinds = [['task', 'list'], ['event', 'calendar'], ['media', 'play'], ['money', 'wallet'], ['workout', 'dumbbell'], ['habit', 'leaf'], ['goal', 'target'], ['note', 'note'], ['trip', 'plane']];
    const d = P.dialog({
      title: t('quick_t'), sub: t('quick_hint'), ok: t('add'),
      body: `<label class="fld big"><input name="q" placeholder="${esc(t('quick_ph'))}" aria-label="${esc(t('quick_t'))}" autocomplete="off" required autofocus></label><div class="kinds">${kinds.map(([k, i]) => `<button type="button" class="chip" data-kind="${k}">${ic(i)} ${t('q_' + k)}</button>`).join('')}</div>`,
      onOk: v => { const k = P.parseTask(v.q); if (!k.title) return false; put('tasks', Object.assign({ id: P.id(), area: 'home', flag: false, done: null }, k), true); P.toast(t('added_task') + (k.date !== P.today() ? ' · ' + P.long(k.date) : '')); }
    });
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-kind]'); if (!b) return; const q = d.querySelector('[name=q]').value.trim(); d.close2();
      const f = { task: () => P.taskForm(null, q ? P.parseTask(q) : {}), event: () => P.eventForm(null, { title: q }), media: () => P.mediaForm(null, { title: q }), money: () => P.moneyForm(null, { label: q }), workout: () => P.workoutForm(), habit: () => P.habitForm(), goal: () => P.goalForm(), trip: () => P.tripForm(null, { title: q }), note: () => { put('notes', { id: P.id(), title: '', text: q, c: P.S.notes.length % 5, at: P.today() }, true); P.toast(t('added_note')); } }[b.dataset.kind];
      setTimeout(f, 200);
    });
  };
  A.quick = () => P.quickAdd();
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && P.S) { e.preventDefault(); if (!document.querySelector('dialog[open],.brz')) P.quickAdd(); } });

  /* ---------- ajustes ---------- */
  const curs = ['EUR', 'USD', 'GBP', 'RON', 'MXN', 'ARS', 'COP', 'CLP', 'PEN', 'CHF'];
  P.settingsForm = () => {
    const s = P.S.settings;
    const d = P.dialog({
      title: t('settings'), sub: t('set_s'), ok: t('save'),
      body: F.row(F.text('name', t('f_yourname'), s.name), F.sel('currency', t('f_currency'), s.currency, curs.map(c => [c, c]))) + F.seg('lang', t('f_lang'), s.lang, [['es', 'Español'], ['en', 'English']]) + F.text('motto', t('f_motto'), P.nm(s, 'motto')) + `<small class="hint">${t('motto_help')}</small>` +
        `<div class="fld"><span>${t('data')}</span><div class="kinds"><button type="button" class="chip" data-s="exp">${ic('download')} ${t('export')}</button><button type="button" class="chip" data-s="imp">${ic('upload')} ${t('import')}</button><button type="button" class="chip" data-s="wipe">${ic('trash')} ${t('wipe')}</button><a class="chip" href="../index.html">${ic('swap')} ${t('switchv')}</a></div></div><input type="file" accept=".json,application/json" hidden>`,
      onOk: v => { s.name = v.name; s.currency = v.currency; P.setNm(s, 'motto', v.motto); P.setLang(v.lang); P.draw(true); }
    });
    const file = d.querySelector('[type=file]');
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-s]'); if (!b) return;
      if (b.dataset.s === 'exp') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(P.S)], { type: 'application/json' })); a.download = `planner-${P.today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
      if (b.dataset.s === 'imp') file.click();
      if (b.dataset.s === 'wipe') { d.close2(); const old = JSON.stringify(P.S), name = s.name; P._lang = s.lang; P.start(false, name); P.draw(true); P.toast(t('wiped'), { label: t('undo'), fn: () => { P.replace(JSON.parse(old)); P.draw(true); } }); }
    });
    file.onchange = async () => { let o = null; try { o = JSON.parse(await file.files[0].text()); } catch (e) { } if (o && P.replace(o)) { d.close2(); document.documentElement.lang = P.lang; P.draw(true); P.toast(t('imported')); } else P.toast(t('badfile')); file.value = ''; };
  };
  A.settings = () => P.settingsForm();

  /* ---------- bienvenida ---------- */
  P.welcome = done => {
    const go = (d, ex) => { P.start(ex, P.read(d).name); d.close2(); done(); };
    const d = P.dialog({
      title: t('wel_t'), sub: t('wel_s'), locked: 1, ok: t('wel_ex'),
      body: F.text('name', t('f_yourname'), '') + F.seg('lang', t('f_lang'), P.lang, [['es', 'Español'], ['en', 'English']]), extra: `<button type="button" class="btn ghost" data-empty>${t('wel_empty')}</button>`,
      onOk: (v, d) => { go(d, true); return false; }
    });
    d.querySelector('[data-empty]').onclick = () => go(d, false);
    d.addEventListener('change', e => { if (e.target.name === 'lang') { P.setLang(e.target.value); d.remove(); P.welcome(done); } });
  };

  /* imagen elegida por el usuario -> JPEG reducido, para que quepa en el navegador */
  P.pickImage = (cb, max, q) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = () => {
      const f = i.files[0]; if (!f) return; const im = new Image(), u = URL.createObjectURL(f);
      im.onload = () => { const k = Math.min(1, (max || 720) / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); cb(c.toDataURL('image/jpeg', q || .8)); };
      im.onerror = () => P.toast(t('badimg')); im.src = u;
    };
    i.click();
  };

  /* acciones comunes */
  A.newHabit = () => P.habitForm();
  A.editHabit = (e, d) => P.habitForm(P.find('habits', d.id));
  A.newTask = (e, d) => P.taskForm(null, d.date ? { date: d.date, slot: d.slot || 'morning' } : d.slot ? { slot: d.slot } : {});
  A.editTask = (e, d) => P.taskForm(P.find('tasks', d.id));
  A.newGoal = () => P.goalForm();
  A.editGoal = (e, d) => P.goalForm(P.find('goals', d.id));
  A.goalPlus = (e, d) => P.bumpGoal(P.find('goals', d.id), +d.n);
  A.ms = (e, d) => P.tickMs(P.find('goals', d.id), d.m);
  A.flag = (e, d) => P.change(() => { const k = P.find('tasks', d.id); k.flag = !k.flag; });
})();
