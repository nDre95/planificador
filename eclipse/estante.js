/* La estantería: una colección guardada de canto que se abre en abanico. Sale de las mismas listas que ya pinta la app
   (vinilos, películas, libros…), así cada ficha conserva su acción. */
(function () {
  const P = window.P, A = P.actions, ic = P.icon, esc = P.esc, $ = P.$, L = (a, b) => (P.lang === 'es' ? a : b), cl = P.clamp, lerp = (a, b, q) => a + (b - a) * q;
  const DAT = {}, LIVE = new Map(), OPEN = (P.estAbierta = {});
  const cfg = () => ((P.S.settings.look || {}).eclipse || {});

  /* ---------- de lista a estantería ---------- */
  const plano = k => (cfg().est || {})[k] === 0, NM = { lib: 1, arm: 1 };
  A.estV = (e, d) => { const s = P.S.settings, o = ((s.look = s.look || {}).eclipse = s.look.eclipse || {}); o.est = Object.assign({}, o.est, { [d.v]: plano(d.v) ? 1 : 0 }); P.save(); P.draw(); };
  /* una prenda no es una caja: cuelga de su percha y se ve por los dos lados */
  const prenda = b => { const p = b.querySelector('.ar-pi'), T = b.querySelector('b'), at = {}; if (!p || b.matches('.ar-nw')) return null; [...b.attributes].forEach(a => { if (/^data-/.test(a.name)) at[a.name] = a.value; }); const s = (b.querySelector('small') || {}).textContent || '', nm = T ? T.textContent : ''; return { k: b.dataset.k, title: nm, by: s, nm: [nm, s].filter(Boolean).join(', '), at, c: `<span class="${esc(p.className)}">${p.innerHTML}</span>`, gar: (b.className.match(/\bg-(\w+)/) || [])[1] || 'top', sq: 1, th: 0, cb: '', im: '', xb: '', ln: b.matches('.aw') }; };
  const item = li => {
    if (li.matches('.ar-it')) return prenda(li); const b = li.querySelector('button[data-a]'); if (!b) return null; const cv = li.querySelector('.cover'), im = li.querySelector('button>img'), T = b.querySelector(':scope>b'), Y = b.querySelector(':scope>small'), nm = (b.getAttribute('aria-label') || '').trim(), dk = li.querySelector('.oczd');
    const title = (T || (cv && cv.querySelector('b')) || {}).textContent || nm, by = (Y || (cv && cv.querySelector('small')) || {}).textContent || '', at = {}; [...b.attributes].forEach(a => { if (/^data-/.test(a.name) && a.name !== 'data-tip') at[a.name] = a.value; });
    let c = cv ? cv.outerHTML : P.cover({ type: 'music', title, by }); if (!cv && im) c = c.replace(/<\/span>$/, () => im.outerHTML + '</span>'); const cls = (cv && cv.className) || 'music', disc = /\boczD?/.test(at['data-a'] || '') || !!dk;
    return { k: li.dataset.k || title, title, by: by.trim(), nm: nm || title, at, c, disc, im: (li.querySelector('.cover img,button>img') || { getAttribute() {} }).getAttribute('src') || '', dk: dk ? dk.outerHTML : '', sq: disc || /music|podcast/.test(cls), th: +(((b.getAttribute('style') || '').match(/--sw:(\d)/) || [])[1] || 0), cb: ((b.getAttribute('style') || '') + (cv ? cv.getAttribute('style') || '' : '')).replace(/--sw:[^;]*/, ''), ln: li.classList.contains('ln'), book: /\bbook\b/.test(cls), xb: [...li.querySelectorAll('.ocn')].map(x => x.textContent).join(' ') };
  };
  P.estTrans = (v, html) => {
    if (!(v === 'media' ? /oczsh|ocgr|data-k="sh-/ : v === 'wardrobe' ? /ar-gr/ : /^$/).test(html)) return html; const t = document.createElement('template'); t.innerHTML = html; let hit = 0;
    t.content.querySelectorAll(v === 'media' ? 'ul.oczsh:not([aria-hidden]),.oclf~ul.ocgr,ul.ocr[data-k^="sh-"]' : '.ar-v>.ar-gr').forEach(u => {
      const I = [...u.children].map(item).filter(Boolean); if (I.length < 3) return; hit = 1; const k = u.matches('.oczsh') ? 'vin' : u.matches('.ocgr') ? 'lib' : u.matches('.ar-gr') ? 'arm' : 'sh'; if (NM[k] && plano(k)) { const q = document.createElement('div'); q.className = 'etg'; q.innerHTML = `<button type="button" class="chip" data-a="estV" data-v="${k}">${ic('swap')} ${L('Ver en 3D', 'View in 3D')}</button>`; u.before(q); return; } DAT[k] = I;
      const d = document.createElement('div'); d.className = 'est e-' + k; d.dataset.keep = ''; d.dataset.k = 'est-' + k; d.dataset.est = k; d.setAttribute('role', 'group'); d.setAttribute('aria-label', u.getAttribute('aria-label') || L('Estantería', 'Shelf')); const o = u.closest('.ocrow'); if (o) o.classList.add('ecrow'); u.replaceWith(d);
    });
    return hit ? t.innerHTML : html;
  };

  /* ---------- la pieza ---------- */
  const PER = '<svg class="per" viewBox="0 0 100 40" aria-hidden="true"><path d="M50 22v-7c0-3 5-4 5-8a5 5 0 0 0-10 0M50 22L22 38M50 22L78 38" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const face = x => { if (x.gar) return `<button type="button" class="rc sq gar p-${x.gar} ${x.ln ? 'ln' : ''}" ${Object.entries(x.at).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')} aria-label="${esc(x.nm)}"><span class="rf f1">${PER}${x.c}</span><span class="rf f2">${PER}${x.c}</span></button>`; const at = Object.entries(x.at).map(([k, v]) => `${k}="${esc(v)}"`).join(' '); return `<button type="button" class="rc ${x.sq ? 'sq' : ''} ${x.ln ? 'ln' : ''}" ${at} aria-label="${esc(x.nm)}" style="${esc(x.cb)}">${x.disc ? `<span class="rd" aria-hidden="true">${x.dk || '<span class="oczd" data-col="black"><span class="oczr"><i></i></span></span>'}</span>` : ''}<span class="rf f1">${x.c}</span><span class="rf f2">${x.c}</span><span class="rs">${x.im ? `<img src="${esc(x.im)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}<b>${esc(x.title)}</b><small>${esc(x.by)}</small></span><i class="rt"></i></button>`; };
  const make = (el, k) => {
    const Z = { el, k, I: [], R: [], p: 0, to: 0, o: 0, oT: 0, hov: -1, kf: [], w: 0, h: 0, raf: 0, last: 0, drag: null, vel: 0, sig: '' };
    el.innerHTML = `<div class="ew"><div class="eb"></div></div><div class="ep"><div class="et" aria-live="polite"><b></b><small></small></div><div class="ec"><button type="button" class="ibtn" data-n="-1" aria-label="${L('Anterior', 'Previous')}">${ic('chevl')}</button><input type="range" min="0" step="1" aria-label="${L('Moverse por la estantería', 'Move along the shelf')}"><button type="button" class="ibtn" data-n="1" aria-label="${L('Siguiente', 'Next')}">${ic('chevr')}</button><button type="button" class="chip eo"></button>${NM[k] ? `<button type="button" class="ibtn" data-a="estV" data-v="${k}" aria-label="${L('Ver en cuadrícula', 'View as grid')}" data-tip="${L('Ver en cuadrícula', 'View as grid')}">${ic('areas')}</button>` : ''}</div></div>`;
    const W = $('.ew', el), B = $('.eb', el), rg = $('input', el), eo = $('.eo', el), ct = $('.et', el);
    const geo = () => { Z.w = W.clientWidth; Z.h = Math.min(W.clientHeight * .74, Z.w * .62); W.style.setProperty('--eh', Z.h + 'px'); };
    Z.set = () => {
      const I = DAT[k] || [], sig = I.map(x => x.k + x.c.length + x.nm + x.xb).join('|') + P.lang; if (sig !== Z.sig) { const cur = Z.I[Math.round(Z.to)]; Z.sig = sig; Z.I = I; B.innerHTML = I.map(face).join(''); Z.R = [...B.children]; Z.kf = I.map(() => 0); rg.max = I.length - 1; const j = cur ? I.findIndex(x => x.k === cur.k) : -1; if (j >= 0) Z.p = Z.to = j; else { Z.to = Math.floor((I.length - 1) / 2); Z.p = Z.to; } Z.hov = -1; B.querySelectorAll('img').forEach(i => (i.draggable = false)); }
      geo(); btn(); go();
    };
    const btn = () => { eo.innerHTML = `${ic(Z.oT ? 'chevl' : 'chevr')} ${Z.oT ? (k === 'arm' ? L('Juntar', 'Close up') : L('Cerrar estantería', 'Close shelf')) : k === 'arm' ? L('Separar', 'Spread out') : L('Abrir estantería', 'Open shelf')}`; eo.setAttribute('aria-expanded', !!Z.oT); };
    Z.open = (v, i) => { Z.oT = v ? 1 : 0; OPEN[k] = Z.oT; if (i !== undefined) Z.to = i; Z.hov = -1; btn(); go(); };
    /* posición de cada pieza: cerrada, lomos sobre un cilindro; abierta, portadas en abanico */
    const place = () => {
      const o = Z.o, n = Z.I.length, H = Z.h, act = Z.hov >= 0 ? Z.hov : Math.round(Z.p), half = Z.w / 2; let mxz = 0;
      const fat = Math.max(0, Math.min(H * .1, (Z.w * .74) / Math.max(1, n)) - H * .036), thk = i => { const x = Z.I[i]; return Math.max(5, (x.disc ? .036 + x.th * .016 : x.book ? .1 : .06) * H + (1 - o) * fat); }, tc = n ? thk(Math.min(n - 1, Math.max(0, Math.round(Z.p)))) : 10, pc = Z.I[0] && Z.I[0].gar ? Math.min(H * .17, (Z.w * .8) / n) : tc + 2.5, po = Math.min(H * .34, Math.max(H * .2, (Z.w * .8) / Math.max(6, n)));
      Z.X = Z.X || [];
      for (let i = 0; i < n; i++) {
        const d = i - Z.p, s = Math.sign(d), ad = Math.abs(d), x0 = lerp(d * pc, d * po + s * (1 - Math.exp(-ad)) * H * .1, o); Z.X[i] = x0; const e = Z.R[i], k = Z.kf[i], w = Z.I[i].sq ? H : H * .667;
        let push = 0; const da = i - act; if (da) push = Math.sign(da) * Z.ak * lerp(tc * .5, H * .4, o) * Math.exp(-(Math.abs(da) - 1) / 5);
        const x = x0 + push; if (Math.abs(x) > half + H * 1.1) { if (e.style.display !== 'none') e.style.display = 'none'; continue; } if (e.style.display) e.style.display = '';
        const gar = Z.I[i].gar, th = cl(x0 / (half * 1.15), -1, 1), a0 = gar ? 62 + th * 14 : 90 + th * 42, a1 = 90 + s * 60 * (1 - Math.exp(-ad / 1.35)), front = d > .5 && k < 1 ? 172 : 8, ang = lerp(lerp(a0, a1, o), front, k * o), z0 = -(1 - Math.cos(th * .95)) * half * .8, z1 = -ad * H * .012 - (1 - Math.cos(th * .7)) * half * .32, z = lerp(z0, z1, o) + k * lerp(H * .16, H * .34, o) - (1 - k) * w * .5 * Math.sin((ang * Math.PI) / 180), y = gar ? k * H * .06 * o : -k * H * .035;
        if (z > mxz) mxz = z;
        e.style.setProperty('--w', w + 'px'); e.style.setProperty('--t', (gar ? 2 : thk(i)) + 'px'); e.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ang.toFixed(2)}deg)`; e.style.setProperty('--sh', (1 - Math.min(.62, ad * lerp(.012, .03, o)) * (1 - k)).toFixed(3)); e.style.setProperty('--k', (k * o).toFixed(3)); e.classList.toggle('ac', i === act && o > .5); if (e.tabIndex !== (i === Math.round(Z.to) ? 0 : -1)) e.tabIndex = i === Math.round(Z.to) ? 0 : -1;
      }
      const x = Z.I[act]; if (x && Z.cap !== act + Z.sig.length + P.lang) { Z.cap = act + Z.sig.length + P.lang; ct.children[0].textContent = x.title; ct.children[1].textContent = [x.by, /^\d([.,]\d)?$/.test(x.xb.trim()) ? x.xb.trim() + '/5' : x.xb].filter(Boolean).join(', '); } if (document.activeElement !== rg) rg.value = Math.round(Z.to); rg.style.setProperty('--v', (Z.I.length > 1 ? (Z.p / (Z.I.length - 1)) * 100 : 0) + '%');
    };
    const frame = now => {
      Z.raf = 0; if (!el.isConnected) return kill(); const dt = Math.min(48, now - Z.last || 16), c = P.calm(), q = c ? 1 : 1 - Math.exp(-dt / 130), q2 = c ? 1 : 1 - Math.exp(-dt / 190); Z.last = now;
      if (!Z.drag && Math.abs(Z.vel) > .002) { Z.to = cl(Z.to + Z.vel * dt, 0, Z.I.length - 1); Z.vel *= .94; if (Math.abs(Z.vel) <= .002) { Z.vel = 0; Z.to = Math.round(Z.to); } }
      const act = Z.hov >= 0 ? Z.hov : Math.round(Z.p); let mv = Math.abs(Z.to - Z.p) + Math.abs(Z.oT - Z.o); Z.p += (Z.to - Z.p) * q; Z.o += (Z.oT - Z.o) * q2; const at = Z.drag && Z.drag.m ? .25 : 1; Z.ak = (Z.ak || 0) + (at - (Z.ak || 0)) * q; mv += Math.abs(at - Z.ak);
      Z.kf.forEach((v, i) => { const t = i === act ? (Z.oT ? at : Z.hov >= 0 ? .5 : 0) : 0; if (v !== t) { const n = v + (t - v) * q; mv += Math.abs(t - n); Z.kf[i] = Math.abs(t - n) < .002 ? t : n; } });
      if (mv < .003) { Z.p = Z.to; Z.o = Z.oT; } place(); if (mv >= .003 || Z.vel || (Z.drag && Z.drag.m)) go();
    };
    const go = () => { if (!Z.raf) { Z.last = performance.now(); Z.raf = requestAnimationFrame(frame); } };
    const kill = () => { cancelAnimationFrame(Z.raf); ro.disconnect(); LIVE.delete(el); };
    const near = e => { const b = W.getBoundingClientRect(), z = b.width / W.clientWidth || 1, mx = (e.clientX - b.left) / z - Z.w / 2; let bi = -1, bd = 1e9; (Z.X || []).forEach((x, i) => { const act = Z.hov >= 0 ? Z.hov : Math.round(Z.p), da = i - act, xx = x + (da ? Math.sign(da) * Z.ak * lerp(2, Z.h * .4, Z.o) * Math.exp(-(Math.abs(da) - 1) / 5) : 0), d = Math.abs(xx - mx) - (da ? 0 : Z.h * .22 * Z.o); if (d < bd) { bd = d; bi = i; } }); return bi; };
    const hit = i => { const b = Z.R[i], f = b && A[b.dataset.a]; if (!f) return; const r = $('.f1', b).getBoundingClientRect(); P._estDe = { r, x: Z.I[i], t: performance.now() }; f(b, b.dataset); };
    const PT = new Map(); let pin = null;
    W.addEventListener('pointerdown', e => { if (e.button) return; PT.set(e.pointerId, e.clientX); if (PT.size === 2) { const [a, b] = [...PT.values()]; pin = { d: Math.abs(a - b) || 1 }; Z.drag = null; return; } Z.vel = 0; Z.drag = { x: e.clientX, p: Z.to, m: 0, lx: e.clientX, lt: e.timeStamp, i: near(e) }; });
    addEventListener('pointermove', Z.mv = e => {
      if (!el.isConnected) return; if (PT.has(e.pointerId)) PT.set(e.pointerId, e.clientX); if (pin && PT.size === 2) { const [a, b] = [...PT.values()], q = Math.abs(a - b) / pin.d; if (q > 1.18 && !Z.oT) Z.open(1); if (q < .82 && Z.oT) Z.open(0); return; }
      const g = Z.drag; if (g) { const dx = e.clientX - g.x; if (!g.m && Math.abs(dx) > 6) { g.m = 1; Z.hov = -1; if (e.pointerType !== 'touch') try { W.setPointerCapture(e.pointerId); } catch (x) { } W.classList.add('dg'); } if (g.m) { const st = Z.oT ? Z.h * .3 : Z.h * .1; Z.to = cl(g.p - dx / st, 0, Z.I.length - 1); const t = Math.max(1, e.timeStamp - g.lt); Z.vel = lerp(Z.vel, -(e.clientX - g.lx) / st / t, .5); g.lx = e.clientX; g.lt = e.timeStamp; go(); } }
      else if (e.pointerType !== 'touch' && W.contains(e.target)) { const i = near(e); if (i !== Z.hov) { Z.hov = i; go(); } }
    });
    const up = e => { PT.delete(e.pointerId); if (pin) { if (!PT.size) pin = null; Z.drag = null; return; } const g = Z.drag; Z.drag = null; W.classList.remove('dg'); if (!g) return; if (g.m) { if (e.type !== 'pointerup') Z.vel = 0; Z.vel = cl(Z.vel, -.05, .05); if (Math.abs(Z.vel) < .003) { Z.vel = 0; Z.to = Math.round(Z.to); } Z.sup = performance.now(); go(); } };
    addEventListener('pointerup', Z.up = up); addEventListener('pointercancel', up);
    W.addEventListener('pointerleave', () => { if (Z.hov >= 0 && !Z.drag) { Z.hov = -1; go(); } });
    /* el clic va a la pieza que se ve señalada, esté donde esté mientras se mueve */
    W.addEventListener('click', e => { if (!e.detail && e.target.closest('.rc')) { P._estDe = null; return; } e.stopPropagation(); e.preventDefault(); if (Z.sup && performance.now() - Z.sup < 250) return; const i = near(e); if (i < 0) return; if (!Z.oT) return Z.open(1, i); Z.to = i; go(); hit(i); });
    W.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); if (e.deltaY < 0 && !Z.oT) Z.open(1); if (e.deltaY > 0 && Z.oT) Z.open(0); return; } const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0; if (!dx) return; e.preventDefault(); Z.hov = -1; Z.to = cl(Z.to + dx / 90, 0, Z.I.length - 1); clearTimeout(Z.wt); Z.wt = setTimeout(() => { Z.to = Math.round(Z.to); go(); }, 160); go(); }, { passive: false });
    el.addEventListener('click', e => { const b = e.target.closest('.ec button'); if (!b || b.dataset.a) return; if (b === eo) return Z.open(!Z.oT); Z.hov = -1; Z.to = cl(Math.round(Z.to) + +b.dataset.n, 0, Z.I.length - 1); if (!Z.oT) Z.open(1); go(); });
    rg.addEventListener('input', () => { Z.hov = -1; Z.to = +rg.value; go(); });
    B.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1, Home: -1e4, End: 1e4 }[e.key]; if (!s) return; e.preventDefault(); Z.hov = -1; Z.to = cl(Math.round(Z.to) + s, 0, Z.I.length - 1); if (!Z.oT) Z.open(1); const b = Z.R[Z.to]; if (b) { b.style.display = ''; b.tabIndex = 0; b.focus({ preventScroll: true }); } go(); });
    const ro = new ResizeObserver(() => { geo(); go(); }); ro.observe(W);
    Z.ak = 0; const was = OPEN[k]; Z.set(); if (was !== undefined) { Z.o = Z.oT = was; btn(); } else if (P.calm()) { Z.o = Z.oT = 1; btn(); } else { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); setTimeout(() => { if (OPEN[k] === undefined && el.isConnected) Z.open(1); }, 650); } }, { threshold: .35 }); io.observe(el); }
    LIVE.set(el, Z); return Z;
  };
  P.estMount = root => { LIVE.forEach((Z, el) => { if (!el.isConnected) { cancelAnimationFrame(Z.raf); removeEventListener('pointermove', Z.mv); removeEventListener('pointerup', Z.up); removeEventListener('pointercancel', Z.up); LIVE.delete(el); } }); root.querySelectorAll('.est[data-est]').forEach(el => { const Z = LIVE.get(el); if (Z) Z.set(); else make(el, el.dataset.est); }); };
  P._est = LIVE;

  /* ---------- la ficha: funda y disco a la izquierda, lo demás en pestañas ---------- */
  const TB = { alb: () => L('Álbum', 'Album'), ed: () => L('Edición', 'Edition'), nt: () => L('Notas', 'Notes') };
  const vuela = dl => { const de = P._estDe; P._estDe = null; if (!de || performance.now() - de.t > 400 || P.calm()) return; const c = $('.oczk .cover,.ochc .cover', dl) || $('.cover', dl); if (!c) return; const r = c.getBoundingClientRect(); if (!r.width) return; const s = de.r.height / r.height; c.animate([{ transform: `translate(${de.r.left + de.r.width / 2 - r.left - r.width / 2}px,${de.r.top + de.r.height / 2 - r.top - r.height / 2}px) scale(${s}) rotateY(-24deg)`, zIndex: 9 }, { transform: 'none', zIndex: 9 }], { duration: 620, easing: 'cubic-bezier(.22,1,.36,1)' }); };
  const wrap = (n, fn) => { const f = A[n]; if (!f) return; A[n] = (...a) => { const had = new Set(document.querySelectorAll('dialog[open]')), r = f(...a), dl = [...document.querySelectorAll('dialog[open]')].find(d => !had.has(d)); if (dl) fn(dl); return r; }; };
  P.estListo = () => {
    wrap('oczOpen', dl => { dl.classList.add('ecv'); dl.dataset.tab = 'alb'; const b = $('.dbody', dl), n = document.createElement('div'); n.className = 'seg ectb'; n.setAttribute('role', 'group'); n.innerHTML = Object.keys(TB).map(k => `<button type="button" data-tb="${k}" class="${k === 'alb' ? 'on' : ''}" aria-pressed="${k === 'alb'}">${TB[k]()}</button>`).join(''); b.before(n); const d = $('details[data-k=tk]', dl); if (d) d.open = true; n.addEventListener('click', e => { const t = e.target.closest('[data-tb]'); if (!t) return; e.stopPropagation(); dl.dataset.tab = t.dataset.tb; n.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-pressed', x === t); }); b.scrollTop = 0; }); vuela(dl); });
    wrap('ocOpen', vuela);
  };
})();
