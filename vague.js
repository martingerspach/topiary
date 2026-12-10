// Topiary v4.2 : la vague (2026-12-10). Un trait qui ondule à la place du souligné droit : au survol d'un lien de texte,
// il se trace depuis le côté par où le pointeur entre, coule tant qu'on reste dessus, puis se retire du côté où l'on sort.
// Une seule couleur, celle de l'accent (--vague, réglable par contexte dans vague.css). La phrase « Nous créons votre
// marque… » (o/phrase.js) dessine ses soulignés avec le même trait : même geste partout.
// Chaque trait est un tracé SVG recalculé à chaque image tant qu'il bouge : amplitude, début et fin du tracé suivent
// des ressorts à amortissement critique (aucun dépassement, indépendant de la cadence de l'écran).
// Sans script, mouvements réduits, lien sur plusieurs lignes ou écran tactile : le souligné droit d'origine.
(function (g) {
  const doc = document;
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-6, b - a), 0, 1); return t * t * (3 - 2 * t); };
  const SPEED = 0.62;   // longueurs d'onde par seconde
  const live = new Set();
  let raf = 0, last = 0;

  const sp = (x, w, eps) => ({ x, v: 0, t: x, w, eps });
  function spring(o, dt) {
    const d = o.x - o.t, k = (o.v + o.w * d) * dt, e = Math.exp(-o.w * dt);
    o.x = o.t + (d + k) * e;
    o.v = (o.v - o.w * k) * e;
    if (Math.abs(o.x - o.t) < o.eps && Math.abs(o.v) < o.eps * 6) { o.x = o.t; o.v = 0; return false; }
    return true;
  }

  // host : l'élément souligné (position relative). Options : cls (classe du SVG), amp et lambda (px, fonctions du corps
  // du texte), inset (retrait des deux bouts, en em), flow (false : la vague ne coule pas, elle se calme seulement)
  function make(host, o = {}) {
    const svg = doc.createElementNS(NS, 'svg'), path = doc.createElementNS(NS, 'path');
    svg.setAttribute('class', `vague ${o.cls || ''}`.trim());
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.append(path);
    host.append(svg);
    const S = { a: sp(0, o.calm || 6.5, 0.01), h0: sp(0, 10, 0.0008), h1: sp(0, 10, 0.0008), ph: 0, w: 0, A: 2, L: 24, shown: '' };
    function measure() {
      const fs = parseFloat(getComputedStyle(host).fontSize) || 16, inset = (o.inset || 0) * fs;
      S.w = Math.max(0, host.getBoundingClientRect().width - 2 * inset);
      svg.style.left = `${inset.toFixed(2)}px`;
      svg.style.width = `${S.w.toFixed(2)}px`;
      S.A = o.amp ? o.amp(fs) : clamp(fs * 0.085, 1.5, 3.4);
      S.L = o.lambda ? o.lambda(fs) : clamp(fs * 1.25, 18, 60);
    }
    function draw() {
      const x0 = S.h0.x * S.w, x1 = S.h1.x * S.w;
      if (x1 - x0 < 0.4) { if (S.shown) { path.setAttribute('d', ''); S.shown = ''; } return; }
      // un tracé très court s'efface : pas de point qui traîne en fin de retrait (les bouts du trait sont ronds)
      const op = smooth(0.4, 14, x1 - x0);
      if (op !== S.op) { path.style.opacity = op < 1 ? op.toFixed(3) : ''; S.op = op; }
      const a = S.a.x;
      let d;
      if (Math.abs(a) < 0.03) d = `M${x0.toFixed(2)} 1H${x1.toFixed(2)}`;
      else {
        // l'ondulation s'éteint aux deux bouts du tracé : le trait part et arrive toujours sur sa ligne
        const k = 2 * Math.PI / S.L, T = Math.min(S.L * 0.55, (x1 - x0) / 2), n = Math.max(2, Math.ceil((x1 - x0) / 2));
        d = '';
        for (let i = 0; i <= n; i++) {
          const x = x0 + (x1 - x0) * i / n;
          const y = 1 + a * smooth(0, T, x - x0) * smooth(0, T, x1 - x) * Math.sin(k * x - S.ph);
          d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
        }
      }
      path.setAttribute('d', d);
      S.shown = d;
    }
    const api = {
      el: svg,
      step(dt) {
        let moving = spring(S.a, dt);
        moving = spring(S.h0, dt) || moving;
        moving = spring(S.h1, dt) || moving;
        if (Math.abs(S.a.x) > 0.03 && S.h1.x - S.h0.x > 0.002) { S.ph += dt * 2 * Math.PI * SPEED; if (S.a.t !== 0) moving = true; }
        draw();
        return moving;
      },
      get drawn() { return S.h1.t - S.h0.t > 0.5; },
      // le trait se trace depuis un côté ; wavy : il ondule en arrivant
      show(side = 'left', wavy = true) {
        measure();
        if (S.h1.x - S.h0.x < 0.004) { const x = side === 'right' ? 1 : 0; S.h0.x = S.h1.x = x; S.h0.v = S.h1.v = 0; }
        S.h0.t = 0; S.h1.t = 1;
        S.h0.w = S.h1.w = 9.5;
        S.a.t = wavy ? S.A : 0;
        kick(api);
      },
      // il se retire vers un côté, en se calmant
      hide(side = 'right') {
        if (side === 'right') { S.h0.t = 1; S.h1.t = 1; } else { S.h0.t = 0; S.h1.t = 0; }
        S.h0.w = S.h1.w = 15; // le retrait est plus vif que le tracé
        S.a.t = 0;
        kick(api);
      },
      wave(on = true) { if (on) measure(); S.a.t = on ? S.A : 0; kick(api); },
      // une onde qui passe puis s'éteint (le trait reste droit ensuite)
      ripple(force = 1) { measure(); S.a.t = 0; S.a.v += S.A * 16 * force; kick(api); },
      // sans mouvement : tracé entier ou absent
      snap(drawn) { measure(); S.h0.x = S.h0.t = 0; S.h1.x = S.h1.t = drawn ? 1 : 0; S.h0.v = S.h1.v = S.a.v = 0; S.a.x = S.a.t = 0; draw(); },
      refit() { measure(); draw(); },
      destroy() { live.delete(api); svg.remove(); },
    };
    return api;
  }

  function tick(now) {
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    live.forEach((c) => { if (!c.step(dt)) live.delete(c); });
    raf = live.size ? requestAnimationFrame(tick) : 0;
  }
  function kick(c) {
    if (reduce.matches) { // jamais d'animation : l'état d'arrivée tout de suite
      let n = 0; while (c.step(0.05) && n++ < 400);
      return;
    }
    live.add(c);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  /* ---------- Le survol des liens de texte ---------- */
  // data-vague="<sélecteur>" : le trait se pose sous cet élément du lien plutôt que sous le lien entier
  const SEL = '.pied__link, .pied__addr, .foot a, .night__addr, .night__ask a, .night__base a, .legal a, .o-phr__next, [data-vague]';
  const ctl = new WeakMap(), hostOf = new WeakMap();
  const pick = (el) => { const q = el.getAttribute('data-vague'); return (q && el.querySelector(q)) || el; };
  const sideOf = (el, x) => { const r = el.getBoundingClientRect(); return x < r.left + r.width / 2 ? 'left' : 'right'; };
  function enter(el, side) {
    if (reduce.matches || hostOf.get(el)) return;
    const host = pick(el);
    if (host.getClientRects().length !== 1) return; // sur plusieurs lignes : le souligné d'origine
    let c = ctl.get(host);
    if (!c) { c = make(host, { cls: 'vague--lien' }); ctl.set(host, c); }
    el.classList.add('vg-on');
    host.classList.add('vg-host');
    hostOf.set(el, host);
    c.show(side, true);
  }
  function leave(el, side) {
    const host = hostOf.get(el);
    if (!host) return;
    hostOf.delete(el);
    ctl.get(host).hide(side);
  }
  doc.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch' || !e.target.closest) return;
    const el = e.target.closest(SEL);
    if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) enter(el, sideOf(el, e.clientX));
  });
  doc.addEventListener('pointerout', (e) => {
    if (!e.target.closest) return;
    const el = e.target.closest(SEL);
    if (el && !(e.relatedTarget && el.contains(e.relatedTarget)) && !el.matches(':focus-visible')) leave(el, sideOf(el, e.clientX));
  });
  doc.addEventListener('focusin', (e) => { const el = e.target.closest && e.target.closest(SEL); if (el && el.matches(':focus-visible')) enter(el, 'left'); });
  doc.addEventListener('focusout', (e) => { const el = e.target.closest && e.target.closest(SEL); if (el && !el.matches(':hover')) leave(el, 'right'); });
  addEventListener('resize', () => live.forEach((c) => c.refit()));
  doc.documentElement.classList.add('vg');

  g.TOPIARY_VAGUE = {
    make,
    // le texte souligné du lien a changé (« Ensuite » change d'étiquette) : le trait passe sous le nouveau
    refresh(el) { if (hostOf.get(el)) { leave(el, 'right'); enter(el, 'left'); } },
  };
})(window);
