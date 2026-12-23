/* Versión D: Mosaico. Un tablero de recuadros vivos que cada persona ordena a su gusto. */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions, $ = P.$, K = P.kit, L = (es, en) => (P.lang === 'es' ? es : en), lk = P.link;
  P.areaColor = { health: '#f2a672', mind: '#8fc7f2', work: '#c3a6f5', money: '#9fdcb0', home: '#e8c9a0', social: '#f29ab0', growth: '#7fd6c8', travel: '#7fb4f0', creative: '#f2876a' };
  const U = (P.ui = { view: 'today', hday: null, hmonth: null }), views = {}; P.compact = true;
  P.T.pick_d = ['Mosaico', 'Mosaic'];
  const nav = () => P.navKeys(), nm = P.navName;
  const greet = P.greet;
  const motto = P.motto;
  /* el tablero de partida; se cambia con «Editar recuadros» */
  const DEF = ['state', 'plan', 'say', 'rings', 'gym', 'water', 'sleep', 'wmood', 'food', 'habits-l', 'hweek', 'quit', 'money', 'quick', 'pills', 'now', 'taste', 'media', 'challenge', 'stars', 'quest', 'breathe', 'focus', 'trip', 'medals', 'write', 'save', 'body'].map(k => k.split('-'));
  views.today = () => {
    const S = P.S, T = P.today(), pc = P.dayPct(T), st = P.bestStreak(), li = P.lightUI();
    return `<i class="today"></i><header class="mhd"><div><h1>${greet()}<!--q--></h1><p>${esc(P.long(T))}${motto() ? ` · <button data-a="settings">${motto()}</button>` : ''}</p></div><div class="fg"><button class="ibtn" data-a="ajset" data-k="mlook" data-v="${li ? 'dark' : 'light'}" data-p="settings.look.mosaico.mode" aria-label="${li ? L('Modo oscuro', 'Dark mode') : L('Modo claro', 'Light mode')}" data-tip="${li ? L('Modo oscuro', 'Dark mode') : L('Modo claro', 'Light mode')}">${ic(li ? 'moon' : 'sun')}</button><button class="ibtn" data-a="lookOpen" aria-label="${L('Cambiar el aspecto', 'Change the look')}" data-tip="${L('Aspecto', 'Look')}">${ic('palette')}</button><button class="mdr" ${lk('habits')} aria-label="${L(`${st} días de racha, ${Math.round(pc * 100)}% de los hábitos de hoy`, `${st}-day streak, ${Math.round(pc * 100)}% of today’s habits`)}" data-tip="${Math.round(pc * 100)}% ${L('de hoy', 'of today')}">${K.ring(pc, { s: 76, c: K.k(2), mid: '', l: Math.round(pc * 100) + '%' })}<span><b class="tn">${st}</b><small>${L('días', 'days')}</small></span></button></div></header>${P.tiles('mosaico', DEF)}${P.yearBoard()}`;
  };
  const LOGO = '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="2" width="11" height="14" rx="4" fill="var(--k4)"/><rect x="15" y="2" width="11" height="8" rx="4" fill="var(--k1)"/><rect x="15" y="12" width="11" height="14" rx="4" fill="var(--k3)"/><rect x="2" y="18" width="11" height="8" rx="4" fill="var(--k2)"/></svg>';
  const a = (k, v) => `<a href="#${k}" class="${k === v ? 'on' : ''}" ${k === v ? 'aria-current="page"' : ''} aria-label="${nm(k)}">${ic(P.navIcon[k])}<span>${nm(k)}</span></a>`, TB = ['today', 'todo', 'habits', 'wellbeing'];
  const side = v => { const N = nav(), G = [['today'], ['todo', 'habits', 'calendar', 'goals', 'reset'], ['wellbeing', 'journal', 'gym', 'recipes'], ['money', 'media', 'trips'], ['board', 'notes', 'profile']].map(g => g.filter(k => N.includes(k)).sort((x, y) => N.indexOf(x) - N.indexOf(y))).filter(g => g.length); return `<div class="mbr">${LOGO}<b>${t('pick_d')}</b></div><button class="mqa" data-a="quick" data-tip="Ctrl K">${ic('plus')}<span>${t('add')}</span></button><div class="mnv">${G.map(g => g.map(k => a(k, v)).join('')).join('<hr>')}<hr>${a('settings', v)}</div><div class="mtb">${TB.map(k => a(k, v)).join('')}<button data-a="moreNav" class="${TB.includes(v) ? '' : 'on'}">${ic('areas')}<span>${t('more')}</span></button></div>`; };
  P.T.more = P.T.more || ['Más', 'More'];
  A.moreNav = () => { const g = P.dialog({ title: L('Todas las secciones', 'All sections'), body: `<div class="navg">${nav().concat('settings').map(k => a(k, U.view)).join('')}</div>` }); g.addEventListener('click', e => { if (e.target.closest('.navg a')) g.close2(); }); };
  let last = null, tm;
  function draw(fresh) {
    if (!P.S) return; const v = views[U.view] || P.sections[U.view] ? U.view : 'today', nw = fresh || v !== last, el = $('#view'); document.title = `${nm(v)} · ${t('pick_d')}`; P.paint($('#side'), side(v));
    const go = () => { document.body.dataset.v = v; if (nw) { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); } P.paint(el, P.dress(v, P.viewFn(views, v)(U)), nw); P.live(el, nw); if (nw) { if (!fresh) scrollTo(0, 0); if (P.moteColor) P.moteColor(); } };
    if (nw) { clearTimeout(tm); tm = setTimeout(() => el.classList.remove('enter'), 2400); } const mv = nw && last && !fresh; last = v; P.swap(go, mv);
  }
  const read = () => { U.view = location.hash.slice(1).split('/')[0] || 'today'; if (U.view === 'vision') U.view = 'today'; };
  addEventListener('hashchange', () => { U.help = null; read(); draw(); }); A.go = (e, d) => { location.hash = d.v; };
  setInterval(() => { if (U.view === 'today' && !document.hidden && !$('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) draw(); }, 60000);
  P.newDay = () => { U.hday = null; }; read(); P.boot(draw); P.motes();
})();
