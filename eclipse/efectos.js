/* Luz y profundidad: el borde de los recuadros se enciende cerca del cursor y lo que está más abajo entra al llegar a él */
(function () {
  const P = window.P; let x = -999, y = -999, q = 0;
  const lit = () => { q = 0; document.querySelectorAll('#view .panel,.pn').forEach(e => { const r = e.getBoundingClientRect(); if (r.bottom < -60 || r.top > innerHeight + 60) return; const near = x > r.left - 170 && x < r.right + 170 && y > r.top - 170 && y < r.bottom + 170; if (near) { e.style.setProperty('--mx', Math.round(x - r.left) + 'px'); e.style.setProperty('--my', Math.round(y - r.top) + 'px'); e.style.setProperty('--lu', 1); } else if (e.style.getPropertyValue('--lu') === '1') e.style.setProperty('--lu', 0); }); };
  addEventListener('pointermove', e => { if (e.pointerType === 'touch' || P.calm()) return; x = e.clientX; y = e.clientY; if (!q) q = requestAnimationFrame(lit); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { x = y = -999; if (!q) q = requestAnimationFrame(lit); });
  /* entrada al desplazarse: no deja nada escondido si no llega a ejecutarse */
  let io = null; const SEEN = new WeakSet();
  P.asoma = root => { if (io) io.disconnect(); if (P.calm() || !('IntersectionObserver' in window)) return; io = new IntersectionObserver(E => { let n = 0; E.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); SEEN.add(e.target); e.target.animate([{ opacity: 0, transform: 'perspective(1100px) translateY(54px) rotateX(-16deg) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 720, delay: n++ * 60, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); }); }, { rootMargin: '0px 0px -40px 0px' }); root.querySelectorAll('.panel.wd').forEach(e => { if (!SEEN.has(e) && e.getBoundingClientRect().top > innerHeight - 40) io.observe(e); else SEEN.add(e); }); };
})();
