// Piste 2 « La phrase », version 2 : le titre est la phrase « Nous créons votre marque, vos médias et vos outils. »
// Ses trois noms sont des boutons à état. Chacun montre dessous ce qu'il recouvre : la situation du client, puis les
// livrables. On passe d'un mot à l'autre de quatre façons : cliquer un mot, « Ensuite » au pied du volet (il ne bouge
// pas au bureau), les flèches du clavier sur un mot, un glissé horizontal au doigt.
// Le mouvement suit l'ordre de la phrase. Les soulignés sont des traits droits (2026-12-11), trois par mot dans une
// fenêtre calée sur l'encre des lettres et sur les pixels de l'écran : le filet de repos, le filet d'encre du survol et
// le trait corail du mot choisi. Tout glisse dans le même sens, celui du parcours : le corail sort de l'ancien mot du
// côté du nouveau, le filet de repos revient derrière lui ; dans le nouveau mot, le filet sort devant le corail qui
// entre. Au survol, le filet d'encre entre par le côté d'où vient le pointeur et sort par celui où il part.
// Les volets : l'ancien texte s'efface sur place ; la situation arrive ligne par ligne, chaque ligne montant derrière
// son bord, puis les livrables un à un, leur filet se traçant de gauche à droite. Un clic pendant un changement ne
// fait rien sauter : chaque trait repart de là où il est, et le volet interrompu cède aussitôt la place.
(function () {
  // Situations raccourcies pour cette piste : deux phrases, les précisions sont dans les livrables
  const LEDE = {
    marque: 'Vous lancez une activité ou votre image ne vous ressemble plus. Nous dessinons une identité que l’on reconnaît partout, du devis à l’application.',
    media: 'Vos clients vous cherchent en ligne avant de vous appeler. Nous construisons le site qu’ils trouvent et les films qui leur donnent envie de vous écrire.',
    machine: 'Une partie de vos journées part en saisies, en relances et en copier-coller. Nous construisons les outils qui s’en chargent à votre place.',
  };
  // « Ensuite » : le mot suivant, puis le retour au premier
  const NEXT = [['Ensuite,', 'vos médias'], ['Ensuite,', 'vos outils'], ['Revenir à', 'votre marque']];
  const NAME = ['Votre marque', 'Vos médias', 'Vos outils'];
  const ARROW = '<svg class="o-phr__arr" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5"/></svg>';
  // Au bout de la phrase : une flèche qui boucle (on recommence au premier mot)
  const BACK = '<svg class="o-phr__arr o-phr__arr--back" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.2 9.5A7.5 7.5 0 1 1 4.5 13"/><path d="M4.6 4.8v4.9h4.9"/></svg>';
  // Le pied : les trois étiquettes empilées dans la même case, le bouton prend la largeur de la plus longue et la flèche
  // reste en place ; seule l'étiquette du volet affiché se voit (les autres sont cachées aux lecteurs d'écran). Les deux
  // icônes sont empilées de même. index.html pose le même balisage avant le montage.
  const LABELS = NEXT.map(([k, v], i) => `<span class="o-phr__next-l${i ? '' : ' is-on'}"${i ? ' aria-hidden="true"' : ''}><span class="o-phr__next-k">${k}</span> <span class="o-phr__next-v">${v}</span></span>`).join('');
  // Les trois traits d'un mot : filet de repos, filet d'encre du survol, trait corail
  const BARS = '<span class="o-u" aria-hidden="true"><i class="o-u__h"></i><i class="o-u__k"></i><i class="o-u__m"></i></span>';
  const ICONS = `<span class="o-phr__ico"><span class="o-phr__ico-i is-on">${ARROW}</span><span class="o-phr__ico-i">${BACK}</span></span>`;

  OV.register({
    id: 'phrase',
    n: 2,
    name: 'La phrase',
    lesson: {
      short: 'Le titre est une phrase ; ses trois mots se choisissent au clic, au clavier, d’un glissé ou par « Ensuite ».',
      principle: 'Une seule phrase en grand : « Nous créons votre marque, vos médias et vos outils ». Chaque mot montre dessous ce qu’il recouvre. « Ensuite », au pied du volet, mène au mot suivant sans remonter.',
      why: 'La section tient en un écran et se lit comme une réponse : on choisit le mot qui nous concerne. Le mouvement suit l’ordre de la phrase, de gauche à droite : on sait toujours où l’on est et ce qui vient après.',
      gesture: 'Le trait corail quitte l’ancien mot du côté du nouveau puis entre dans le nouveau : il semble voyager. Le texte sortant glisse à l’opposé, le nouveau arrive du côté du mot choisi, la situation d’abord, puis les livrables un à un. À l’arrivée de la section, les soulignés se tracent une fois : on comprend que les mots se choisissent.',
      details: [
        'Quatre façons de changer de mot : cliquer un mot ; « Ensuite » au pied du volet (au bureau, il reste à la même place, on peut enchaîner les clics) ; les flèches gauche et droite sur un mot ; un glissé horizontal au téléphone.',
        'Hauteur fixe au bureau : rien ne saute. Au téléphone, la hauteur suit le volet en douceur et, après « Ensuite », la page remonte au début de la phrase si elle était sortie de l’écran.',
        'Mots non choisis en gris de texte, soulignés d’un filet ; au survol, le mot passe à l’encre et un filet d’encre se trace sous lui, depuis le côté du pointeur.',
        'La situation et le premier livrable partagent la même ligne de base.',
        'Lecteurs d’écran : boutons à état, et une annonce discrète du mot choisi avec sa situation.',
        'Mouvements réduits : le changement est immédiat, sans tracé ni glissement.',
      ],
      content: 'Retirés à votre demande : la phrase sous le titre et le renvoi vers la méthode. Pour cette piste, chaque situation tient en deux phrases ; les précisions passent dans les livrables.',
      validate: ['Les trois situations raccourcies.', '« Revenir à votre marque » au bout du troisième mot.', 'Le tracé des soulignés à l’arrivée.'],
    },
    review: [
      { label: 'Votre marque', run: (slot) => slot.querySelector('[data-i="0"]')?.click() },
      { label: 'Vos médias', run: (slot) => slot.querySelector('[data-i="1"]')?.click() },
      { label: 'Vos outils', run: (slot) => slot.querySelector('[data-i="2"]')?.click() },
      { label: 'Rejouer l’arrivée', run: (slot) => slot.querySelector('.o-phr')?.dispatchEvent(new CustomEvent('o-phr:replay')) },
    ],
    mount(slot, { kit, offre: O, reduce }) {
      const F = O.families;
      const w = (f, i) => `<button class="o-phr__w" type="button" data-i="${i}" style="--i:${i}" aria-pressed="${i === 0}" aria-controls="o-phr-p${i}">${kit.esc(f.noun)}${BARS}</button>`;
      const panels = F.map((f, i) => `
        <div class="o-phr__panel${i === 0 ? ' is-on' : ''}" id="o-phr-p${i}" role="region" aria-labelledby="o-phr-h${i}">
          <h3 class="vh" id="o-phr-h${i}">${NAME[i]}</h3>
          <p class="o-phr__lede">${kit.t(LEDE[f.id])}</p>
          <ul class="o-phr__items">${f.items.map((it) => `<li><span class="o-it">${kit.t(it.t)}</span><span class="o-id">${kit.t(it.d)}</span></li>`).join('')}</ul>
        </div>`).join('');
      slot.innerHTML = `
        <section class="panel o-phr" id="offre" aria-labelledby="offre-titre">
          <h2 class="o-phr__title" id="offre-titre"><span class="vh">${kit.esc(O.title)} : </span><span class="o-phr__l1">Nous créons votre <span class="o-nw">${w(F[0], 0)},</span></span> <span class="o-phr__l2">vos ${w(F[1], 1)} et vos <span class="o-nw">${w(F[2], 2)}.</span></span></h2>
          <div class="o-phr__stage">
            <div class="o-phr__panels">${panels}</div>
            <div class="o-phr__foot">
              <button class="o-phr__next" type="button" aria-controls="o-phr-p0 o-phr-p1 o-phr-p2"><span class="o-phr__next-t">${LABELS}</span>${ICONS}</button>
            </div>
          </div>
          <p class="vh" aria-live="polite" data-say></p>
        </section>`;

      const root = slot.querySelector('.o-phr');
      const title = root.querySelector('.o-phr__title');
      const words = [...root.querySelectorAll('.o-phr__w')];
      const pans = [...root.querySelectorAll('.o-phr__panel')];
      const box = root.querySelector('.o-phr__panels');
      const next = root.querySelector('.o-phr__next');
      const say = root.querySelector('[data-say]');
      const stacked = matchMedia('(max-width: 960px)');
      root.classList.add('is-live');

      let cur = 0, anims = [], timer = 0, undo = [], chosen = false;
      const parts = (p) => [p.querySelector('.o-phr__lede'), ...p.querySelectorAll('.o-phr__items li')];
      const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

      // ---------- Les soulignés ----------
      // Chaque trait a une position x dans sa fenêtre : 0 posé, -H rentré à gauche, +H rentré à droite. Un seul moteur
      // les fait glisser ; un ordre donné en cours de route repart de la position du moment.
      const H = 1.02;
      const EASE = {
        in: (t) => Math.pow(t, 2.2),                                              // sortie : en accélérant
        out: (t) => 1 - Math.pow(1 - t, 4),                                       // entrée : vive puis très douce
        io: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2), // tracé de l'arrivée
      };
      const mk = (el) => ({ el, x: -H, a: null });
      const bars = words.map((b) => { const u = b.querySelector('.o-u'); return { u, h: mk(u.children[0]), k: mk(u.children[1]), m: mk(u.children[2]) }; });
      const all = bars.flatMap((B) => [B.h, B.k, B.m]);
      const put = (s) => { s.el.style.transform = `translate3d(${(s.x * 100).toFixed(2)}%, 0, 0)`; };
      const hid = (s) => Math.abs(s.x) >= 1;
      let raf = 0;
      function tick(now) {
        raf = 0;
        let busy = false;
        all.forEach((s) => {
          const a = s.a;
          if (!a) return;
          if (now < a.t0) { busy = true; return; }
          if (a.x0 === null) a.x0 = s.x;
          const t = Math.min(1, (now - a.t0) / a.dur);
          s.x = a.x0 + (a.to - a.x0) * a.ease(t);
          put(s);
          if (t < 1) busy = true; else s.a = null;
        });
        if (busy) raf = requestAnimationFrame(tick);
      }
      // from : le côté d'où entre un trait rentré (un trait déjà visible repart de sa place, sans attendre)
      function slide(s, to, { from = null, dur = 520, ease = 'out', delay = 0, animate = true } = {}) {
        if (!animate || reduce.matches || (hid(s) && Math.abs(to) >= 1)) { s.a = null; s.x = to; put(s); return; }
        if (hid(s)) { if (from !== null) { s.x = from; put(s); } } else delay = 0;
        s.a = { x0: null, to, t0: performance.now() + delay, dur, ease: EASE[ease] };
        if (!raf) raf = requestAnimationFrame(tick);
      }
      // La fenêtre des traits : ses deux bouts sur l'encre de la première et de la dernière lettre (mesurée au canevas),
      // ses bords et ses épaisseurs sur des pixels entiers de l'écran. Sans mesure fiable, les retraits de phrase.css.
      const pen = document.createElement('canvas').getContext('2d');
      function fit() {
        const dpr = window.devicePixelRatio || 1, px = (v) => Math.round(v * dpr) / dpr;
        words.forEach((b, i) => {
          const u = bars[i].u, cs = getComputedStyle(b), fs = parseFloat(cs.fontSize), r = b.getBoundingClientRect();
          if (!r.width) return;
          let l = fs * 0.03, rr = fs * 0.03;
          try {
            pen.font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
            if ('letterSpacing' in pen) pen.letterSpacing = cs.letterSpacing;
            if ('fontKerning' in pen) pen.fontKerning = cs.fontKerning;
            const m = pen.measureText(b.firstChild.nodeValue);
            if (Math.abs(m.width - r.width) < 1.5 && Number.isFinite(m.actualBoundingBoxRight)) { l = -m.actualBoundingBoxLeft; rr = r.width - m.actualBoundingBoxRight; }
          } catch (e) { /* pas de mesure : retraits par défaut */ }
          const hm = Math.max(1 / dpr, px(Math.max(3, fs * 0.068))), hh = Math.max(1 / dpr, px(Math.max(1.5, fs * 0.022)));
          const x0 = px(r.left + scrollX + l), x1 = px(r.right + scrollX - rr), y1 = px(r.bottom + scrollY - fs * 0.01);
          u.style.left = `${(x0 - r.left - scrollX).toFixed(3)}px`;
          u.style.right = `${(r.right + scrollX - x1).toFixed(3)}px`;
          u.style.bottom = `${(r.bottom + scrollY - y1).toFixed(3)}px`;
          u.style.height = `${hm}px`;
          u.style.setProperty('--uh', `${hh}px`);
          u.style.setProperty('--ut', `${px((hm - hh) / 2)}px`);
        });
      }
      root.classList.add('is-bars');
      all.forEach(put);
      // Le mot i est choisi, venu dans le sens dir (1 : de gauche à droite dans la phrase)
      function underline(i, dir, animate) {
        bars.forEach((B, k) => {
          if (k === i) {
            slide(B.h, dir * H, { animate, ease: 'in', dur: 260 });
            slide(B.k, dir * H, { animate, ease: 'in', dur: 260 });
            slide(B.m, 0, { animate, from: -dir * H, delay: 150, dur: 640 });
            return;
          }
          // un autre mot : son corail sort du côté du mot choisi, son filet revient derrière lui
          const side = k < i ? 1 : -1, was = !hid(B.m);
          slide(B.m, side * H, { animate, ease: 'in', dur: 280 });
          slide(B.h, 0, { animate, from: -side * H, delay: was ? 170 : 0, dur: 600 });
        });
      }
      // Au survol d'un mot qu'on peut choisir : le filet d'encre entre par le côté du pointeur, et sort par celui où il part
      words.forEach((b, i) => {
        const side = (e) => { const r = b.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? -1 : 1; };
        b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch' && i !== cur) slide(bars[i].k, 0, { from: side(e) * H, dur: 480 }); });
        b.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') slide(bars[i].k, side(e) * H, { ease: 'io', dur: 440 }); });
      });

      // Une situation découpée en lignes le temps de son arrivée (chaque ligne monte derrière son bord) ; le texte
      // d'origine est remis ensuite, il se recompose librement si la fenêtre change.
      const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      function splitLines(el) {
        if (el.children.length) return null;
        const html = el.innerHTML, ws = el.textContent.trim().split(/[ \t\r\n]+/);
        el.innerHTML = ws.map((t) => `<span>${esc(t)}</span>`).join(' ');
        const rows = [];
        let y = null;
        for (const sp of el.children) {
          const t = sp.offsetTop;
          if (y === null || Math.abs(t - y) > 2) { rows.push([]); y = t; }
          rows[rows.length - 1].push(sp.textContent);
        }
        el.innerHTML = rows.map((r) => `<span class="o-ln"><span class="o-ln__i">${esc(r.join(' '))}</span></span>`).join(' ');
        undo.push(() => { el.innerHTML = html; });
        return [...el.querySelectorAll('.o-ln__i')];
      }
      const sync = () => pans.forEach((p, i) => { const on = i === cur; p.inert = !on; p.setAttribute('aria-hidden', String(!on)); });
      // Au téléphone, la boîte prend la hauteur du volet affiché (les volets sont empilés dans la même case)
      const fitBox = () => { box.style.height = stacked.matches ? `${pans[cur].getBoundingClientRect().height}px` : ''; }; // hauteur exacte, sans arrondi : rien ne bouge au montage

      // « Ensuite » change d'étiquette. Les trois sont empilées dans la même case (la flèche ne bouge jamais) ; seuls les
      // mots qui changent bougent (« Ensuite, » reste en place de « vos médias » à « vos outils ») : l'ancien s'efface en
      // roulant dans le sens du parcours (en avant : vers le haut), le nouveau arrive en se défloutant, sans temps mort.
      // L'icône ne change qu'au bout de la phrase : la flèche se fond en boucle sur place, en tournant.
      const labs = [...next.querySelectorAll('.o-phr__next-l')];
      const icos = [...next.querySelectorAll('.o-phr__ico-i')];
      const icoOf = (i) => icos[i === 2 ? 1 : 0];
      let shown = 0, lanims = [];
      const settle = () => next.querySelectorAll('.is-moving').forEach((e) => e.classList.remove('is-moving'));
      // La case des étiquettes a la largeur de la plus longue (le bouton ne change pas de taille) ; la flèche, elle, se
      // tient à 14 px de l'étiquette affichée et glisse quand elle change.
      const ico = next.querySelector('.o-phr__ico');
      function hug(animate) {
        const ws = labs.map((l) => l.getBoundingClientRect().width), max = Math.max(...ws);
        if (!animate) { ico.style.transition = 'none'; requestAnimationFrame(() => requestAnimationFrame(() => { ico.style.transition = ''; })); }
        ico.style.transform = `translateX(${(ws[shown] - max).toFixed(1)}px)`;
      }
      function label(i, animate, dir = 1) {
        if (i === shown) return;
        lanims.forEach((x) => x.cancel());
        lanims = [];
        settle();
        const a = labs[shown], b = labs[i], ia = icoOf(shown), ib = icoOf(i);
        const sameK = NEXT[shown][0] === NEXT[i][0];
        a.classList.remove('is-on'); a.setAttribute('aria-hidden', 'true');
        b.classList.add('is-on'); b.removeAttribute('aria-hidden');
        ia.classList.remove('is-on'); ib.classList.add('is-on');
        shown = i;
        hug(animate && !reduce.matches);
        if (!animate || reduce.matches) return;
        const s = dir < 0 ? -1 : 1;
        const OUT = { duration: 220, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'both' };
        const IN = { duration: 560, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' };
        const out = (el, delay) => lanims.push(el.animate(
          [{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: `translateY(${-0.42 * s}em)`, filter: 'blur(3px)' }], { ...OUT, delay }));
        const inn = (el, delay) => lanims.push(el.animate(
          [{ opacity: 0, transform: `translateY(${0.5 * s}em)`, filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { ...IN, delay }));
        const [ak, av] = a.children, [bk, bv] = b.children;
        a.classList.add('is-moving');
        if (sameK) lanims.push(ak.animate({ opacity: [0, 0] }, { duration: 1, fill: 'forwards' })); // le même mot, déjà à sa place
        else { out(ak, 0); inn(bk, 70); }
        out(av, sameK ? 0 : 30);
        inn(bv, sameK ? 70 : 110);
        if (ia !== ib) {
          ia.classList.add('is-moving');
          lanims.push(ia.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `rotate(${-45 * s}deg) scale(.6)` }], { ...OUT, delay: 0 }));
          lanims.push(ib.animate([{ opacity: 0, transform: `rotate(${60 * s}deg) scale(.6)` }, { opacity: 1, transform: 'none' }], { ...IN, duration: 640, delay: 90 }));
        }
        const mine = lanims;
        Promise.all(mine.map((x) => x.finished)).then(() => {
          if (mine !== lanims) return;
          mine.forEach((x) => x.cancel());
          lanims = [];
          settle();
        }, () => {});
      }

      function go(i, how) {
        i = (i + 3) % 3;
        if (i === cur) return;
        const dir = i > cur ? 1 : -1;
        const from = pans[cur], to = pans[i];
        // Le trait : l'ancien se retire vers le nouveau mot, le nouveau entre depuis l'ancien
        words[cur].style.setProperty('--o', dir > 0 ? 'right' : 'left');
        words[i].style.setProperty('--o', dir > 0 ? 'left' : 'right');
        words[cur].setAttribute('aria-pressed', 'false');
        words[i].setAttribute('aria-pressed', 'true');
        chosen = true;
        root.classList.add('is-seen');
        underline(i, dir, how !== 'init');
        // Volets : un changement en cours s'arrête net (son volet cède la place sans rejouer de sortie), sinon l'ancien
        // s'efface sur place ; puis le nouveau entre
        const busy = anims.length > 0;
        anims.forEach((a) => a.cancel()); anims = [];
        undo.forEach((f) => f()); undo = [];
        clearTimeout(timer);
        pans.forEach((p) => p.classList.remove('is-leaving'));
        from.classList.remove('is-on');
        to.classList.add('is-on');
        cur = i;
        sync();
        if (!reduce.matches) {
          // Tout va dans le sens du parcours, comme les traits et l'étiquette de « Ensuite » : en avant, l'ancien texte
          // s'efface vers le haut et le nouveau monte ; en arrière, l'inverse.
          const OUT = 'cubic-bezier(.4, 0, 1, 1)', IN = 'cubic-bezier(.16, 1, .3, 1)';
          const rise = (stacked.matches ? 12 : 18) * dir;
          let t0 = 0;
          if (!busy) {
            from.classList.add('is-leaving');
            parts(from).forEach((el) => anims.push(el.animate(
              [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-6 * dir}px)` }],
              { duration: 160, easing: OUT, fill: 'both' })));
            timer = setTimeout(() => from.classList.remove('is-leaving'), 170);
            t0 = 100;
          }
          // la situation, ligne par ligne, quand le corail entre dans son mot
          const lede = to.querySelector('.o-phr__lede');
          const rows = splitLines(lede) || [lede];
          rows.forEach((el, k) => anims.push(el.animate(
            [{ opacity: 0, transform: `translateY(${105 * dir}%)` }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none' }],
            { duration: 720, delay: t0 + k * 56, easing: IN, fill: 'backwards' })));
          // les livrables, un à un, leur filet se trace
          [...to.querySelectorAll('.o-phr__items li')].forEach((el, k) => {
            const delay = t0 + 80 + k * 60;
            anims.push(el.animate(
              [{ opacity: 0, transform: `translateY(${rise}px)` }, { opacity: 1, transform: 'none' }],
              { duration: 700, delay, easing: IN, fill: 'backwards' }));
            try {
              anims.push(el.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }],
                { duration: 820, delay: delay + 40, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'backwards', pseudoElement: '::after' }));
            } catch (e) { /* pseudoElement non pris en charge : le filet est là d'emblée */ }
          });
          const mine = anims;
          Promise.all(mine.map((a) => a.finished)).then(() => {
            if (mine !== anims) return;
            mine.forEach((a) => a.cancel()); anims = [];
            undo.forEach((f) => f()); undo = [];
          }, () => {});
        }
        fitBox();
        label(i, how !== 'init', dir);
        say.textContent = `${NAME[i]} : ${LEDE[F[i].id]}`;
        // Après « Ensuite » ou un glissé, si la phrase est sortie de l'écran par le haut, on y remonte
        if (how === 'next' || how === 'swipe') {
          const r = title.getBoundingClientRect();
          if (r.top < 0) scrollTo({ top: scrollY + r.top - (innerWidth < 600 ? 80 : 104), behavior: reduce.matches ? 'instant' : 'smooth' });
        }
      }

      words.forEach((b, i) => {
        b.addEventListener('click', () => go(i, 'word'));
        // Flèches, début et fin : on se déplace dans la phrase comme dans des onglets
        b.addEventListener('keydown', (e) => {
          const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
          let j = null;
          if (k) j = Math.min(2, Math.max(0, i + k));
          else if (e.key === 'Home') j = 0;
          else if (e.key === 'End') j = 2;
          if (j === null) return;
          e.preventDefault(); e.stopPropagation();
          go(j, 'key'); words[j].focus();
        });
      });
      next.addEventListener('click', () => go(cur + 1, 'next'));

      // Glissé horizontal au doigt sur les volets (le défilement vertical reste natif : touch-action: pan-y)
      let sx = 0, sy = 0, pid = null;
      box.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; pid = e.pointerId; sx = e.clientX; sy = e.clientY; });
      box.addEventListener('pointerup', (e) => {
        if (e.pointerId !== pid) return;
        pid = null;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) > 56 && Math.abs(dx) > 1.6 * Math.abs(dy)) {
          const j = cur + (dx < 0 ? 1 : -1);
          if (j >= 0 && j <= 2) go(j, 'swipe');
        }
      });
      box.addEventListener('pointercancel', () => { pid = null; });

      // À l'arrivée de la section, les soulignés se tracent une fois, de gauche à droite : le corail quand la phrase
      // finit d'apparaître (reveal.js), puis les deux filets. Un mot déjà choisi : tout est en place, rien ne se rejoue.
      let atimer = 0;
      function draw() {
        all.forEach((s) => { s.a = null; s.x = -H; put(s); });
        root.classList.add('is-seen');
        slide(bars[cur].m, 0, { from: -H, delay: 60, dur: 920, ease: 'io' });
        let n = 0;
        bars.forEach((B, k) => { if (k !== cur) slide(B.h, 0, { from: -H, delay: 340 + 150 * n++, dur: 820, ease: 'io' }); });
      }
      function arrive(e) {
        clearTimeout(atimer);
        if (e && e.type === 'o-phr:replay') { chosen = false; draw(); return; }
        const t0 = performance.now();
        (function wait() {
          if (chosen) return;
          // la phrase n'a pas encore commencé d'apparaître : on l'attend (4 s au plus)
          const veiled = document.documentElement.classList.contains('rv') && !title.classList.contains('rv-in') && !root.classList.contains('rv-seen');
          if (veiled && performance.now() - t0 < 4000) { atimer = setTimeout(wait, 80); return; }
          let left = 0;
          if (!reduce.matches && title.getAnimations) title.getAnimations({ subtree: true }).forEach((a) => {
            const t = a.effect && a.effect.getComputedTiming();
            if (t && Number.isFinite(t.endTime)) left = Math.max(left, t.endTime - (a.currentTime || 0));
          });
          atimer = setTimeout(() => { if (!chosen) draw(); }, Math.max(0, left - 260));
        })();
      }
      const io = new IntersectionObserver((es) => {
        if (es.some((e) => e.isIntersecting)) { io.disconnect(); arrive(); }
      }, { threshold: 0.6 });
      io.observe(title);
      root.addEventListener('o-phr:replay', arrive);

      sync();
      fitBox();
      hug(false);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => hug(false));
      fit();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      const ro = new ResizeObserver(() => { fitBox(); hug(false); fit(); });
      ro.observe(title);
      pans.forEach((p) => ro.observe(p));
      const onMq = () => fitBox();
      stacked.addEventListener('change', onMq);
      return () => { io.disconnect(); ro.disconnect(); stacked.removeEventListener('change', onMq); anims.forEach((a) => a.cancel()); clearTimeout(timer); clearTimeout(atimer); cancelAnimationFrame(raf); };
    },
  });
})();
