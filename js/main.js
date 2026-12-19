/* Leslie Plasseraud — Portfolio V3 */
function scrollSections(root, reduced) {
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const vh = Math.min(window.innerHeight, 900);
  const prog = (sec) => { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh)); };
  const show = (el, t, dx, dy, blur) => {
    const e = ease(clamp(t));
    el.style.opacity = e.toFixed(3);
    el.style.filter = e >= 1 ? 'none' : 'blur(' + ((1 - e) * blur).toFixed(2) + 'px)';
    el.style.transform = 'translate3d(' + ((1 - e) * dx).toFixed(1) + 'px,' + ((1 - e) * dy).toFixed(1) + 'px,0)';
  };
  const par = root.querySelector('#parcours');
  if (par) {
    const p = reduced ? 1 : prog(par);
    const rows = par.querySelectorAll('.pr');
    rows.forEach((row, k) => {
      const t = (p - k * 0.27) / 0.2;
      show(row, t, 0, 70, 16);
      const nextT = k < rows.length - 1 ? clamp((p - (k + 1) * 0.27) / 0.2) : 0;
      if (clamp(t) >= 1) row.style.opacity = (1 - nextT * 0.55).toFixed(3);
    });
    par.querySelector('.pfill').style.transform = 'scaleY(' + clamp(p / 0.74).toFixed(4) + ')';
  }
  root.querySelectorAll('.veille').forEach((vei) => {
    const p = reduced ? 1 : prog(vei);
    vei.querySelectorAll('.vw').forEach((w, k) => show(w, (p - k * 0.035) / 0.12, 0, 30, 18));
    vei.querySelector('.vwhy').classList.toggle('on', p > 0.3 || reduced);
    vei.querySelectorAll('.vr').forEach((r, k) => show(r, (p - 0.38 - k * 0.12) / 0.14, 80, 0, 12));
    vei.querySelector('.vghost').style.transform = 'translate3d(' + (10 - p * 45).toFixed(2) + '%,-50%,0)';
  });
}

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const vhCap = () => Math.min(window.innerHeight, 900);
  const $ = (s) => document.querySelector(s);

  /* ---------- Écran de chargement : le mot change de police ---------- */
  const cyc = $('#cyc');
  const fonts = [
    ['Anton, sans-serif', 'normal'],
    ["'Instrument Serif', serif", 'italic'],
    ["'Archivo Black', sans-serif", 'normal'],
    ["'Space Mono', monospace", 'normal'],
    ["'DM Serif Display', serif", 'normal'],
    ["'Instrument Serif', serif", 'normal'],
  ];
  if (cyc && !reduced) {
    let i = 0;
    const id = setInterval(() => {
      i++;
      const [family, style] = fonts[i % fonts.length];
      cyc.style.fontFamily = family;
      cyc.style.fontStyle = style;
      if (i >= 13) clearInterval(id);
    }, 115);
  }

  /* ---------- Compétences : les mots apparaissent à l'arrivée ---------- */
  const skills = $('#competences');
  new IntersectionObserver((entries, obs) => {
    entries.forEach((en) => { if (en.isIntersecting) { skills.classList.add('on'); obs.disconnect(); } });
  }, { threshold: 0.3 }).observe(skills);

  /* ---------- Parcours, Veille, Contact : apparition ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('on'); revealObs.unobserve(en.target); } });
  }, { threshold: 0.25 });
  document.querySelectorAll('.rv').forEach((el) => revealObs.observe(el));

  /* ---------- Menu ---------- */
  const btn = $('#menuBtn');
  const menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    btn.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', () => setMenu(false)); // clic sur le fond ou sur un onglet
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Accueil : le nom occupe toute la largeur, posé en bas ---------- */
  const hero = $('#accueil');
  const name = $('#name');
  const lines = [$('#l1'), $('#l2')];
  const marker = $('#bl');
  const fit = () => {
    const W = hero.clientWidth;
    lines.forEach((el) => {
      const fs = parseFloat(getComputedStyle(el).fontSize) || 100;
      const nat = el.scrollWidth;
      if (nat > 0) el.style.fontSize = (fs * W / nat).toFixed(2) + 'px';
    });
    const gap = lines[1].getBoundingClientRect().bottom - marker.getBoundingClientRect().top;
    name.style.marginBottom = (-gap).toFixed(1) + 'px';
  };
  const contactSec = $('#contact');
  const cfit = $('.cfit');
  const cbig = $('.cbig');
  const fitContact = () => {
    const fs = parseFloat(getComputedStyle(cfit).fontSize) || 100;
    const nat = cfit.scrollWidth;
    if (nat > 0) cfit.style.fontSize = (fs * contactSec.clientWidth / nat).toFixed(2) + 'px';
    const gap = cfit.getBoundingClientRect().bottom - $('.cbl').getBoundingClientRect().top;
    cbig.style.marginBottom = (-gap).toFixed(1) + 'px';
  };
  const fitAll = () => { fit(); fitContact(); };
  fitAll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitAll(); setTimeout(fitAll, 60); });
  new ResizeObserver(fitAll).observe(hero);

  /* ---------- Références ---------- */
  const about = $('#apropos');
  const stack = $('#stack');
  const projects = $('#projets');
  const wraps = [...document.querySelectorAll('.wrap')];
  const cards = wraps.map((w) => w.querySelector('.card'));
  const transitions = [...document.querySelectorAll('.tr-in')];
  const pills = [btn, $('#logo')];

  /* ---------- Cartes : inclinaison vers la souris ---------- */
  if (fine && !reduced) {
    cards.forEach((card) => {
      const shine = card.querySelector('.shine');
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.transition = 'transform 120ms ease-out';
        card.style.transform = `rotateX(${((0.5 - y) * 16).toFixed(2)}deg) rotateY(${((x - 0.5) * 18).toFixed(2)}deg)`;
        shine.style.setProperty('--x', (x * 100).toFixed(1) + '%');
        shine.style.setProperty('--y', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', () => {
        card.style.transition = 'transform 600ms cubic-bezier(0.23,1,0.32,1)';
        card.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    });
  }

  /* ---------- LP et menu : flous seulement au-dessus du contenu ---------- */
  const overContent = (x, y) => {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el.closest('.pill')) continue;
      if (el.closest('.card, .glow, .ln')) return true;
    }
    return false;
  };

  /* ---------- Indicateur de défilement : création des graduations ---------- */
  const ruler = $('#ruler');
  const rticks = $('#rticks');
  const rptr = $('#rptr');
  const rnum = $('#rnum');
  for (let k = 0; k < 36; k++) rticks.appendChild(document.createElement('i'));
  const ticks = [...rticks.children];
  let lastP = -1;

  /* ---------- Veilles : articles mis à jour automatiquement ---------- */
  // Le fichier data/veille.json est régénéré chaque jour par GitHub Actions
  // (.github/workflows/veille.yml). En cas d'échec, les articles écrits dans la page restent affichés.
  const fmtDate = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const buildRow = (it, k) => {
    const li = document.createElement('li');
    li.className = 'vr';
    li.dataset.k = k;
    li.innerHTML = '<a class="va" target="_blank" rel="noopener"><span class="vd"></span><span class="vt"><span class="rl"><span></span><span aria-hidden="true"></span></span></span><span class="vs"><span class="vsn"></span> <span class="varr" aria-hidden="true">↗</span></span></a>';
    const a = li.querySelector('a');
    a.href = it.url;
    li.querySelector('.vd').textContent = fmtDate(it.date);
    li.querySelectorAll('.rl > span').forEach((s) => { s.textContent = it.title; });
    li.querySelector('.vsn').textContent = it.source;
    return li;
  };
  const sources = [
    'https://raw.githubusercontent.com/lesliedesiree/lesliedesiree.github.io/main/data/veille.json',
    'data/veille.json',
  ];
  (async () => {
    for (const url of sources) {
      try {
        const res = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) continue;
        const data = await res.json();
        document.querySelectorAll('.vlist[data-feed]').forEach((ul) => {
          const items = (data.veilles && data.veilles[ul.dataset.feed]) || [];
          const ok = items.filter((it) => it && it.title && /^https?:\/\//.test(it.url)).slice(0, 4);
          if (ok.length < 2) return;
          ul.replaceChildren(...ok.map(buildRow));
        });
        const when = fmtDate(data.updated);
        if (when) document.querySelectorAll('.vupd').forEach((el) => { el.textContent = 'Updated ' + when; });
        return;
      } catch (e) { /* on essaie la source suivante */ }
    }
  })();

  /* ---------- Boucle d'animation liée au défilement ---------- */
  let aboutP = -1;
  const loop = () => {
    const vh = vhCap();
    const ih = window.innerHeight;

    // Transition d'entrée de chaque section : du flou au net
    transitions.forEach((sec) => {
      const top = sec.getBoundingClientRect().top;
      const q = clamp(1 - top / (ih * 0.8));
      const e = 1 - Math.pow(1 - q, 3);
      sec.style.filter = q >= 1 || reduced ? 'none' : `blur(${((1 - e) * 12).toFixed(2)}px)`;
      sec.style.opacity = reduced ? '1' : (0.2 + 0.8 * e).toFixed(3);
    });

    // Accueil : le nom s'estompe en remontant
    if (!reduced) {
      const r = hero.getBoundingClientRect();
      const t = clamp(-r.top / Math.max(1, r.height));
      name.style.opacity = (1 - t * 0.8).toFixed(3);
      name.style.transform = `translateY(${(t * -60).toFixed(1)}px)`;
    }

    // À propos : le texte avance vers l'horizon
    {
      const r = about.getBoundingClientRect();
      const range = r.height - vh;
      const target = reduced ? 0.42 : clamp(-r.top / range);
      aboutP = aboutP < 0 ? target : aboutP + (target - aboutP) * 0.12;
      // La course s'arrête quand la dernière ligne atteint le milieu de l'écran (pas de vide à la fin)
      const y = vh * 1.05 - aboutP * (stack.offsetHeight + vh * 1.1) * (innerWidth < 700 ? 0.62 : 0.72);
      stack.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      if (r.bottom > 0 && r.top < ih) {
        for (const ln of stack.children) {
          const b = ln.getBoundingClientRect();
          const near = clamp((b.top + b.height / 2 - vh * 0.5) / (vh * 0.6));
          ln.style.opacity = (1 - near * 0.6).toFixed(3);
          ln.style.filter = near > 0.05 ? `blur(${(near * 4).toFixed(2)}px)` : 'none';
        }
      }
    }

    // Projets : cartes empilées
    {
      const st = parseFloat(getComputedStyle(wraps[0]).top) || 0;
      wraps.forEach((w, k) => {
        const d = w.getBoundingClientRect().top - st;
        const inc = clamp(d / (vh * 0.9));
        const cover = k < wraps.length - 1 ? clamp(1 - (wraps[k + 1].getBoundingClientRect().top - st) / (vh * 0.9)) : 0;
        if (!reduced) {
          w.style.filter = `brightness(${(1 - inc * 0.25 - cover * 0.25).toFixed(3)})`;
          w.style.transform = `scale(${(1 - cover * 0.06).toFixed(4)})`;
        }
      });
    }

    // Parcours et Veille : apparitions liées au défilement
    scrollSections(document, reduced);

    // Indicateur de défilement : graduations + pourcentage
    {
      const se = document.scrollingElement || document.documentElement;
      const max = Math.max(1, se.scrollHeight - ih);
      const p = clamp(window.scrollY / max);
      if (p !== lastP) {
        lastP = p;
        const n = Math.round(p * (ticks.length - 1));
        ticks.forEach((t, k) => t.classList.toggle('on', k <= n));
        rptr.style.transform = `translateY(${(p * rticks.clientHeight - 0.5 * rptr.offsetHeight).toFixed(1)}px)`;
        rnum.textContent = Math.round(p * 100);
      }
      // Masqué quand le grand texte « Get in touch » arrive à sa hauteur (pas de chevauchement)
      const clash = cfit.getBoundingClientRect().top < ruler.getBoundingClientRect().bottom + 24;
      ruler.classList.toggle('on', window.scrollY > vh * 0.5 && !menu.classList.contains('open') && !clash);
    }

    // Navigation lisible
    const menuOpen = menu.classList.contains('open');
    pills[0].classList.toggle('blurred', !menuOpen && overContent(40, 36));
    pills[1].classList.toggle('blurred', !menuOpen && overContent(window.innerWidth / 2, 36));

    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();

/* ---------- Indicateur de défilement : navigation ----------
   - glisser la barre (ou cliquer dessus) pour avancer rapidement dans la page ;
   - un repère par section du menu ; leurs noms apparaissent au survol et sont cliquables. */
(() => {
  const ruler = document.getElementById('ruler');
  const track = document.getElementById('rticks');
  if (!ruler || !track) return;
  const se = document.scrollingElement || document.documentElement;
  const maxScroll = () => Math.max(1, se.scrollHeight - window.innerHeight);

  // Repères : les sections du menu principal
  const items = [...document.querySelectorAll('#menu .mi')].map((a) => {
    const sec = document.querySelector(a.getAttribute('href'));
    const name = (a.querySelector('.rl > span') || a).textContent.trim();
    if (!sec) return null;
    const mk = document.createElement('span');
    mk.className = 'rmk';
    const lab = document.createElement('a');
    lab.className = 'rlab';
    lab.href = a.getAttribute('href');
    lab.textContent = name;
    lab.addEventListener('pointerdown', (e) => e.stopPropagation());
    lab.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: sec.offsetTop, behavior: 'smooth' });
    });
    ruler.append(mk, lab);
    return { sec, mk, lab };
  }).filter(Boolean);

  const place = () => {
    const h = track.clientHeight;
    const max = maxScroll();
    let last = -Infinity;
    items.forEach((it) => {
      const y = Math.min(1, it.sec.offsetTop / max) * h;
      it.mk.style.top = y.toFixed(1) + 'px';
      // les noms ne se chevauchent pas : au moins 24 px entre deux
      const ly = Math.max(y, last + 24);
      it.lab.style.top = ly.toFixed(1) + 'px';
      last = ly;
    });
  };
  place();
  window.addEventListener('resize', place);
  window.addEventListener('load', place);
  if (document.fonts) document.fonts.ready.then(place);

  // Section en cours (repère et nom mis en avant)
  let cur = -1;
  const mark = () => {
    const y = window.scrollY + window.innerHeight * 0.4;
    let k = -1;
    items.forEach((it, i) => { if (it.sec.offsetTop <= y) k = i; });
    if (k !== cur) {
      items.forEach((it, i) => { it.mk.classList.toggle('cur', i === k); it.lab.classList.toggle('cur', i === k); });
      cur = k;
    }
  };
  window.addEventListener('scroll', mark, { passive: true });
  mark();

  // Glisser / cliquer : la position verticale sur la barre = la position dans la page
  const jump = (clientY) => {
    const r = track.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (clientY - r.top) / r.height));
    window.scrollTo({ top: p * maxScroll(), behavior: 'instant' });
  };
  ruler.addEventListener('pointerdown', (e) => {
    if (!ruler.classList.contains('on')) return;
    e.preventDefault();
    ruler.setPointerCapture(e.pointerId);
    ruler.classList.add('drag');
    jump(e.clientY);
  });
  ruler.addEventListener('pointermove', (e) => { if (ruler.classList.contains('drag')) jump(e.clientY); });
  const stop = (e) => {
    if (!ruler.classList.contains('drag')) return;
    ruler.classList.remove('drag');
    if (ruler.hasPointerCapture(e.pointerId)) ruler.releasePointerCapture(e.pointerId);
  };
  ruler.addEventListener('pointerup', stop);
  ruler.addEventListener('pointercancel', stop);
})();
