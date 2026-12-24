/* Una tarea que es lo mismo que un hábito se marca una sola vez: lo que se haga en un sitio vale en el otro.
   task.hab: sin valor = se reconoce por el nombre; '-' = ninguno; un id = ese hábito. task.hv: lo que llevaba el hábito antes de marcarlo desde aquí. */
(function () {
  const P = window.P, L = (a, b) => (P.lang === 'es' ? a : b), esc = P.esc;
  const PAJA = new Set('a al la el los las lo un una unos unas de del mi mis en con por para que y o the an my of to in at for and hoy dia today rato poco bit min mins minuto minutos minute minutes hora horas hour hours h pagina paginas pag pags page pages vaso vasos glass glasses litro litros litre litres liter liters km paso pasos step steps vez veces time times ir hacer practicar tomar tomarme beber go do have take drink practice practise session sesion'.split(' ')), IGUAL = { gym: 'gimnasio', gimnasio: 'gimnasio', entrenar: 'gimnasio', workout: 'gimnasio' };
  const raiz = w => { if (IGUAL[w]) return IGUAL[w]; const r = w.replace(/(aciones|acion|ations|ation|iendo|ando|ating|ate|ing|ar|er|ir|es|s)$/, ''); return r.length > 1 ? r : w; }, C = new Map();
  const clave = s => { s = String(s || ''); if (C.has(s)) return C.get(s); if (C.size > 4000) C.clear(); const k = [...new Set(s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^\p{L}\p{N}]+/u).filter(w => w && !/^\d/.test(w) && !PAJA.has(w)).map(raiz))].sort().join(' '); C.set(s, k); return k; };
  const auto = titulo => { const k = clave(titulo); return (k && P.S.habits.find(h => clave(P.nm(h)) === k)) || null; };
  const suyo = k => (k.hab === '-' ? null : k.hab ? P.find('habits', k.hab) || null : auto(P.nm(k, 'title')));
  /* una tarea por hábito y día: si hay dos que se llaman igual, manda la elegida a mano y luego la primera */
  const pares = P.cached ? () => P.cached('enlaces', calc) : () => calc();
  function calc() { const m = new Map(), v = new Map(); P.S.tasks.forEach(k => { if (!k.date) return; const h = suyo(k); if (!h) return; const q = k.date + ' ' + h.id, o = v.get(q); if (o && !(k.hab && !o.hab)) return; if (o) m.delete(o.id); v.set(q, k); m.set(k.id, { k, h }); }); return m; }
  P.habOf = k => (pares().get(k.id) || {}).h || null;
  P.taskOfHab = (h, d) => { for (const x of pares().values()) if (x.h.id === h.id && x.k.date === d) return x.k; return null; };
  const hecho = (h, d) => P.val(h, d) >= h.target, pon = (h, d, v) => (h.role === 'sleep' ? P.setSleep(d, v) : P.setVal(h, d, v));
  const foto = () => { const o = new Map(); calc().forEach(({ k, h }, id) => o.set(id, { h: h.id, d: k.date, t: k.done, v: hecho(h, k.date) })); return o; };
  const iguala = (k, h, on, desde) => {
    if (desde === 'h') { if (on) { k.done = k.date; k.hv = 0; } else { k.done = null; delete k.hv; } }
    else if (on) { k.hv = P.val(h, k.date); pon(h, k.date, h.target); } else { const a = +k.hv || 0; pon(h, k.date, a < h.target ? a : 0); delete k.hv; }
  };
  const tras = b => calc().forEach(({ k, h }, id) => {
    if (k.date > P.today() || (k.done && k.done !== k.date)) return;
    const w = b.get(id), T = !!k.done, H = hecho(h, k.date); if (T === H) return; if (w && w.t && !T && w.t !== k.date) return;
    if (!w || w.h !== h.id || w.d !== k.date) iguala(k, h, true, H ? 'h' : 't'); else if (w.v !== H) iguala(k, h, H, 'h'); else if (!!w.t !== T) iguala(k, h, T, 't');
  });
  const c0 = P.change; P.change = (fn, u) => c0(s => { const b = foto(); fn(s); tras(b); }, u);
  /* lo que ya estaba marcado hoy en un solo sitio */
  P.linkToday = () => { let n = 0; const T = P.today(); calc().forEach(({ k, h }) => { if (k.date !== T || (k.done && k.done !== T)) return; const a = !!k.done, b = hecho(h, T); if (a !== b) { iguala(k, h, true, b ? 'h' : 't'); n++; } }); if (n) P.save(); return n; };
  if (P.S) P.linkToday();

  /* el Dashboard lo enseña una vez, como hábito; si la tarea tenía hora, se la presta */
  P.tasksHoy = d => { const H = P.habsOn(d), nav = P.navKeys(); return P.tasksOn(d).filter(k => { const h = nav.includes('habits') && P.habOf(k); return !h || !H.includes(h); }); };
  P.habHora = (h, d) => (P.taskOfHab(h, d) || {}).time || '';

  /* en la ficha de la tarea se ve y se cambia */
  P.habField = k => { const a = auto(P.nm(k, 'title')); return P.F.sel('hab', L('Cuenta como hábito', 'Counts as a habit'), k.hab || '', [['', L('Según el nombre', 'By its name') + (a ? ': ' + P.nm(a) : '')], ['-', L('Ninguno', 'None')], ...P.S.habits.map(h => [h.id, P.nm(h)])]); };
  P.habFieldOn = d => d.addEventListener('input', e => { if (e.target.name !== 'title') return; const a = auto(e.target.value), o = d.querySelector('[name=hab] option'); if (o) o.textContent = L('Según el nombre', 'By its name') + (a ? ': ' + P.nm(a) : ''); });
  P.habRead = (k, v) => { if (v.hab) k.hab = v.hab; else delete k.hab; };
  P.habTag = k => { const h = P.habOf(k); return h ? `<span data-tip="${L('Se marca a la vez que el hábito', 'Ticked together with the habit')}: ${esc(P.nm(h))}">${P.icon(h.icon)}</span>` : ''; };
})();
