/* Buscar carátulas mientras escribes. Solo sale de aquí el título que buscas. */
(function () {
  const P = window.P, t = P.t, esc = P.esc, ic = P.icon, A = P.actions, L = (es, en) => (P.lang === 'es' ? es : en), E = encodeURIComponent;
  Object.assign(P.T, {
    cv_wait: ['Buscando…', 'Searching…'], cv_none: ['No sale nada con ese título. Puedes guardarlo igual o subir una foto.', 'Nothing found with that title. You can still save it or upload a photo.'], cv_err: ['No se ha podido buscar. Mira tu conexión.', 'Couldn’t search. Check your connection.'], cv_btn: ['Buscar carátula', 'Find cover'], cv_rm: ['Quitar carátula', 'Remove cover'],
    cv_all: ['Poner carátulas', 'Add covers'], cv_all_s: ['Buscaremos {n} títulos sin imagen. Solo se envía el título, nunca tus notas. Si alguna no es la tuya, ábrela y cámbiala.', 'We’ll look up {n} titles without a picture. Only the title is sent, never your notes. If one is wrong, open it and change it.'], cv_go: ['Buscar', 'Search'], cv_done: ['{n} carátulas añadidas', '{n} covers added'], cv_src: ['Se busca al escribir y solo se envía el título.', 'It searches as you type and only the title is sent.']
  });
  const HOST = /^https:\/\/(covers\.openlibrary\.org|[\w-]+\.mzstatic\.com|images\.metahub\.space|static\.tvmaze\.com|i\.scdn\.co|[\w-]+\.spotifycdn\.com|image\.tmdb\.org)\//;
  P.okCover = u => typeof u === 'string' && !/["'<>\s]/.test(u) && HOST.test(u);
  const SRC = { film: ['Cinemeta (IMDb)', 'https://www.imdb.com'], series: ['Cinemeta (IMDb)', 'https://www.imdb.com'], book: ['Open Library', 'https://openlibrary.org'], music: ['Apple Music', 'https://music.apple.com'], song: ['Apple Music', 'https://music.apple.com'], podcast: ['Apple Podcasts', 'https://podcasts.apple.com'] };
  const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); P.plain = plain;
  const get = async (u, signal) => { const go = () => fetch(u, { signal, credentials: 'omit', referrerPolicy: 'no-referrer' }); let r = await go(); if (r.status === 429) { await new Promise(f => setTimeout(f, P.clamp(+r.headers.get('retry-after') || 1.5, 1, 6) * 1000)); if (signal && signal.aborted) throw new DOMException('', 'AbortError'); r = await go(); } if (!r.ok) throw new Error(r.status); return r.json(); }; P.getJson = get;
  const clean = u => (u ? u.replace(/^http:/, 'https:').split('?')[0] : ''), yr = s => +((/\b(1[89]\d\d|20\d\d)\b/.exec(s || '') || [])[1] || 0);

  /* cine y series: catálogo abierto con las fichas de IMDb; entiende títulos en español */
  const imdb = (k, q, sg) => get(`https://v3-cinemeta.strem.io/catalog/${k}/top/search=${E(q)}.json`, sg).then(j => (j.metas || []).filter(m => yr(m.releaseInfo)).map(m => ({ title: m.name, year: yr(m.releaseInfo), by: '', img: clean(m.poster), id: /^tt\d+$/.test(m.id || m.imdb_id) ? m.id || m.imdb_id : '', k }))); P.yearOf = yr;
  /* al elegir una: quién la dirige y su título en tu idioma. Si algo falla, se queda como estaba */
  P.coverMore = async x => {
    if (!x.id) return x; const o = Object.assign({}, x), sg = AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined;
    await Promise.all([get(`https://v3-cinemeta.strem.io/meta/${x.k}/${x.id}.json`, sg).then(j => { const m = j.meta || {}, p = [].concat((m.director && m.director.length ? m.director : m.writer) || []).filter(Boolean); if (p.length) o.by = p.slice(0, 2).join(', ').slice(0, 80); }).catch(() => {}),
      P.lang === 'es' ? get(`https://www.wikidata.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=haswbstatement:P345=${x.id}&gsrlimit=1&prop=entityterms&wbetterms=label&wbetlanguage=es`, sg).then(j => { const p = Object.values((j.query && j.query.pages) || {})[0], l = p && p.entityterms && p.entityterms.label && p.entityterms.label[0]; if (l) o.title = l; }).catch(() => {}) : 0]); return o;
  };
  const FIND = {
    film: (q, sg) => imdb('movie', q, sg), series: (q, sg) => imdb('series', q, sg),
    book: (q, sg) => get(`https://openlibrary.org/search.json?q=${E(q)}&limit=14&fields=key,title,author_name,first_publish_year,cover_i,number_of_pages_median,subject`, sg).then(j => j.docs.map(b => ({ title: b.title, year: b.first_publish_year || 0, by: (b.author_name || [])[0] || '', img: b.cover_i ? `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg` : '', ol: b.key || '', pages: b.number_of_pages_median || 0, raw: (b.subject || []).slice(0, 40) }))),
    music: (q, sg) => get(`https://itunes.apple.com/search?term=${E(q)}&media=music&entity=album&limit=14&lang=en_us&country=${P.lang === 'es' ? 'ES' : 'US'}`, sg).then(j => j.results.map(a => ({ title: a.collectionName, year: yr(a.releaseDate), by: a.artistName || '', img: clean(a.artworkUrl100).replace('100x100bb', '300x300bb'), ap: a.collectionViewUrl || '', raw: [a.primaryGenreName || ''], n: a.trackCount || 0 })))
  };
  FIND.song = (q, sg) => get(`https://itunes.apple.com/search?term=${E(q)}&media=music&entity=song&limit=14&lang=en_us&country=${P.lang === 'es' ? 'ES' : 'US'}`, sg).then(j => j.results.map(a => ({ title: a.trackName, year: yr(a.releaseDate), by: a.artistName || '', img: clean(a.artworkUrl100).replace('100x100bb', '300x300bb'), ap: a.trackViewUrl || '', raw: [a.primaryGenreName || ''] })));
  FIND.podcast = (q, sg) => get(`https://itunes.apple.com/search?term=${E(q)}&media=podcast&limit=12&lang=en_us&country=${P.lang === 'es' ? 'ES' : 'US'}`, sg).then(j => j.results.map(a => ({ title: a.collectionName, year: 0, by: a.artistName || '', img: clean(a.artworkUrl100).replace('100x100bb', '300x300bb'), ap: a.collectionViewUrl || '', raw: a.genres || [], n: a.trackCount || 0 })));
  /* primero lo que coincide con lo escrito y lo que tiene imagen */
  const memo = new Map();
  P.findCovers = async (type, q, signal) => {
    const id0 = type + P.lang + plain(q); if (memo.has(id0)) return memo.get(id0); const R = await FIND[type](q, signal), k = plain(q), seen = new Set(), sc = x => { const a = plain(x.title); return (a === k ? 6 : a.startsWith(k) ? 4 : a.includes(k) ? 2 : 0) + (x.img ? 3 : 0); };
    const out = R.filter(x => { const id = plain(x.title) + x.year + plain(x.by); if (!x.title || seen.has(id)) return false; seen.add(id); if (x.img && !P.okCover(x.img)) x.img = ''; return true; }).map((x, i) => [x, sc(x) - i * .05]).sort((a, b) => b[1] - a[1]).map(x => x[0]), ws = k.split(' ').filter(w => w.length > 2 && !/^(los|las|del|the|and|una|uno|por|con)$/.test(w)), hit = x => { const a = plain(x.title); return ws.some(w => a.includes(w)); };
    const res = type === 'film' || type === 'series' ? R.filter(x => x.img).slice(0, 10) : (out.some(x => plain(x.title).includes(k)) && ws.length ? out.filter(hit) : out).slice(0, 8); if (memo.size > 80) memo.clear(); memo.set(id0, res); return res;
  };

  /* ---------- dentro de la ficha de Ocio ---------- */
  P.coverBox = () => `<div class="cvb"><div class="cvp" data-cvp hidden></div><div class="cvr" data-cvr aria-live="polite"></div></div>`;
  P.wireCovers = (d, m, set) => {
    const box = P.$('[data-cvr]', d), pv = P.$('[data-cvp]', d), ti = d.querySelector('[name=title]'), by = d.querySelector('[name=by]'), ty = () => d.dataset.ty || (d.querySelector('[name=type]:checked') || {}).value || 'film', cl = () => (ty() === 'song' ? 'music' : ty()); let tm, ac, R = [], cur = m.img;
    const src = () => { const [n, u] = SRC[ty()]; return `<p class="fine muted">${t('cv_src')} ${L('Carátulas de', 'Covers from')} <a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>.</p>`; };
    const show = () => { pv.hidden = !cur; pv.innerHTML = cur ? `<span class="cover ${cl()}"><img src="${esc(cur)}" alt="" referrerpolicy="no-referrer"></span><button type="button" class="btn ghost" data-cvx>${t('cv_rm')}</button>` : ''; };
    const idle = () => { box.innerHTML = ti.value.trim().length > 1 && !cur ? `<button type="button" class="btn ghost" data-cvs>${ic('search')} ${t('cv_btn')}</button>` : ''; };
    const run = async () => {
      const q = ti.value.trim(); if (ac) ac.abort(); if (q.length < 2) { box.innerHTML = ''; return; } const c = (ac = new AbortController()); if (!box.querySelector('ul')) box.innerHTML = `<p class="fine muted">${t('cv_wait')}</p>`; const to = setTimeout(() => c.abort(), 12000);
      try { R = await P.findCovers(ty(), q, c.signal); if (c !== ac || !d.isConnected) return; box.innerHTML = R.length ? `<ul class="cvl">${R.map((x, i) => `<li><button type="button" data-cv="${i}" aria-label="${esc(x.title)}${x.year ? ', ' + x.year : ''}">${P.cover(Object.assign({ type: cl() }, x))}<b>${esc(x.title)}</b><small>${esc([x.year || '', x.by].filter(Boolean).join(' · '))}</small></button></li>`).join('')}</ul>${src()}` : `<p class="fine muted">${t('cv_none')}</p>`; } catch (e) { if (c === ac && d.isConnected) box.innerHTML = `<p class="fine muted">${t('cv_err')}</p>`; } finally { clearTimeout(to); }
    };
    ti.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(run, 300); });
    d.addEventListener('change', e => { if (e.target.name === 'type') { show(); if (ti.value.trim() && !cur) { clearTimeout(tm); run(); } } });
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-cv]'); if (b) { const x = R[+b.dataset.cv]; clearTimeout(tm); if (ac) ac.abort(); ac = null; ti.value = x.title; if (x.by) by.value = x.by; cur = x.img; set(x.img, x.year, x); show(); box.innerHTML = ''; ti.focus(); if (x.id) P.coverMore(x).then(y => { if (!d.isConnected || cur !== x.img) return; if (ti.value === x.title) ti.value = y.title; if (!by.value) by.value = y.by; }); }
      if (e.target.closest('[data-cvx]')) { cur = ''; set('', 0); show(); idle(); } if (e.target.closest('[data-cvs]')) run();
    });
    d.addEventListener('close', () => { clearTimeout(tm); if (ac) ac.abort(); }); show(); idle(); return u => { cur = u; show(); box.innerHTML = ''; };
  };

  /* ---------- la canción del día, junto al ánimo ---------- */
  Object.assign(P.T, { so_t: ['Tu canción del día', 'Your song of the day'], so_q: ['¿Cuál es tu canción de hoy?', 'What is your song today?'], so_qp: ['¿Cuál fue tu canción ese día?', 'What was your song that day?'], so_add: ['Añadir canción', 'Add song'], so_n: ['Canción', 'Song'], so_by: ['Artista', 'Artist'], so_ph: ['Título o artista', 'Title or artist'], so_ok: ['Canción guardada', 'Song saved'], so_rm: ['Quitar canción', 'Remove song'], so_l: ['La banda sonora de tus días', 'The soundtrack of your days'] });
  P.songRow = d => { const S = P.S, x = S.songs[d]; if (x) return `<button type="button" class="songr" data-a="song" data-d="${d}" data-k="song${d}">${P.cover({ type: 'music', title: x.title, by: x.by, img: x.img })}<span><small>${t('so_t')}</small><b>${esc(x.title)}</b>${x.by ? `<small>${esc(x.by)}</small>` : ''}</span>${ic('edit')}</button>`; return S.mood[d] ? `<button type="button" class="songr ask" data-a="song" data-d="${d}" data-k="song${d}">${ic('music')}<span><b>${t(d === P.today() ? 'so_q' : 'so_qp')}</b></span>${ic('plus')}</button>` : ''; };
  P.songAsk = d => { if (d === P.today() && P.S.mood[d] && !P.S.songs[d]) P.toast(t('so_q'), { label: t('so_add'), fn: () => A.song(null, { d }) }); };
  P.songList = () => { const S = P.S, K = Object.keys(S.songs).sort().reverse().slice(0, 14); return K.length ? `<section class="panel songs" data-k="songs"><h2>${t('so_l')}</h2><ul class="cvl">${K.map(d => { const x = S.songs[d]; return `<li data-k="so-${d}"><button type="button" data-a="song" data-d="${d}">${P.cover({ type: 'music', title: x.title, by: x.by, img: x.img })}<b>${esc(x.title)}</b><small>${S.mood[d] ? P.face(S.mood[d], 'mini') + ' ' : ''}${esc(P.fmt(d, { day: 'numeric', month: 'short' }))}</small></button></li>`; }).join('')}</ul></section>` : ''; };
  A.song = (e, q) => {
    const day = q.d || P.today(), was = P.S.songs[day], x = was || { title: '', by: '', img: '' }, F = P.F, o = e && e.closest('dialog'); if (o && o.close2) o.close2(); let img = x.img;
    const d = P.dialog({ title: t('so_t'), sub: P.long(day), ok: t('save'), wide: 1, extra: was ? `<button type="button" class="btn ghost" data-sorm>${ic('trash')} ${t('so_rm')}</button>` : '', body: F.row(F.text('title', t('so_n'), x.title, { req: 1, ph: t('so_ph') }), F.text('by', t('so_by'), x.by)) + P.coverBox(),
      onMount: d => { d.dataset.ty = 'song'; P.wireCovers(d, x, u => (img = u)); d.addEventListener('click', ev => { if (ev.target.closest('[data-sorm]')) { d.close2(); P.change(s => { delete s.songs[day]; }, t('so_rm')); } }); },
      onOk: v => { P.change(s => { s.songs[day] = { title: v.title.slice(0, 160), by: v.by.slice(0, 120), img: P.okCover(img) ? img : '' }; }); P.toast(t('so_ok')); } });
  };

  /* ---------- para lo que ya estaba apuntado ---------- */
  P.noCover = () => P.S.media.filter(m => !m.img);
  A.covAll = () => { const M = P.noCover(); P.dialog({ title: t('cv_all'), ok: t('cv_go'), body: `<p>${t('cv_all_s', { n: M.length })}</p><p class="fine muted">Cinemeta (IMDb), Open Library, Apple Music</p>`, onOk: () => { (async () => {
    P.toast(t('cv_wait')); const Q = [...M]; let n = 0;
    const work = async () => { while (Q.length) { const m = Q.shift(); try { const R = await P.findCovers(m.type, m.title), k = plain(m.title), same = y => y.img && plain(y.title) === k, x = R.find(y => same(y) && m.by && y.by && plain(y.by).split(' ').some(w => w.length > 2 && plain(m.by).includes(w))) || R.find(same) || (m.type === 'film' || m.type === 'series' ? R[0] : null); if (x && x.img) P.change(s => { const o = s.media.find(y => y.id === m.id); if (o && !o.img) { o.img = x.img; if (x.year && !o.year) o.year = x.year; n++; } }); } catch (e) { } } };
    await Promise.all([work(), work(), work(), work()]); P.toast(n === 1 ? L('1 carátula añadida', '1 cover added') : t('cv_done', { n }));
  })(); } }); };
  /* si una imagen falla, queda la portada dibujada que hay debajo */
  addEventListener('error', e => { const x = e.target; if (x && x.tagName === 'IMG' && x.closest('.cover')) x.remove(); }, true);
})();
