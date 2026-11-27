// Standalone port of the concept's component logic ("Parrish Option 1 - Masthead", originally a
// DCLogic class that needed the design tool's support.js runtime). Behavior is unchanged.
(() => {
  'use strict';
  const root = document.getElementById('top');
  const track = document.getElementById('track'), bar = document.getElementById('bar');
  const state = { menuOpen: false, searchOpen: false };

  // <sc-if> blocks driven by component state
  const show = (name, on) => document.querySelectorAll(`[data-state="${name}"]`).forEach(el => { el.hidden = !on; });
  const setMenu = on => {
    state.menuOpen = on; show('menuOpen', on);
    root.querySelectorAll('[data-act="toggleMenu"][aria-expanded]').forEach(b => b.setAttribute('aria-expanded', String(on)));
  };
  const setSearch = on => {
    state.searchOpen = on; show('searchOpen', on);
    root.querySelectorAll('[data-act="toggleSearch"][aria-expanded]').forEach(b => b.setAttribute('aria-expanded', String(on)));
  };
  // EN / ES (the pressed style comes from .p-lang button[aria-pressed="true"])
  const setLang = lang => root.querySelectorAll('[data-act="setEn"],[data-act="setEs"]').forEach(b => {
    b.setAttribute('aria-pressed', String((b.dataset.act === 'setEn') === (lang === 'en')));
  });
  // On View carousel arrows
  const scrollTrack = dir => {
    if (!track) return;
    const c = track.querySelector('[data-card]');
    track.scrollBy({ left: dir * (c ? c.getBoundingClientRect().width + 20 : track.clientWidth * 0.6), behavior: 'smooth' });
  };

  const acts = {
    toggleMenu: () => setMenu(!state.menuOpen),
    closeMenu: () => setMenu(false),
    toggleSearch: () => setSearch(!state.searchOpen),
    setEn: () => setLang('en'), setEs: () => setLang('es'),
    prev: () => scrollTrack(-1), next: () => scrollTrack(1),
    join: () => { show('joined', true); show('notJoined', false); },        // preview only — nothing is sent
    footJoin: () => { show('footJoined', true); show('footNotJoined', false); }
  };
  root.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (el && acts[el.dataset.act]) acts[el.dataset.act]();
  });

  const motion = true; // concept prop "motion" (default true)
  if (!motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Staggered reveal on scroll
  const ease = 'cubic-bezier(.2,.7,.2,1)';
  const rv = [...root.querySelectorAll('[data-reveal]')];
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target; io.unobserve(el);
    el.style.opacity = '1'; el.style.transform = 'none';
    setTimeout(() => { el.style.transition = el.dataset.ot || ''; }, 1400 + (+el.dataset.d || 0));
  }), { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  rv.forEach(el => {
    const s = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
    const d = Math.min(s.indexOf(el), 5) * 110; el.dataset.d = d; el.dataset.ot = el.style.transition;
    el.style.opacity = '0'; el.style.transform = 'translateY(48px)';
    el.style.transition = `opacity 900ms ${ease} ${d}ms, transform 1200ms ${ease} ${d}ms`;
    io.observe(el);
  });

  // Parallax images, scroll-velocity marquee, carousel progress bar
  const par = [...root.querySelectorAll('[data-parallax]')];
  const mqEl = root.querySelector('[data-marquee]');
  const mq = mqEl ? mqEl.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration: 40000, iterations: Infinity }) : null;
  let ly = scrollY, v = 0;
  const tick = () => {
    const vh = innerHeight;
    par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      el.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * -el.dataset.parallax).toFixed(1)}px,0) scale(1.22)`;
    });
    if (mq) { v = v * 0.9 + Math.abs(scrollY - ly) * 0.1; ly = scrollY; mq.playbackRate = 1 + Math.min(v / 4, 6); }
    if (track && bar) {
      const vis = Math.min(1, track.clientWidth / track.scrollWidth), max = Math.max(1, track.scrollWidth - track.clientWidth);
      bar.style.transform = `scaleX(${vis + (1 - vis) * (track.scrollLeft / max)})`;
    }
    requestAnimationFrame(tick);
  };
  tick();
})();
