// Topiary v4.1 : « Le souffle », la désintégration du grand mot au survol retenue le 2026-10-21 (moteur : desint/desint.js ;
// les quatre autres versions et leur banc sont dans archive/2026-10-21-desintegration/).
// Le geste fait du vent. Un champ de vitesses grossier couvre la capsule : le pointeur y dépose sa vitesse, le vent se
// propage devant lui, se diffuse et retombe. Les éclats tiennent plus ou moins bien (les bords et les parois claires
// d'abord) ; arrachés, ils filent en traînées étirées dans le vent et ses tourbillons, puis, au calme, reviennent se
// poser par des courbes. Les deux enfants partent avec le mot.
// Depuis le 2026-12-26, le pointeur est aussi un pinceau : un noyau franc où tout part (CORE) et une lisière découpée.
// Son rayon suit la vitesse du geste, il écarte la matière, et son empreinte garde le trou net jusqu'à ce qu'il se
// referme, du bord vers le cœur. Un geste lent ouvre un petit trou net, jamais un moucheté.
// step(P, E, dt) avance la simulation et renvoie true tant qu'il reste quelque chose à faire. P : tableaux des éclats
// (place hx, hy ; position x, y ; vitesse vx, vy ; angle a ; échelle s ; opacité al ; revers f ; état st ; minuteries
// t0, u). E : le pointeur (E.ptr), l'échelle du mot (E.U pour les longueurs, E.F pour les forces) et des outils (rest,
// curl, rand). États : 0 à sa place, 1 dans le vent, 2 de retour ; E.rest(i) remet un éclat exactement à sa place.
(function (g) {
  'use strict';
  const D = g.TOPIARY_DESINT;
  if (!D) return;
  const TAU = Math.PI * 2;
  const ease = (k, dt) => 1 - Math.exp(-k * dt); // part du chemin parcourue en dt par un lissage de constante k (1/s)
  // Vers une direction, au demi-tour près : une traînée n'a pas d'avant, elle tourne d'un quart de tour au plus
  const angTo = (a, b, k) => { let d = b - a; d -= Math.PI * Math.round(d / Math.PI); return a + d * k; };
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  const CORE = 0.5; // part du rayon où rien ne reste en place
  let WIND = null;
  D.register({
    id: 'souffle', n: 1, name: 'Le souffle',
    cell: 4.4, jitter: 0.75,
    init(P, E) {
      for (let i = 0; i < P.n; i++) P.kind[i] = 0;
      const gs = 20 * E.U + 8, nx = Math.ceil(E.W / gs) + 2, ny = Math.ceil(E.H / gs) + 2, N = nx * ny;
      WIND = { gs, nx, ny, u: new Float32Array(N), v: new Float32Array(N), tu: new Float32Array(N), tv: new Float32Array(N), cw: new Uint8Array(N), cx: new Float32Array(N), cy: new Float32Array(N), b: new Float32Array(N), bx: new Float32Array(N), by: new Float32Array(N), energy: 0, r: 0, at: 0 };
      // L'accroche de chaque éclat face au pinceau, de 0 (part au premier souffle) à 1 (tient jusqu'au noyau) : le hasard
      // de l'éclat et une ondulation large, pour que la lisière du trou soit découpée par touffes, pas mouchetée
      for (let i = 0; i < P.n; i++) {
        const x = P.hx[i] / E.U, y = P.hy[i] / E.U;
        const wave = 0.5 + 0.25 * (Math.sin(x * 0.081 + 1.7 * Math.sin(y * 0.047)) + Math.sin(y * 0.094 + 1.3 * Math.sin(x * 0.058 + 2)));
        P.z[i] = E.clamp((0.52 * P.rnd[i] + 0.48 * wave) * (1 - 0.45 * P.edge[i]));
        P.w[i] = 0;
      }
    },
    reset(P) { if (WIND) { WIND.u.fill(0); WIND.v.fill(0); WIND.b.fill(0); WIND.energy = 0; WIND.r = 0; } if (P) { P.w.fill(0); P.u.fill(0); } },
    step(P, E, dt) {
      const p = E.ptr, F = E.F, t = E.now, W = WIND, gs = W.gs, nx = W.nx, ny = W.ny;
      if (t - W.at > 0.3) { W.b.fill(0); P.w.fill(0); for (let i = 0; i < P.n; i++) if (P.st[i] === 0) P.u[i] = 0; W.r = 0; } // la boucle s'était arrêtée : l'empreinte d'avant est effacée
      W.at = t;
      const Rs = 82 * E.U + 24, len = p.over ? Math.hypot(p.x - p.lx, p.y - p.ly) : 0;
      // Le pinceau : un noyau franc où tout part, puis une lisière. Son rayon suit la vitesse du geste (petit et net
      // quand il est lent, plein vers 400 px/s) ; il s'ouvre vite et se referme en douceur.
      const fast = p.over && p.speed > 4 ? Math.max(p.speed, (len / dt) * 0.8) : 0;
      const aim = Rs * (1 - Math.exp(-fast / (150 * F)));
      W.r += (aim - W.r) * ease(aim > W.r ? 26 : 7, dt);
      const R = W.r, brush = p.over && p.speed > 4 && R > 3;
      if (brush) {
        E.seg(p.lx, p.ly, p.x, p.y, R, (i, d) => {
          const w = 1 - smooth(CORE, 1, d / R);
          if (w > P.w[i]) P.w[i] = w;
          if (P.st[i] === 1) return;
          // Une zone frottée longtemps finit par lâcher : ce qui tenait dans la lisière cède au passage suivant
          if (P.st[i] === 0) P.u[i] += w * dt * 3.5;
          if (w + (P.st[i] === 0 ? P.u[i] : 0) < 0.05 + 0.9 * P.z[i]) return;
          if (P.st[i] === 0) { P.vx[i] = p.vx * 0.12; P.vy[i] = p.vy * 0.12; }
          P.st[i] = 1; P.u[i] = 0;
        });
      }
      // Le pointeur dépose sa vitesse le long de son chemin
      if (p.over && p.speed > 4) {
        const steps = Math.max(1, Math.ceil(len / (gs * 0.5)));
        for (let s = 1; s <= steps; s++) {
          const cx = p.lx + ((p.x - p.lx) * s) / steps, cy = p.ly + ((p.y - p.ly) * s) / steps;
          const i0 = Math.max(0, Math.floor((cx - Rs) / gs)), i1 = Math.min(nx - 1, Math.ceil((cx + Rs) / gs));
          const j0 = Math.max(0, Math.floor((cy - Rs) / gs)), j1 = Math.min(ny - 1, Math.ceil((cy + Rs) / gs));
          for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
            const dx = i * gs - cx, dy = j * gs - cy, b = brush ? 1 - smooth(CORE, 1.1, Math.hypot(dx, dy) / R) : 0;
            if (b > W.b[j * nx + i]) W.b[j * nx + i] = b;
            const wgt = Math.exp(-((dx * dx + dy * dy) / (Rs * Rs)) * 2.2);
            if (wgt < 0.02) continue;
            const k = wgt * ease(30, dt / steps), o = j * nx + i;
            W.u[o] += (p.vx - W.u[o]) * k;
            W.v[o] += (p.vy - W.v[o]) * k;
          }
        }
      }
      // Transport par lui-même, diffusion légère, retombée
      const decay = Math.exp(-dt * 1.6), dif = Math.min(1, dt * 8);
      const at = (A, x, y) => {
        const fx = Math.min(nx - 1.001, Math.max(0, x)), fy = Math.min(ny - 1.001, Math.max(0, y));
        const i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, o = j * nx + i;
        return (A[o] * (1 - a) + A[o + 1] * a) * (1 - b) + (A[o + nx] * (1 - a) + A[o + nx + 1] * a) * b;
      };
      let energy = 0;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const o = j * nx + i, x = i - (W.u[o] * dt) / gs, y = j - (W.v[o] * dt) / gs;
        W.tu[o] = at(W.u, x, y); W.tv[o] = at(W.v, x, y);
      }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const o = j * nx + i;
        const l = i > 0 ? o - 1 : o, r = i < nx - 1 ? o + 1 : o, u = j > 0 ? o - nx : o, d = j < ny - 1 ? o + nx : o;
        const au = (W.tu[l] + W.tu[r] + W.tu[u] + W.tu[d]) * 0.25, av = (W.tv[l] + W.tv[r] + W.tv[u] + W.tv[d]) * 0.25;
        W.u[o] = (W.tu[o] + (au - W.tu[o]) * dif) * decay;
        W.v[o] = (W.tv[o] + (av - W.tv[o]) * dif) * decay;
        energy = Math.max(energy, Math.abs(W.u[o]) + Math.abs(W.v[o]));
      }
      W.energy = energy;
      // Les cases où le vent peut arracher quelque chose (le plus faible des agrippements) ; ailleurs, les éclats
      // posés ne lisent même pas le vent
      const gmin = 220 * 0.45 * 0.72 * F;
      if (energy >= gmin) {
        for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
          const o = j * nx + i, a1 = Math.abs(W.u[o]) + Math.abs(W.v[o]), a2 = Math.abs(W.u[o + 1]) + Math.abs(W.v[o + 1]);
          const a3 = Math.abs(W.u[o + nx]) + Math.abs(W.v[o + nx]), a4 = Math.abs(W.u[o + nx + 1]) + Math.abs(W.v[o + nx + 1]);
          W.cw[o] = a1 > gmin || a2 > gmin || a3 > gmin || a4 > gmin ? 1 : 0;
        }
      }
      // Les tourbillons, calculés aux nœuds de la grille (une fois par image) puis lus par interpolation
      const cu = [0, 0];
      const hold = Math.exp(-dt * 2.4);
      for (let o = 0; o < W.b.length; o++) W.b[o] *= hold;
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const o = j * nx + i;
        W.bx[o] = (W.b[o + 1] - W.b[o - 1]) * 0.5; W.by[o] = (W.b[o + nx] - W.b[o - nx]) * 0.5;
      }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { E.curl(i * gs, j * gs, t, cu); W.cx[j * nx + i] = cu[0]; W.cy[j * nx + i] = cu[1]; }
      let busy = energy > 3;
      const out = 120 * F + 0.34 * p.speed * Math.min(1, 0.3 + 0.7 * F), kOut = ease(13, dt), k14 = ease(14, dt);
      const dirx = p.speed > 1 ? p.vx / p.speed : 0, diry = p.speed > 1 ? p.vy / p.speed : 0;
      for (let i = 0; i < P.n; i++) {
        let st = P.st[i];
        if (P.w[i] > 0) { P.w[i] = P.w[i] > 0.01 ? P.w[i] * hold : 0; if (st === 0 && P.w[i] === 0) P.u[i] = 0; }
        if (st === 0) {
          if (energy < gmin) continue;
          const gx = P.hx[i] / gs, gy = P.hy[i] / gs;
          if (gx < 0 || gy < 0 || gx >= nx - 1 || gy >= ny - 1 || !W.cw[(gy | 0) * nx + (gx | 0)]) continue;
        }
        const x = st === 0 ? P.hx[i] : P.x[i], y = st === 0 ? P.hy[i] : P.y[i];
        // Une seule lecture de la grille par éclat : les quatre poids servent au vent et à l'empreinte
        const fx = Math.min(nx - 1.001, Math.max(0, x / gs)), fy = Math.min(ny - 1.001, Math.max(0, y / gs));
        const ia = fx | 0, ja = fy | 0, qa = fx - ia, qb = fy - ja, o0 = ja * nx + ia, o1 = o0 + 1, o2 = o0 + nx, o3 = o2 + 1;
        const w0 = (1 - qa) * (1 - qb), w1 = qa * (1 - qb), w2 = (1 - qa) * qb, w3 = qa * qb;
        const wx = W.u[o0] * w0 + W.u[o1] * w1 + W.u[o2] * w2 + W.u[o3] * w3;
        const wy = W.v[o0] * w0 + W.v[o1] * w1 + W.v[o2] * w2 + W.v[o3] * w3, wl = Math.sqrt(wx * wx + wy * wy);
        const grip = (220 + 480 * P.rnd[i]) * (1 - 0.55 * P.edge[i]) * (0.72 + 0.5 * P.dark[i]) * F;
        if (st === 0) {
          if (wl <= grip) continue;
          st = P.st[i] = 1;
          P.vx[i] = wx * 0.3 + (E.rand() - 0.5) * 30 * F;
          P.vy[i] = wy * 0.3 + (E.rand() - 0.5) * 30 * F;
          P.u[i] = 0;
        }
        busy = true;
        let vx = P.vx[i], vy = P.vy[i];
        if (st === 1) {
          // Chaque éclat a sa masse (prise au vent plus ou moins forte), ses tourbillons et sa portance : le nuage
          // s'ouvre au lieu de glisser d'un bloc
          const r2 = P.rnd2[i], kx = (1.9 + 3.6 * r2) * dt, k = kx * (1 - kx * (0.5 - kx / 6)); // 1 - exp(-kx), à 0,0003 près
          const qx = (x + P.rnd[i] * 140) / gs, qy = (y + r2 * 90) / gs;
          cu[0] = at(W.cx, qx, qy); cu[1] = at(W.cy, qx, qy);
          // L'empreinte du geste tient les éclats hors du trou tant qu'il est ouvert : ils glissent le long de sa pente
          const b = W.b[o0] * w0 + W.b[o1] * w1 + W.b[o2] * w2 + W.b[o3] * w3;
          if (b > 0.02) {
            const press = (650 + 1300 * P.rnd[i]) * F * dt;
            vx -= (W.bx[o0] * w0 + W.bx[o1] * w1 + W.bx[o2] * w2 + W.bx[o3] * w3) * press;
            vy -= (W.by[o0] * w0 + W.by[o1] * w1 + W.by[o2] * w2 + W.by[o3] * w3) * press;
          }
          const turb = (130 + 0.75 * wl) * F * (1 - 0.8 * b);
          vx += (wx - vx) * k + cu[0] * turb * dt;
          vy += (wy - vy) * k + cu[1] * turb * dt + (r2 - 0.55) * 110 * F * dt;
          const sp = Math.sqrt(vx * vx + vy * vy);
          // Le retour attend que l'empreinte du pinceau s'efface : la lisière d'abord, le cœur du trou en dernier
          if (wl < 26 * F && sp < 140 * F && P.w[i] < 0.22) P.u[i] += dt; else P.u[i] = 0;
          if (P.u[i] > 0.12 + 0.26 * r2) { P.st[i] = 2; P.t0[i] = t; }
        } else {
          if (wl > grip * 1.4) { P.st[i] = 1; P.u[i] = 0; }
          const ramp = smooth(0, 0.45, t - P.t0[i]), K = 140 * ramp + 6, cd = 2 * Math.sqrt(K) * 0.9;
          vx += ((P.hx[i] - x) * K - vx * cd + wx * 0.8 * (1 - 0.5 * ramp)) * dt;
          vy += ((P.hy[i] - y) * K - vy * cd + wy * 0.8 * (1 - 0.5 * ramp)) * dt;
        }
        // Le noyau écarte ce qui vole : la matière s'ouvre de part et d'autre du geste, comme devant une étrave, au lieu
        // de s'entasser sous le pointeur
        if (brush) {
          const dx = x - p.x, dy = y - p.y, d2 = dx * dx + dy * dy;
          // Chaque éclat a sa portée : le nuage s'étale autour du trou au lieu de s'aligner sur son bord
          const reach = R * (0.82 + 0.95 * P.rnd2[i] * P.rnd2[i]);
          if (d2 < reach * reach) {
            const d = Math.sqrt(d2);
            const side = dx * -diry + dy * dirx, sg = Math.abs(side) > 1 ? Math.sign(side) : P.rnd[i] < 0.5 ? -1 : 1;
            let ux = dx / (d + 1) - diry * sg * 0.55, uy = dy / (d + 1) + dirx * sg * 0.55;
            const ul = Math.sqrt(ux * ux + uy * uy) || 1;
            ux /= ul; uy /= ul;
            const lack = out * (0.75 + 0.9 * P.rnd2[i]) * (1 - smooth(0.15, 1, d / reach)) - (vx * ux + vy * uy);
            if (lack > 0) { vx += ux * lack * kOut; vy += uy * lack * kOut; }
          }
        }
        const X = x + vx * dt, Y = y + vy * dt, sp = Math.sqrt(vx * vx + vy * vy);
        const hx = X - P.hx[i], hy = Y - P.hy[i], dist = Math.sqrt(hx * hx + hy * hy);
        if (P.st[i] === 2 && dist < 0.3 * Math.sqrt(E.U) + 0.1 && sp < 12 * F && Math.abs(P.a[i]) < 0.06 && P.f[i] < 1.06) { E.rest(i); continue; }
        P.x[i] = X; P.y[i] = Y; P.vx[i] = vx; P.vy[i] = vy;
        // Étiré dans le sens de sa course quand il file, droit et entier quand il se pose
        const land = P.st[i] === 2 ? smooth(3.5, 0, dist) : 0;
        if (sp > 4 && land < 0.5) P.a[i] = angTo(P.a[i], Math.atan2(vy, vx), ease(12 * (1 - land), dt));
        if (land > 0) { P.a[i] -= TAU * Math.round(P.a[i] / TAU); P.a[i] *= Math.exp(-dt * 40 * land); }
        // La forme suit la vitesse en fondu (aucun saut au départ), et plus vite à l'atterrissage
        const kf = land > 0 ? ease(14 + 40 * land, dt) : k14;
        P.f[i] += (1 + Math.min(1.6, sp / (300 * F)) * (1 - land) - P.f[i]) * kf;
        P.s[i] += (0.86 + 0.14 * Math.max(Math.exp(-sp / (200 * F)), land) - P.s[i]) * kf;
      }
      return busy;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
