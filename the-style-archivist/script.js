document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const root = document.documentElement;
  const items = Array.from(document.querySelectorAll('.item'));
  const navLinks = Array.from(document.querySelectorAll('.formats-nav a'));
  const counter = document.querySelector('.counter-current');
  const total = document.querySelector('.counter-total');
  const videoOf = (item) => item && item.querySelector('video');
  const soundBtn = document.querySelector('.ctrl.sound');
  const label = document.querySelector('.cursor-label');
  const loader = document.querySelector('.loader');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let current = -1;
  let soundOn = false;

  const endLoader = () => root.classList.add('loaded');
  loader.addEventListener('animationend', (e) => { if (e.animationName === 'loader-out') endLoader(); });
  setTimeout(endLoader, 3200);

  const pad = (n) => String(n).padStart(2, '0');

  const show = (i, { updateHash = true } = {}) => {
    i = (i + items.length) % items.length;
    if (i === current) return;

    const prev = items[current];
    if (prev) {
      prev.classList.remove('is-active');
      const pv = videoOf(prev);
      if (pv) pv.pause();
    }

    current = i;
    const item = items[i];
    const video = videoOf(item);
    item.classList.add('is-active');
    if (video) {
      video.muted = !soundOn;
      if (video.preload === 'none') video.preload = 'auto';
      const p = video.play();
      if (p && p.catch) p.catch(() => {});
    }

    const next = videoOf(items[(i + 1) % items.length]);
    if (next && next.preload === 'none') next.preload = 'metadata';

    counter.textContent = pad(i + 1);
    navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.format === item.dataset.format));
    const active = navLinks.find((a) => a.classList.contains('is-active'));
    if (active && active.scrollIntoView && window.innerWidth <= 860) {
      active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }

    if (updateHash) history.replaceState(null, '', '#' + item.id);
    const t = item.querySelector('.item-title');
    const sub = item.querySelector('.item-sub').firstChild.textContent.trim();
    document.title = (t ? t.textContent + ' — ' : '') + sub + ' | The Style Archivist';
  };

  const go = (d) => show(current + d);

  const infoLink = document.querySelector('.info-link');
  const setInfo = (open) => {
    root.classList.toggle('info-open', open);
    infoLink.textContent = open ? 'Close' : 'Info & Contact';
    infoLink.setAttribute('aria-expanded', String(open));
    const v = videoOf(items[current]);
    if (v) open ? v.pause() : v.play().catch(() => {});
    history.replaceState(null, '', open ? '#info' : '#' + items[current].id);
  };
  infoLink.addEventListener('click', (e) => {
    e.preventDefault();
    setInfo(!root.classList.contains('info-open'));
  });

  const fromHash = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id === 'info') { if (current < 0) show(0, { updateHash: false }); setInfo(true); return; }
    const idx = items.findIndex((it) => it.id === id);
    root.classList.remove('info-open');
    show(idx >= 0 ? idx : 0, { updateHash: idx >= 0 });
  };

  navLinks.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    if (root.classList.contains('info-open')) setInfo(false);
    const idx = items.findIndex((it) => it.dataset.format === a.dataset.format);
    show(idx);
  }));
  document.querySelector('.logo a').addEventListener('click', (e) => {
    e.preventDefault();
    if (root.classList.contains('info-open')) setInfo(false);
    show(0);
  });

  const viewerEl = document.querySelector('.viewer');
  const side = (e) => {
    const zone = finePointer ? 0.5 : 0.33;
    return e.clientX < window.innerWidth * zone ? -1 : 1;
  };

  viewerEl.addEventListener('click', (e) => {
    if (e.target.closest('a, button')) return;
    go(side(e));
  });
  if (finePointer) {
    viewerEl.addEventListener('mousemove', (e) => {
      label.textContent = side(e) < 0 ? '←' : '→';
      label.style.left = e.clientX + 'px';
      label.style.top = e.clientY + 'px';
      label.classList.add('is-on');
    });
    viewerEl.addEventListener('mouseleave', () => label.classList.remove('is-on'));
  }

  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    const v = videoOf(items[current]);
    if (!v) return;
    v.muted = !soundOn;
    v.play().catch(() => {});
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'Escape' && root.classList.contains('info-open')) { setInfo(false); return; }
    if (root.classList.contains('info-open')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
    else if (e.key === 'm' || e.key === 'M') soundBtn.click();
  });

  let sx = null, sy = null;
  const viewer = viewerEl;
  viewer.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  viewer.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    sx = sy = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 50) return;
    e.preventDefault();
    go((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1);
  });

  let lock = 0;
  viewer.addEventListener('wheel', (e) => {
    const now = Date.now();
    if (now - lock < 900 || Math.abs(e.deltaY) < 10) return;
    lock = now;
    go(e.deltaY > 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    const v = videoOf(items[current]);
    if (!v) return;
    if (document.hidden) v.pause(); else if (!root.classList.contains('info-open')) v.play().catch(() => {});
  });

  if (total) total.textContent = pad(items.length);
  document.querySelector('.year').textContent = new Date().getFullYear();

  /* ---------- Mentions légales : au clic (utile sur mobile, sans survol) ---------- */
  const legal = document.querySelector('.legal');
  const legalBtn = document.querySelector('.legal-toggle');
  if (legal && legalBtn) {
    legalBtn.addEventListener('click', () => {
      const open = legal.classList.toggle('is-open');
      legalBtn.setAttribute('aria-expanded', String(open));
    });
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
});
