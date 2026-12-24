/* Suplementos y medicinas en el Dashboard: un detalle pequeño dentro de lo que cada diseño ya tiene.
   Los datos vienen de P.tomasDatos (salud.js). En Invierno no hace falta: ya salen en su caja «Salud». */
(() => {
  const { esc, ic } = P, L = (a, b) => (P.lang === 'es' ? a : b), ORD = 'wbltdn';
  /* lo de ahora: lo pendiente hasta este momento y lo ya tomado en él; si no queda nada, lo siguiente del día */
  const pick = D => {
    const i = x => ORD.indexOf(x.slot), n = ORD.indexOf(D.now), due = D.list.filter(x => !x.done && (x.late || i(x) <= n));
    if (due.length) return { Q: D.list.filter(x => due.includes(x) || (x.done && x.slot === due[due.length - 1].slot)), h: due.every(x => x.slot === due[0].slot) ? due[0].slotN : L('Por tomar', 'To take') };
    const nx = D.list.find(x => !x.done); return nx ? { Q: D.list.filter(x => x.slot === nx.slot), h: nx.slotN, soon: 1 } : { Q: [], h: L('Tomas de hoy', 'Today’s doses'), all: 1 };
  };
  P.tomas = k => {
    let D; try { D = P.tomasDatos ? P.tomasDatos() : null; } catch (e) { console.error('tomas', e); }
    if (!D || !D.total) return '';
    const { Q, h, soon, all } = pick(D), T = P.today(), S = Q.slice(0, 5), pic = k === 'frasco';
    return `<div class="tm tm-${k} ${soon ? 'soon' : ''}" data-k="tomas" role="group" aria-label="${L('Suplementos y medicinas', 'Supplements and medicines')}"><a class="tmh" href="#health">${esc(h)}</a>${S.map(x => `<button data-a="saTk" data-t="${x.t}" data-id="${esc(x.id)}" data-s="${esc(x.s)}" data-d="${T}" data-k="t${esc(x.t + x.id + x.s)}" class="tmb ${x.done ? 'on' : ''} ${x.late ? 'late' : ''}" style="--c:${esc(x.c)}" aria-pressed="${x.done}" aria-label="${esc(x.n)}${x.time ? ', ' + esc(x.time) : ''}">${pic ? `<span class="tmi">${x.svg}</span>` : '<i class="tmd"></i>'}<span class="tmn">${esc(x.n)}</span>${x.time ? `<small class="tn">${esc(x.time)}</small>` : ''}</button>`).join('')}${Q.length > S.length ? `<a class="tmh" href="#health">+${Q.length - S.length}</a>` : ''}<a class="tmc tn" href="#health" aria-label="${D.done} ${L('de', 'of')} ${D.total}">${all ? ic('check') : ''}${D.done}/${D.total}</a></div>`;
  };
  /* Mosaico: dentro de «Tu día», bajo la semana */
  const plan = P.cards.plan; if (P.design === 'mosaico' && plan) P.cards.plan = Object.assign({}, plan, { html: (...a) => { const h = plan.html(...a), i = h.indexOf('</div>', h.indexOf('class="plw"')), sel = (P.ui.tl || {}).pd; return i < 0 || (sel && sel !== P.today()) ? h : h.slice(0, i + 6) + P.tomas('frasco') + h.slice(i + 6); } });
})();
