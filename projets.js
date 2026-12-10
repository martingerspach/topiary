// Topiary v4.2 : « Projets choisis », la rangée de capsules qui glisse (projets.css, 2026-12-10).
// Au repos, rien ne change : quatre capsules (deux au téléphone), aux mêmes places qu'avant. La rangée fait une boucle
// sans fin, vers la gauche comme vers la droite : chaque capsule est posée à sa place par un calcul modulo (aucun
// clone, les neuf liens restent uniques), et celle qui sort d'un côté rentre de l'autre, hors de vue.
// Le mouvement est un ressort à amortissement critique, intégré exactement : il garde la vitesse du geste au lâcher,
// ne dépasse jamais sa cible et ne dépend pas de la cadence de l'écran.
// Gestes : les deux boutons, glisser (souris, doigt, stylet), molette ou pavé à l'horizontale, flèches du clavier ;
// une capsule qui reçoit le focus vient dans la fenêtre. Mouvements réduits : la rangée change de place sans glisser.
// ?projet=<id> (lien de retour d'une landing, originals/retour.js) ouvre la rangée sur ce projet.
(function (g) {
  const doc = document;
  const wrap = doc.querySelector('.pj__wrap');
  if (!wrap) return;
  const view = wrap.querySelector('.pj__view'), list = wrap.querySelector('.pj__grid');
  const items = [...list.children], n = items.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mod = (a, b) => ((a % b) + b) % b;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  const OMEGA = 8.5;      // raideur du ressort (rad/s) : une capsule de trajet se pose en 0,7 s environ
  const THROW = 0.2;      // au lâcher, la rangée continue de vitesse × 0,2 s avant de chercher son cran
  let V = 4;              // capsules visibles
  let step = 1;           // d'une capsule à la suivante, en px (largeur + gouttière)
  let p = 0;              // position : l'indice (réel) de la capsule posée à gauche
  let target = 0, vel = 0; // cible (entière au repos) et vitesse, en capsules et capsules par seconde
  let raf = 0, last = 0, drag = null, swallow = false, wheelT = 0;

  function measure() {
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const w = items[0].getBoundingClientRect().width;
    if (!w) return false;
    step = w + gap;
    V = Math.max(1, Math.round((list.clientWidth + gap) / step));
    wrap.style.setProperty('--pj-w', `${w.toFixed(2)}px`);
    return true;
  }

  // Chaque capsule à sa place : les V visibles occupent les crans 0 à V − 1, les autres attendent de part et d'autre
  function place() {
    const B = Math.floor((n - V) / 2);
    for (let i = 0; i < n; i++) {
      const s = mod(i - p + B, n) - B;
      items[i].style.transform = `translate3d(${((s - i) * step).toFixed(2)}px,0,0)`;
    }
  }

  function settle() {
    p = target = mod(Math.round(target), n);
    vel = 0;
    place();
  }
  function tick(now) {
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    const d = p - target, k = (vel + OMEGA * d) * dt, e = Math.exp(-OMEGA * dt);
    p = target + (d + k) * e;
    vel = (vel - OMEGA * k) * e;
    if (Math.abs(p - target) < 0.0006 && Math.abs(vel) < 0.004) { raf = 0; settle(); return; }
    place();
    raf = requestAnimationFrame(tick);
  }
  function run() {
    if (reduce.matches) { cancelAnimationFrame(raf); raf = 0; settle(); return; }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }
  function hold() { cancelAnimationFrame(raf); raf = 0; }

  // Avance de k capsules (k négatif : recule)
  function go(k) {
    if (drag && drag.moved) return;
    target = clamp(Math.round(target) + k, p - n, p + n);
    run();
  }

  /* ---------- Glisser ---------- */
  function down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: p, moved: false, type: e.pointerType, trail: [] };
    swallow = false;
    // Attrapée en plein élan, la rangée s'arrête sous le doigt
    if (raf) { hold(); target = p; vel = 0; drag.caught = true; }
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - drag.y0) > Math.abs(dx)) { up(e); return; } // un geste vertical : la page défile
      drag.moved = true;
      drag.x0 = e.clientX;
      drag.p0 = p;
      try { view.setPointerCapture(drag.id); } catch (err) { /* pointeur déjà relâché */ }
      wrap.classList.add('is-dragging');
      hold();
      return;
    }
    p = drag.p0 - dx / step;
    target = p;
    const t = e.timeStamp;
    drag.trail.push([t, e.clientX]);
    while (drag.trail.length > 2 && t - drag.trail[0][0] > 90) drag.trail.shift();
    place();
  }
  function up(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag;
    drag = null;
    wrap.classList.remove('is-dragging');
    if (!d.moved) {
      if (d.caught) { target = Math.round(p); run(); }
      return;
    }
    swallow = true; // le clic qui suit un glissement n'ouvre pas la landing
    setTimeout(() => { swallow = false; }, 80);
    const tr = d.trail, a = tr[0], b = tr[tr.length - 1];
    const stale = !b || !e || e.timeStamp - b[0] > 80; // la main s'est arrêtée avant de lâcher
    vel = stale || b[0] === a[0] ? 0 : -((b[1] - a[1]) / (b[0] - a[0])) * 1000 / step;
    vel = clamp(vel, -14, 14);
    target = Math.round(p + clamp(vel * THROW, -V, V));
    run();
  }
  view.addEventListener('pointerdown', down);
  view.addEventListener('pointermove', move);
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', up);
  view.addEventListener('dragstart', (e) => e.preventDefault());
  view.addEventListener('click', (e) => { if (swallow) { e.preventDefault(); e.stopPropagation(); swallow = false; } }, true);

  /* ---------- Molette ou pavé, à l'horizontale seulement : la page garde son défilement vertical ---------- */
  view.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || drag) return;
    e.preventDefault();
    hold();
    p += (e.deltaMode ? e.deltaX * 40 : e.deltaX) / step;
    target = p;
    vel = 0;
    place();
    clearTimeout(wheelT);
    wheelT = setTimeout(() => { target = Math.round(p); run(); }, 110);
  }, { passive: false });

  /* ---------- Boutons, clavier, focus ---------- */
  const prev = wrap.querySelector('.pj__nav--prev'), next = wrap.querySelector('.pj__nav--next');
  if (prev) prev.addEventListener('click', () => go(-1));
  if (next) next.addEventListener('click', () => go(1));
  wrap.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  });
  // Le focus se pose sur une capsule hors de la fenêtre : elle y vient par le plus court chemin
  list.addEventListener('focusin', (e) => {
    const i = items.indexOf(e.target.closest('.pj__item'));
    if (i < 0 || drag) return;
    const t = Math.round(target), s = mod(i - t, n);
    if (s < V) return;
    target = s - (V - 1) <= n - s ? t + s - (V - 1) : t - (n - s);
    run();
  });
  // Un navigateur sans « overflow: clip » fait défiler la fenêtre vers l'élément qui prend le focus
  view.addEventListener('scroll', () => { if (view.scrollLeft) view.scrollLeft = 0; });

  /* ---------- Mise en place ---------- */
  function start() {
    if (n <= V) return; // tout tient dans la fenêtre : la rangée reste fixe, sans boutons
    view.classList.add('is-live');
    [prev, next].forEach((b) => { if (b) b.hidden = false; });
    const from = new URLSearchParams(location.search).get('projet');
    const i = from ? items.findIndex((el) => el.dataset.projet === from) : -1;
    if (i >= V) p = target = i - 1; // le projet d'où l'on revient, avec son voisin de gauche
    place();
  }
  if (!measure()) return;
  start();
  new ResizeObserver(() => { if (measure() && view.classList.contains('is-live')) { if (!raf && !drag) settle(); else place(); } }).observe(list);
  reduce.addEventListener('change', () => { if (raf) run(); });

  // Les images des capsules cachées sont chargées et décodées avant que la section n'arrive à l'écran : aucune ne
  // se peint en retard quand elle entre
  if ('IntersectionObserver' in g) {
    const io = new IntersectionObserver((en) => {
      if (!en.some((x) => x.isIntersecting)) return;
      io.disconnect();
      items.forEach((el) => {
        const img = el.querySelector('img');
        if (!img) return;
        img.loading = 'eager';
        if (img.decode) img.decode().catch(() => {});
      });
    }, { rootMargin: '900px 0px' });
    io.observe(wrap);
  }

  g.TOPIARY_PROJETS = { go, state: () => ({ p, target, vel, V, n, step, moving: !!raf }) };
})(window);
