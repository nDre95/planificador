/* Versión F: Eclipse. El tablero de Mosaico en negro, con la ciudad de tu año encima y las colecciones en 3D */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions, $ = P.$, K = P.kit, L = (es, en) => (P.lang === 'es' ? es : en), lk = P.link;
  P.areaColor = { health: '#ff7a1a', mind: '#e4e4e7', work: '#a1a1aa', money: '#ffb02e', home: '#ffd98a', social: '#ff9d5c', growth: '#d4d4d8', travel: '#8b8b94', creative: '#d97a2b' };
  P.vitColor = { sleep: '#e4e4e7', mood: '#ff7a1a', calm: '#a9a9b2', energy: '#ffb02e', food: '#ffd98a', body: '#d97a2b', disc: '#ffc766', focus: '#d2d2d8', save: '#9696a1' };
  const U = (P.ui = { view: 'today', hday: null, hmonth: null }), views = {}; P.compact = true;
  P.T.pick_f = ['Eclipse', 'Eclipse'];
  const REST = 'rings hweek quit now taste media challenge stars quest breathe focus trip medals write save body',
    /* el reparto de la portada: el sueño arriba a la izquierda, el checklist arriba a la derecha y el dinero debajo de él; en el móvil manda el orden de siempre */
    TOP = () => (innerWidth >= 1680 ? 'sleep food gym habits-l plan water money wmood pills quick state-h' : innerWidth >= 1500 ? 'sleep food habits-l gym plan money pills water wmood state-h quick' : innerWidth >= 761 ? 'sleep habits-l food gym plan state-l rings money wmood pills water quick' : 'food gym habits-m plan state-l money pills water sleep wmood quick'), DEF = () => [...new Set(`${TOP()} ${REST}`.split(' '))].map(k => k.split('-'));
  views.today = () => {
    const T = P.today(), M = P.ciudadMetricas, k = P.ciudadM(), m = M[k], [n, u] = m.big(), st = P.bestStreak(), pc = P.dayPct(T);
    return `<header class="ech"><canvas class="cdc" tabindex="0" role="img" aria-label="${L('Tu último año, un edificio por día. Muévete con las flechas y pulsa Intro para abrir un día.', 'Your last year, one building per day. Move with the arrow keys and press Enter to open a day.')}"></canvas><div class="cdl" aria-live="polite"></div>
<div class="eht"><h1>${P.greet()}<!--q--></h1><p>${esc(P.long(T))}${P.motto() ? `, <button data-a="settings">${P.motto()}</button>` : ''}</p></div>
<button class="ehn" data-k="ehn-${k}" ${lk(m.go[0])}><b class="tn">${esc(String(n))}<i>${u}</i></b><span>${m.cap()}</span>${m.sub() ? `<small>${m.sub()}</small>` : ''}</button>
<div class="seg ehs" role="group" aria-label="${L('Qué mide la ciudad', 'What the city measures')}">${Object.keys(M).map(q => `<button type="button" class="${q === k ? 'on' : ''}" data-a="cdM" data-v="${q}" aria-pressed="${q === k}">${M[q].n()}</button>`).join('')}</div>
<div class="ehb"><button class="ehr" ${lk('habits')} aria-label="${L(`${st} días de racha`, `${st}-day streak`)}, ${Math.round(pc * 100)}%"><span class="bra" style="--v:${Math.round(pc * 100)}%" aria-hidden="true"><i></i><u></u><u></u><u></u><u></u></span><b class="tn">${st}</b><small>${st === 1 ? L('día de racha', 'day streak') : L('días de racha', 'day streak')}</small></button><button class="ibtn" data-a="lookOpen" aria-label="${L('Cambiar el aspecto', 'Change the look')}" data-tip="${L('Aspecto', 'Look')}">${ic('palette')}</button></div></header>${P.tiles('eclipse', DEF())}${P.yearBoard()}`;
  };
  const LOGO = '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="10.500" fill="none" stroke="var(--acc)" stroke-width="1.600"/><circle cx="16.500" cy="12.500" r="9.200" fill="var(--ink)"/></svg>';
  const side = v => P.panel(v, { brand: `${LOGO}<b>${t('pick_f')}</b>` });
  let last = null, tm;
  function draw(fresh) {
    if (!P.S) return; const v = views[U.view] || P.sections[U.view] ? U.view : 'today', nw = fresh || v !== last, el = $('#view'); document.title = `${P.navName(v)} · ${t('pick_f')}`;
    const go = () => {
      document.body.dataset.v = v; P.paint($('#side'), side(v)); P.panelFit(); if (nw) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }
      P.paint(el, P.estTrans(v, P.tecTrans(P.dress(v, P.viewFn(views, v)(U)))), nw); P.live(el, nw); if (nw && !fresh) scrollTo(0, 0); P.ciudad(v === 'today' ? $('.cdc', el) : null); P.estMount(el); P.objetos(el); if (nw) P.asoma(el);
    };
    if (nw) { clearTimeout(tm); tm = setTimeout(() => el.classList.remove('enter'), 2000); } const mv = nw && last && !fresh; last = v; P.swap(go, mv);
  }
  const read = () => { U.view = location.hash.slice(1).split('/')[0] || 'today'; if (U.view === 'vision') U.view = 'today'; };
  addEventListener('hashchange', () => { U.help = null; read(); draw(); }); A.go = (e, d) => { location.hash = d.v; };
  setInterval(() => { if (U.view === 'today' && !document.hidden && !$('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) draw(); }, 60000);
  P.newDay = () => { U.hday = null; }; P.estListo(); read(); P.boot(draw);
})();
