/* Los hábitos del día como un checklist: casilla, nombre, lo que llevas y su objeto 3D (lo pinta objetos.js) al final de la fila */
(function () {
  const P = window.P, esc = P.esc, L = (a, b) => (P.lang === 'es' ? a : b), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const fila = b => {
    const h = P.find('habits', b.dataset.id), d = b.dataset.d; if (!h) return ''; const on = b.classList.contains('on'), f = Math.min(1, (parseFloat(b.style.getPropertyValue('--f')) || 0) / 100), st = P.streak(h), wk = h.per === 'week', tip = b.dataset.tip || '';
    const sub = tip && !on ? tip : st > 1 ? (wk ? L(`${st} semanas seguidas`, `${st} weeks in a row`) : L(`${st} días seguidos`, `${st} days in a row`)) : wk ? L('Una vez por semana', 'Once a week') : on ? L('Hecho', 'Done') : L('Sin racha', 'No streak yet');
    return `<button type="button" role="checkbox" class="obx ${on ? 'on' : ''}" data-k="ob-${esc(h.id)}" data-a="hqTog" data-id="${esc(h.id)}" data-ic="${esc(h.icon)}" data-d="${esc(d)}" aria-checked="${on}" style="--c:#ffb02e;--f:${f.toFixed(3)}"><span class="obk" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5.5 12.6l4.3 4.3 8.700-9.600"/></svg></span><span class="obt"><b>${esc(cap(P.nm(h)))}</b><small>${esc(sub)}</small></span><span class="obs" aria-hidden="true">${P.hay3d() ? '' : P.icon(h.icon)}</span></button>`;
  };
  P.tecTrans = html => {
    if (!html.includes('class="hqsk "')) return html; const t = document.createElement('template'); t.innerHTML = html;
    t.content.querySelectorAll('.hqsk:not(.flat)').forEach(s => { const Q = [...s.querySelectorAll('button[data-id]')], B = Q.map(fila).filter(Boolean), n = Q.filter(b => b.classList.contains('on')).length, tab = s.closest('.hqhe'), d = document.createElement('div'); d.className = 'obb'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', L('Checklist de hábitos del día', 'Daily habit checklist')); d.innerHTML = (tab ? '' : `<div class="obg" aria-hidden="true">${Q.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`) + `<div class="obl">${B.join('')}</div>` + (P.hay3d() ? '<canvas class="obc" aria-hidden="true"></canvas>' : ''); s.replaceWith(d); });
    const c = t.content.querySelector('[data-k="wd-c-habits"]'); if (c) { const h = c.querySelector('h2,h3'), m = h && h.parentElement.querySelector('p'); if (h && h.childElementCount === 0) h.textContent = L('Checklist de hoy', 'Today’s checklist'); if (m && /^\d+ (de|of) \d+$/.test(m.textContent)) m.textContent += L(' hábitos hechos', ' habits done'); }
    const e = t.content.querySelector('.hqhe .obb'); if (e) { const m = e.closest('.hqhe').querySelector('header small'); if (m && m.textContent === L('Hoy', 'Today')) m.textContent = L('Checklist de hoy', 'Today’s checklist'); }
    /* el resumen cuenta solo los diarios y el checklist también los semanales: que se lea la diferencia */
    if (P.S.habits.some(h => h.per === 'week')) t.content.querySelectorAll('[data-k="wd-c-state"] .tri3 *').forEach(x => { if (!x.childElementCount && /^\d+ (de|of) \d+ (hábitos|habits)$/.test(x.textContent.trim())) x.textContent = L(x.textContent.trim() + ' diarios', x.textContent.trim().replace('habits', 'daily habits')); });
    return t.innerHTML;
  };
})();
