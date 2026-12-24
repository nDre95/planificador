/* El panel de opciones: las mismas secciones y grupos en todos los diseños, cada uno con su aspecto.
   Siempre en una columna: en ventanas bajas los títulos de grupo pasan a ser una línea. */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions, L = (a, b) => (P.lang === 'es' ? a : b), nm = P.navName, D = document.documentElement;
  const G = [[() => L('Día a día', 'Day to day'), ['today', 'todo', 'calendar', 'habits', 'goals', 'journal']], [() => L('Cuidado', 'Self care'), ['gym', 'recipes', 'health', 'wellbeing']], [() => L('Estilo de vida', 'Lifestyle'), ['money', 'media', 'learn', 'trips', 'wardrobe', 'profile']]];
  P.navGroups = () => { const N = P.navKeys(), o = ((P.S.settings.nav || {}).order || []).length; return G.map(([n, g]) => { const Q = g.filter(k => N.includes(k)); if (o) Q.sort((x, y) => N.indexOf(x) - N.indexOf(y)); return [n(), Q]; }).filter(g => g[1].length); };
  let O = {};
  const real = k => (k === 'today' && P.design === 'invierno' ? 'vision' : k), logo = k => (O.logo ? O.logo(real(k)) : ic(P.navIcon[k])), slim = () => ((P.S.settings.look || {})[P.design] || {}).slim !== false; /* 88 px salvo que se ensanche a mano */
  const a = (k, v) => { const on = real(k) === v || k === P.navOf(v); return `<a href="#${real(k)}" data-v="${k}" class="${on ? 'on' : ''}" ${on ? 'aria-current="page"' : ''} aria-label="${esc(nm(k))}" data-tip="${esc(nm(k))}">${logo(k)}<span>${esc(nm(k))}</span></a>`; };
  P.panel = (v, o) => {
    O = o || O; D.dataset.slim = slim() ? 'si' : 'no'; const TB = O.tabs || ['today', 'todo', 'habits', 'wellbeing'], s = slim();
    return `<div class="pn-b">${O.brand}<button class="ibtn" data-a="ajset" data-p="settings.look.${P.design}.slim" data-v="${!s}" aria-label="${s ? L('Ensanchar el menú', 'Widen the menu') : L('Estrechar el menú', 'Narrow the menu')}">${ic(s ? 'chevr' : 'chevl')}</button></div><button class="pn-q" data-a="quick" aria-label="${t('add')}">${ic('plus')}<span>${t('add')}</span></button><div class="pn-l">${P.navGroups().map(([n, Q]) => `<p>${n}</p><div>${Q.map(k => a(k, v)).join('')}</div>`).join('')}</div><div class="pn-s">${a('settings', v)}${O.extra || ''}</div><div class="pn-t">${TB.map(k => a(k, v)).join('')}<button data-a="moreNav" class="${TB.some(k => real(k) === v || k === P.navOf(v)) ? '' : 'on'}">${ic('areas')}<span>${t('more')}</span></button></div>`;
  };
  P.T.more = P.T.more || ['Más', 'More'];
  A.moreNav = () => { const v = P.ui.view, g = P.dialog({ title: L('Todas las secciones', 'All sections'), wide: 1, body: `<div>${P.navGroups().map(([n, Q], i, l) => `<p class="pn-h">${n}</p><div class="navg">${Q.map(k => a(k, v)).join('')}${i === l.length - 1 ? a('settings', v) : ''}</div>`).join('')}</div>` }); g.addEventListener('click', e => { if (e.target.closest('.navg a')) g.close2(); }); };
  P.panelFit = () => {
    /* en las filas que se deslizan, la opción activa queda a la vista */
    setTimeout(() => document.querySelectorAll('#view .ocv .on, #view .pl-sib .on').forEach(x => { const q = x.parentElement; if (q.scrollWidth > q.clientWidth + 4) q.scrollLeft = x.offsetLeft - q.offsetLeft - (q.clientWidth - x.offsetWidth) / 2; }), 90);
    const el = document.querySelector('.pn'), l = el && el.querySelector('.pn-l'); if (!l || innerWidth <= 760) return;
    const g = [...l.querySelectorAll(':scope>div')].map(x => x.children.length), n1 = g.reduce((x, y) => x + y, 0), fino = slim() || innerWidth <= 1100; el.dataset.m = fino ? 'ico' : 'uno';
    const fila = cab => (l.clientHeight - cab * g.length + (cab === 9 ? 9 : 0) - 1) / n1, junto = !fino && fila(25) < 28, r = fila(fino || junto ? 9 : 25);
    el.dataset.m = fino ? (r < 37 ? 'ico' : 'fino') : junto ? 'junto' : 'uno'; el.style.setProperty('--rh', Math.floor(Math.max(22, Math.min(fino ? 46 : 38, r)) * 10) / 10 + 'px');
  };
  P.navW = () => { const e = innerWidth > 760 && document.querySelector('.pn'); return e ? e.offsetWidth : 0; };
  let q = 0; addEventListener('resize', () => { cancelAnimationFrame(q); q = requestAnimationFrame(P.panelFit); });
})();
