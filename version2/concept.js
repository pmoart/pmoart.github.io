// Standalone port of the concept's component logic ("Parrish Redesign", originally a
// DCLogic class that needed the design tool's support.js runtime). Behavior is unchanged.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = $('root'), header = $('header'), spacer = $('spacer');
  const marq = $('marq'), track = $('track'), bar = $('bar'), count = $('count');
  const motion = true; // concept prop "motion" (default true)
  const state = { menuOpen: false, searchOpen: false };
  let mx = 0, lastY = 0, counted = false;

  // <sc-if> blocks driven by component state
  const show = (name, on) => document.querySelectorAll(`[data-state="${name}"]`).forEach(el => { el.hidden = !on; });

  // EN / ES toggle (styles from renderVals)
  const lb = 'border:0;font:inherit;font-size:11px;font-weight:700;letter-spacing:.1em;padding:5px 9px;cursor:pointer;';
  const ON = lb + 'background:#111;color:#fff', OFF = lb + 'background:#fff;color:#111';
  const setLang = lang => root.querySelectorAll('[data-act="setEn"],[data-act="setEs"]').forEach(b => {
    const on = (b.dataset.act === 'setEn') === (lang === 'en');
    b.setAttribute('aria-pressed', String(on)); b.style.cssText = on ? ON : OFF;
  });

  // On View carousel arrows
  const scrollTrack = dir => {
    const card = track.querySelector('a');
    const step = card ? card.getBoundingClientRect().width + 32 : track.clientWidth * 0.8;
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const acts = {
    toggleMenu: () => { state.menuOpen = !state.menuOpen; show('menuOpen', state.menuOpen); },
    toggleSearch: () => { state.searchOpen = !state.searchOpen; show('searchOpen', state.searchOpen); },
    setEn: () => setLang('en'), setEs: () => setLang('es'),
    prev: () => scrollTrack(-1), next: () => scrollTrack(1),
    join: () => { show('joined', true); show('notJoined', false); },        // preview only — nothing is sent
    footJoin: () => { show('footJoined', true); show('footNotJoined', false); }
  };
  root.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (el && acts[el.dataset.act]) acts[el.dataset.act]();
  });

  // Count-up
  function countUp() {
    if (counted) return; counted = true;
    const t0 = performance.now(), end = 3600;
    const step = t => {
      const p = Math.max(0, Math.min(1, (t - t0) / 1800)), e = 1 - Math.pow(1 - p, 3);
      count.textContent = Math.round(end * e).toLocaleString() + (p === 1 ? '+' : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    if (el === count) { countUp(); } else { el.style.opacity = 1; el.style.transform = 'none'; }
    io.unobserve(el);
  }), { threshold: 0.12 });
  root.querySelectorAll('[data-reveal]').forEach(el => {
    const d = el.dataset.delay || 0;
    el.style.opacity = 0; el.style.transform = 'translateY(40px)';
    el.style.transition = `opacity 1s cubic-bezier(.2,.7,.2,1) ${d}ms, transform 1s cubic-bezier(.2,.7,.2,1) ${d}ms, background .3s, color .3s`;
    io.observe(el);
  });
  if (count) io.observe(count);

  // Frame loop: hide header on scroll-down, size the header spacer, carousel progress, ticker
  const tick = () => {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header && !state.menuOpen && !state.searchOpen) {
      header.style.transform = (y > lastY + 2 && y > 300) ? 'translateY(-100%)' : (y < lastY - 2 || y < 300 ? 'none' : header.style.transform);
    }
    lastY = y;
    if (header && spacer) { const hh = header.offsetHeight + 'px'; if (spacer.style.height !== hh) spacer.style.height = hh; }
    if (track && bar) {
      const max = Math.max(1, track.scrollWidth - track.clientWidth);
      const vis = Math.min(1, track.clientWidth / track.scrollWidth);
      bar.style.transform = `scaleX(${Math.max(vis, Math.min(1, vis + (1 - vis) * (track.scrollLeft / max)))})`;
    }
    if (marq && motion) { mx -= 0.6; const w = marq.scrollWidth / 2; if (w && -mx > w) mx += w; marq.style.transform = `translate3d(${mx}px,0,0)`; }
    requestAnimationFrame(tick);
  };
  tick();
})();
