/* Versión E: Revista. Papel crema, barra negra, titulares con serifa y fotos grandes. */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions, $ = P.$, K = P.kit, L = (es, en) => (P.lang === 'es' ? es : en), lk = P.link;
  P.areaColor = { health: '#b8325f', mind: '#6a5fd0', work: '#3f74c0', money: '#2f8558', home: '#b56a1e', social: '#c24a30', growth: '#1f8080', travel: '#8a5fb5', creative: '#8f6a33' };
  const U = (P.ui = { view: 'today', hday: null, hmonth: null }), views = {}; P.compact = true;
  P.T.pick_e = ['Revista', 'Magazine']; P.T.more = P.T.more || ['Más', 'More'];
  /* aquí las cifras van con serifa, no con puntos */
  K.dots = (x, o = {}) => `<b class="rv-n" style="font-size:${Math.round((o.h || 42) * 1.08)}px${o.c ? `;color:${o.c}` : ''}" role="img" aria-label="${esc(o.l || String(x))}">${esc(String(x))}</b>`;
  const nm = P.navName;
  const groupOf = v => (P.navGroups().find(g => g[1].includes(P.navOf(v))) || [t('pick_e')])[0];
  const DEF = ['plan-l', 'habits-m', 'water', 'food', 'routine', 'projects-l', 'word-m', 'gym', 'money', 'sleep', 'wmood', 'goal', 'media', 'trip'].map(k => k.split('-'));
  /* lo próximo señalado: cumpleaños, viaje o fiesta */
  const soon = () => { const T = P.today(), Y = +T.slice(0, 4), S = P.S, Q = []; const put = (d, n, a) => { const k = P.diff(T, d); if (k >= 0 && k < 60) Q.push([k, n, a]); }; S.trips.forEach(x => x.from && put(x.from, P.nm(x, 'title') || L('el viaje', 'the trip'), lk('trips'))); S.events.filter(e => e.type === 'birthday').forEach(e => { [Y, Y + 1].forEach(y => put(`${y}-${e.date.slice(5)}`, P.nm(e, 'title'), lk('calendar'))); }); [[`${Y}-12-25`, L('Navidad', 'Christmas')], [`${Y + 1}-01-01`, String(Y + 1)]].forEach(([d, n]) => put(d, n, lk('calendar'))); return Q.sort((a, b) => a[0] - b[0])[0]; };
  views.today = () => {
    const T = P.today(), pc = P.dayPct(T), n = soon(), h1 = P.greet().split(', '), sel = (U.tl || {}).pd || T, F = P.plPics().slice(0, 7), mt = P.motto(), say = (U.tl || {}).say || '';
    return `<i class="today"></i><div class="rv-ph">${F.map((f, i) => `<button ${lk('year')} style="--i:${i}" aria-label="${esc(f.c || L('Abrir tu año', 'Open your year'))}"><span class="pl-ph">${ic('image')}<img class="pl-im" src="${esc(f.u)}" alt=""></span></button>`).join('')}</div>
<header class="rv-hd"><div><p class="rv-eb">${esc(P.long(T))}${n ? `<button ${n[2]}>${n[0] === 0 ? L('Hoy: ', 'Today: ') + esc(n[1]) : n[0] === 1 ? L('Mañana: ', 'Tomorrow: ') + esc(n[1]) : L(`${n[0]} días para ${esc(n[1])}`, `${n[0]} days to ${esc(n[1])}`)}</button>` : ''}</p><h1>${h1[0]}${h1[1] ? `, <em>${h1.slice(1).join(', ')}</em>` : ''}<!--q--></h1>${mt ? `<p><button data-a="settings">${mt}</button></p>` : ''}${P.tomas('linea')}</div><button class="rv-rg" ${lk('habits')} aria-label="${Math.round(pc * 100)}% ${L('de los hábitos de hoy', 'of today’s habits')}">${K.ring(pc, { s: 88, c: 'var(--acc)' })}<span>${t('habits')}</span></button></header>
<div class="rv-wk" role="group" aria-label="${L('Días de la semana', 'Days of the week')}">${P.week(T).map(d => `<button data-a="vvDay" data-d="${d}" class="${d === sel ? 'on' : ''}" aria-pressed="${d === sel}" aria-label="${esc(P.long(d))}"><small>${esc(P.wd(d))}</small><b class="tn">${+d.slice(8)}</b>${P.tasksHoy(d).some(k => !k.done) ? '<i></i>' : ''}</button>`).join('')}</div>
<div class="wd rv-say"><label class="syf"><textarea rows="1" data-say data-k="say" placeholder="${L('Escribe lo que sea: dentista el viernes 10:00, 12 € comida, dormí 7 h', 'Write anything: dentist Friday 10:00, €12 lunch, slept 7h')}" aria-label="${L('Escribe tu día', 'Write your day')}">${esc(say)}</textarea>${window.SpeechRecognition || window.webkitSpeechRecognition ? `<button class="mic" data-a="rvMic" aria-label="${L('Dictar', 'Dictate')}" data-tip="${L('Dictar: lo transcribe el servicio de tu navegador', 'Dictate: your browser’s service transcribes it')}">${ic('mic')}</button>` : ''}<button data-a="vvSay" aria-label="${L('Guardar', 'Save')}">${ic('right')}</button></label><div class="syp" data-syp aria-live="polite"></div></div>${P.tiles('revista', DEF)}${P.yearBoard()}${P.plCred(F.map(f => f.k).filter(Boolean))}`;
  };
  let rec = null;
  A.rvMic = e => { if (rec) return rec.stop(); const R = window.SpeechRecognition || window.webkitSpeechRecognition, q = document.querySelector('[data-say]'); rec = new R(); rec.lang = P.lang === 'es' ? 'es-ES' : 'en-GB'; rec.onresult = x => { q.value = (q.value ? q.value + ', ' : '') + x.results[0][0].transcript; q.dispatchEvent(new Event('input', { bubbles: true })); q.focus(); }; rec.onend = () => { rec = null; e.classList.remove('on'); }; rec.onerror = x => { if (x.error === 'not-allowed') P.toast(L('El navegador no tiene permiso para el micrófono', 'The browser has no microphone permission')); }; e.classList.add('on'); try { rec.start(); } catch (x) { rec = null; } };
  const side = v => P.panel(v, { tabs: ['today', 'todo', 'habits', 'recipes'], brand: `<b>${t('pick_e')}</b>` });
  /* titulares: grupo encima y la última palabra en cursiva */
  const title = (v, h) => (v === 'today' ? h : h.replace(/<h1>([^<]*)/, (_, x) => { const w = x.trim().split(' '); return `<p class="rv-eb">${groupOf(v)}</p><h1>${w.length > 1 ? `${w.slice(0, -1).join(' ')} <em>${w[w.length - 1]}</em>` : x}`; }));
  let last = null, tm;
  function draw(fresh) {
    if (!P.S) return; const v = views[U.view] || P.sections[U.view] ? U.view : 'today', nw = fresh || v !== last, el = $('#view'); document.title = `${nm(v)} · ${t('pick_e')}`; P.paint($('#side'), side(v)); P.panelFit();
    const go = () => { document.body.dataset.v = v; if (nw) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); } P.paint(el, title(v, P.dress(v, P.viewFn(views, v)(U))), nw); P.live(el, nw); if (nw && !fresh) scrollTo(0, 0); };
    if (nw) { clearTimeout(tm); tm = setTimeout(() => el.classList.remove('enter'), 2000); } const mv = nw && last && !fresh; last = v; P.swap(go, mv);
  }
  const read = () => { U.view = location.hash.slice(1).split('/')[0] || 'today'; if (U.view === 'vision') U.view = 'today'; };
  addEventListener('hashchange', () => { U.help = null; read(); draw(); }); A.go = (e, d) => { location.hash = d.v; };
  setInterval(() => { if (U.view === 'today' && !document.hidden && !$('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) draw(); }, 60000);
  P.newDay = () => { U.hday = null; }; read(); P.boot(draw);
})();
