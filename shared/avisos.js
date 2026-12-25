/* Avisos al momento: miran lo que acabas de registrar y, si hay algo útil que hacer, lo ofrecen una vez al día.
   Vida en reposo: cuando nadie toca nada, el fondo de cada diseño se mueve despacio (los estilos están en avisos.css). */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions, L = (es, en) => (P.lang === 'es' ? es : en);
  const look = () => (P.S && P.S.settings.look) || {}, on = k => look()['av_' + k] !== false, eu = n => (((P.S.extra || {}).dinero || {}).hide ? '••• ' + (P.S.settings.currency === 'EUR' ? '€' : '') : esc(P.cash(n)));
  const nw = (a, b) => a.filter(x => !b.has(x.id)), ids = a => new Set(a.map(x => x.id));

  /* ---------- lo que había antes del cambio ---------- */
  const foto = s => { const T = P.today(), l = P.diNow && P.diNow(); return { T, m: s.mood[T], x: s.stress[T], e: s.energy[T], z: P.sleepOn(T), mo: ids(s.money), w: ids(s.workouts), k: ids(s.tasks), ev: ids(s.events), tr: ids(s.trips), l: l ? l.left : 0 }; };
  const catSum = (s, c) => s.money.filter(x => x.type === 'out' && x.cat === c && P.moneyMonth(x) === P.today().slice(0, 7)).reduce((a, x) => a + (+x.amount || 0), 0);
  const task = (title, area, slot, time, more) => () => P.change(q => q.tasks.push(Object.assign({ id: P.id(), title, area, date: P.today(), slot, time, flag: false, done: null }, more)), t('added_task'));

  /* ---------- reglas: la primera que se cumpla. [clave, icono, texto, botón, qué hace] ---------- */
  const mood = (s, b) => {
    const T = b.T, m = s.mood[T], x = s.stress[T], e = s.energy[T], z = P.sleepOn(T);
    if (m !== b.m && m <= 2) {
      const d5 = Array.from({ length: 5 }, (_, i) => s.mood[P.add(T, -i)]).filter(Boolean);
      if (d5.length >= 4 && d5.every(v => v <= 2)) return ['low5', 'heart', t('wb_streak'), L('Ver ayudas', 'See tools'), () => { P.jump({ v: 'wellbeing' }); P.ui.ant = 'utiles'; P.draw(); }];
      return ['low', 'heart', L('Ánimo bajo anotado. Hay una pausa guiada de un minuto, en tres pasos.', 'Low mood logged. There’s a guided one-minute pause, in three steps.'), L('Empezar', 'Start'), () => A.ex(null, { v: 'kind' })];
    }
    if (x !== b.x && x >= 4) return ['str', 'lotus', L('Estrés alto. Dos minutos soltando el aire despacio ayudan a bajar las pulsaciones.', 'High stress. Two minutes of slow out-breaths help bring your heart rate down.'), L('Empezar', 'Start'), () => A.ex(null, { v: 'breathe' })];
    if (e !== b.e && e < 30) return ['en', 'cup', L('Energía baja. Minuto y medio para soltar el cuerpo, sin moverte del sitio.', 'Low energy. A minute and a half to loosen your body, right where you are.'), L('Empezar', 'Start'), () => A.ex(null, { v: 'scan' })];
    if (z !== b.z && z > 0 && z < 6) return ['sl', 'moon', L(`Has dormido ${P.num(z)} h. Hoy, mejor un entreno suave y acostarte antes.`, `You slept ${P.num(z)} h. Take training easy today and go to bed earlier.`), L('Recordármelo', 'Remind me'), task(L('Acostarme antes', 'Go to bed earlier'), 'health', 'evening', '22:30')];
  };
  const money = (s, b) => {
    const N = nw(s.money, b.mo); if (N.length !== 1 || N[0].type !== 'out') return; const x = N[0], a = +x.amount || 0; if (P.moneyMonth(x) !== b.T.slice(0, 7)) return;
    const c = x.cat || 'other', cap = +s.budgets[c] || 0, go = [L('Ver el mes', 'See the month'), () => P.jump({ v: 'money' })], nm = esc(t('c_' + c));
    if (cap > 0) {
      const sp = catSum(s, c), was = sp - a;
      if (sp > cap && was <= cap) return ['cap-' + c, 'wallet', L(`${nm}: ${eu(sp)} de un tope de ${eu(cap)}. Son ${eu(sp - cap)} de más.`, `${nm}: ${eu(sp)} of a ${eu(cap)} limit. That’s ${eu(sp - cap)} over.`), ...go];
      if (sp >= cap * .8 && was < cap * .8) return ['cap8-' + c, 'wallet', L(`${nm}: quedan ${eu(cap - sp)} de ${eu(cap)} hasta fin de mes.`, `${nm}: ${eu(cap - sp)} of ${eu(cap)} left this month.`), ...go];
    }
    const n = P.diNow && P.diNow(); if (!n) return;
    if (n.left < 0 && b.l >= 0) return ['neg', 'wallet', n.save > 0 ? L(`Con este gasto no llegas a guardar los ${eu(n.save)} de este mes: faltan ${eu(-n.left)}.`, `With this expense you fall ${eu(-n.left)} short of saving ${eu(n.save)} this month.`) : L(`Con este gasto el mes se queda ${eu(-n.left)} por debajo.`, `This expense leaves the month ${eu(-n.left)} short.`), ...go];
    if (n.left < 0) return ['over', 'wallet', L(`El mes va ${eu(-n.left)} por encima de lo que entra. Hasta el ${esc(P.fmt(n.until, { day: 'numeric', month: 'long' }))} conviene dejarlo en lo necesario.`, `This month is ${eu(-n.left)} over what comes in. Until ${esc(P.fmt(n.until, { day: 'numeric', month: 'long' }))}, best keep to essentials.`), ...go];
    if (n.left > 0 && n.day > 0 && a >= n.day * 2) return ['big', 'wallet', n.save > 0 ? L(`Para guardar ${eu(n.save)} este mes, ahora salen ${eu(n.day)} al día.`, `To save ${eu(n.save)} this month, you now have ${eu(n.day)} a day.`) : L(`Quedan ${eu(n.left)} este mes, ${eu(n.day)} al día.`, `${eu(n.left)} left this month, ${eu(n.day)} a day.`), ...go];
  };
  const food = (s, b) => {
    const N = nw(s.workouts, b.w); if (N.length !== 1 || N[0].date !== b.T) return; const g = (P.foodTarget && P.foodTarget(b.T)) || s.foodGoal, p = Math.round(g.p - P.macros(b.T).p); if (!(p >= 15)) return;
    return ['prot', 'dumbbell', L(`Entreno guardado. Hoy te faltan ${p} g de proteína.`, `Workout saved. You have ${p} g of protein to go today.`), L('Ver qué comer', 'See what to eat'), () => P.jump({ v: 'recipes' })];
  };
  const plan = (s, b) => {
    const T = b.T, K = nw(s.tasks, b.k).filter(k => k.date === T && !k.done), n = s.tasks.filter(k => k.date === T && !k.done).length;
    if (K.length === 1 && n > 8) { const id = K[0].id; return ['full', 'list', L(`Ya son ${n} tareas para hoy. Esta puede ir mañana.`, `That makes ${n} tasks for today. This one could wait until tomorrow.`), L('Pasar a mañana', 'Move to tomorrow'), () => P.change(q => { const k = q.tasks.find(y => y.id === id); if (k) k.date = P.add(T, 1); }, t('moved'))]; }
    const E = nw(s.events, b.ev).find(e => e.type === 'birthday'), d = E && Array.from({ length: 15 }, (_, i) => i).find(i => P.add(T, i).slice(5) === E.date.slice(5));
    if (d >= 0) { const N = P.nm(E, 'title'); return ['bd-' + E.id, 'star', L(`${esc(N)}: ${d === 0 ? 'es hoy' : d === 1 ? 'es mañana' : `faltan ${d} días`}. ¿Apunto lo del regalo?`, `${esc(N)}: ${d === 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`}. Add a gift reminder?`), L('Apuntarlo', 'Add it'), task(L('Regalo: ', 'Gift: ') + N, 'social', 'afternoon', '', { flag: true, bd: E.id })]; }
    const V = nw(s.trips, b.tr)[0], v = V && V.from ? P.diff(T, V.from) : -1; if (v >= 1 && v <= 21) return ['tr-' + V.id, 'plane', L(`${v === 1 ? 'Queda un día' : `Quedan ${v} días`} para el viaje. La maleta es un buen comienzo.`, `${v} day${v === 1 ? '' : 's'} until the trip. Packing is a good place to start.`), L('Abrir viaje', 'Open trip'), () => P.jump({ v: 'trips', k: 'trip', val: V.id })];
  };
  const R = { mood, money, food, plan };

  /* ---------- el aviso: uno a la vez, se va solo y espera si lo estás leyendo ---------- */
  const show = ([, i, tx, b, f]) => {
    let box = P.$('#toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('role', 'status'); document.body.append(box); } P.$$('.avx', box).forEach(x => x.remove());
    const el = document.createElement('div'); el.className = 'toast avx'; el.innerHTML = `<i>${ic(i)}</i><span>${tx}</span><button type="button" class="go">${b}</button><button type="button" class="no" aria-label="${t('close')}">${ic('x')}</button>`;
    let tm; const bye = () => { clearTimeout(tm); el.classList.add('out'); setTimeout(() => el.remove(), 350); }, go = () => { clearTimeout(tm); tm = setTimeout(bye, 12000); };
    el.querySelector('.go').onclick = () => { const D = [...document.querySelectorAll('dialog[open]')]; bye(); D.forEach(d => d.close2 && d.close2()); setTimeout(f, D.length ? 320 : 0); }; el.querySelector('.no').onclick = bye;
    ['pointerenter', 'focusin'].forEach(k => el.addEventListener(k, () => clearTimeout(tm))); ['pointerleave', 'focusout'].forEach(k => el.addEventListener(k, go)); box.append(el); go(); if (P.toastIn) setTimeout(P.toastIn, 260);
  };
  /* si la sugerencia de arriba ya dice lo mismo y se ve, no se repite abajo */
  const DUP = { str: 'calm', sl: 'sleep', prot: 'food', bd: 'bday', tr: 'trip', low: 'low' }, yaDicho = k => { const e = P.$(`.sug[data-k="s-${DUP[k.split('-')[0]]}"]`), r = e && e.getBoundingClientRect(); return !!r && r.bottom > 0 && r.top < innerHeight; };
  const ch0 = P.change; let dentro = false;
  P.change = (fn, u) => {
    if (dentro || !P.S) return ch0(fn, u); let a = null; dentro = true;
    try {
      ch0(s => {
        let b = null; try { b = foto(s); } catch (e) { console.error(e); } fn(s); if (!b) return;
        try { P.fresh(); const w = s.settings.avd && s.settings.avd.d === b.T ? s.settings.avd.k : []; for (const k in R) { const r = on(k) && R[k](s, b); if (r && !w.includes(r[0])) { a = r; s.settings.avd = { d: b.T, k: [...w, r[0]] }; break; } } } catch (e) { console.error(e); }
      }, u);
    } finally { dentro = false; }
    if (a && !yaDicho(a[0])) show(a);
  };

  /* ---------- vida en reposo ---------- */
  const H = document.documentElement, REST = 9000, lyr = document.createElement('div'); let tm, last = 0; lyr.className = 'rep'; lyr.setAttribute('aria-hidden', 'true'); lyr.innerHTML = '<i></i><i></i>';
  const arm = () => { clearTimeout(tm); tm = setTimeout(quiet, REST); };
  function quiet() { const ok = !document.hidden && !P.calm() && look().rest !== false && !document.querySelector('dialog[open],.brz'); H.classList.toggle('quieto', ok); if (ok && P.restTick) P.restTick(); arm(); }
  const wake = () => { const n = Date.now(); if (n - last < 400) return; last = n; H.classList.remove('quieto'); arm(); };
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'visibilitychange'].forEach(k => addEventListener(k, wake, { passive: true, capture: true }));
  const V = ['proyecto', 'jardin', 'invierno', 'mosaico', 'revista', 'eclipse'].find(d => location.pathname.includes(`/${d}/`)); if (V) H.classList.add('v-' + V); document.body.prepend(lyr); arm();
})();
