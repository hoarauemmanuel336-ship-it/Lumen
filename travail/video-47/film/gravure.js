/* ════════════════════════════════════════════════════════════════════
   GRAVURE · le trait du film
   ════════════════════════════════════════════════════════════════════
   Chaque forme se dessine comme une gravure sur bois éclairée : un
   contour fermé, gonflé en volume, creusé de plis, puis taillé de lignes
   qui épousent ce volume et s'épaississent là où la lumière frappe. Le
   côté à l'ombre se perd dans le noir. Le calcul se fait à la fabrication
   (node) ; la page ne reçoit que les tracés, nets à toutes les tailles.
   ════════════════════════════════════════════════════════════════════ */
'use strict';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* spline de Catmull-Rom centripète par des points ; un point [x,y,1] est un angle vif */
function courbe(P, ferme = false, pas = 10) {
  const n = P.length, out = [];
  const g = i => ferme ? P[(i % n + n) % n] : P[clamp(i, 0, n - 1)];
  const seg = ferme ? n : n - 1;
  for (let i = 0; i < seg; i++) {
    let p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    if (p1[2]) p0 = p1; if (p2[2]) p3 = p2;
    const k = 0.5 * 0.9;
    const m1 = [(p2[0] - p0[0]) * k, (p2[1] - p0[1]) * k], m2 = [(p3[0] - p1[0]) * k, (p3[1] - p1[1]) * k];
    /* tangentes bornées à la corde : pas de boucle dans les virages serrés */
    const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    for (const m of [m1, m2]) { const l = Math.hypot(m[0], m[1]); if (l > L * 1.1) { m[0] *= L * 1.1 / l; m[1] *= L * 1.1 / l; } }
    for (let j = 0; j < pas; j++) {
      const t = j / pas, t2 = t * t, t3 = t2 * t;
      const a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2;
      out.push([a * p1[0] + b * m1[0] + c * p2[0] + d * m2[0], a * p1[1] + b * m1[1] + c * p2[1] + d * m2[1]]);
    }
  }
  if (!ferme) out.push([P[n - 1][0], P[n - 1][1]]);
  return out;
}

/* transformée de distance euclidienne exacte (Felzenszwalb), au carré */
function edt1(f, n, d, v, z) {
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
  }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
}
function edt(m, W, H) {
  const N = Math.max(W, H), f = new Float64Array(N), d = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1);
  const g = new Float64Array(W * H); for (let i = 0; i < W * H; i++) g[i] = m[i] ? 1e12 : 0;
  for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = g[y * W + x]; edt1(f, H, d, v, z); for (let y = 0; y < H; y++) g[y * W + x] = d[y]; }
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = g[y * W + x]; edt1(f, W, d, v, z); for (let x = 0; x < W; x++) g[y * W + x] = Math.sqrt(d[x]); }
  return g;
}
function masque(poly, W, H, tr) {
  const m = new Uint8Array(W * H);
  const P = poly.map(tr);
  for (let y = 0; y < H; y++) {
    const yy = y + 0.5, X = [];
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > yy) !== (b[1] > yy)) X.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    X.sort((a, b) => a - b);
    for (let k = 0; k + 1 < X.length; k += 2) for (let x = Math.max(0, Math.ceil(X[k] - 0.5)); x <= Math.min(W - 1, X[k + 1] - 0.5); x++) m[y * W + x] ^= 1;
  }
  return m;
}
function flou(g, W, H, r) {
  if (r < 1) return g; const t = new Float64Array(W * H);
  for (let k = 0; k < 2; k++) {
    for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x <= r; x++) s += g[y * W + clamp(x, 0, W - 1)]; for (let x = 0; x < W; x++) { t[y * W + x] = s / (2 * r + 1); s += g[y * W + Math.min(W - 1, x + r + 1)] - g[y * W + Math.max(0, x - r)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[clamp(y, 0, H - 1) * W + x]; for (let y = 0; y < H; y++) { g[y * W + x] = s / (2 * r + 1); s += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x]; } }
  }
  return g;
}

/* o : { c: contour (points de spline ou ligne déjà faite si o.brut),
        rond: rayon du bombé (px), plat: part plate du dessus 0→1,
        plis: [{ p: points, a: creux(-)/arête(+) en px, l: largeur }],
        angle: direction des tailles (degrés), pas: écart des tailles,
        lum: [x,y,z] direction vers la lumière, amb: lumière d'ambiance,
        bord: épaisseur du contour (0 = aucun), dep: combien les tailles épousent le volume,
        max: épaisseur maximale relative au pas, tex(x,y): variation de matière } */
function graver(o) {
  const poly = o.brut ? o.c : courbe(o.c, true, o.finesse || 10);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of poly) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  const q = o.res || Math.max(0.6, Math.min(2, Math.hypot(x1 - x0, y1 - y0) / 420)), mg = 4;
  const W = Math.ceil((x1 - x0) / q) + mg * 2, H = Math.ceil((y1 - y0) / q) + mg * 2;
  const tr = p => [(p[0] - x0) / q + mg, (p[1] - y0) / q + mg];
  const m = masque(poly, W, H, tr);
  for (const t of o.trous || []) { const mt = masque(o.brut ? t : courbe(t, true, 10), W, H, tr); for (let i = 0; i < m.length; i++) if (mt[i]) m[i] = 0; }
  const D = edt(m, W, H);
  let dmax = 0; for (const d of D) if (d > dmax) dmax = d;
  const R = Math.min((o.rond || 60) / q, dmax * 1.02);
  const h = new Float64Array(W * H);
  for (let i = 0; i < h.length; i++) { const d = Math.min(1, D[i] / R); h[i] = m[i] ? Math.sqrt(Math.max(0, 1 - (1 - d) * (1 - d))) * R * (o.releve == null ? 1 : o.releve) : 0; }
  flou(h, W, H, Math.round((o.flou == null ? 3 : o.flou) / q));
  for (const pl of o.plis || []) {
    const L = (pl.brut ? pl.p : courbe(pl.p, false, 8)).map(tr), s = (pl.l || 14) / q, a = pl.a / q, n = L.length;
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const p of L) { bx0 = Math.min(bx0, p[0]); by0 = Math.min(by0, p[1]); bx1 = Math.max(bx1, p[0]); by1 = Math.max(by1, p[1]); }
    const e = s * 3;
    for (let y = Math.max(0, Math.floor(by0 - e)); y < Math.min(H, by1 + e); y++) for (let x = Math.max(0, Math.floor(bx0 - e)); x < Math.min(W, bx1 + e); x++) {
      if (!m[y * W + x]) continue;
      let dm = 1e18, um = 0;
      for (let i = 1; i < n; i++) { const A = L[i - 1], B = L[i], dx = B[0] - A[0], dy = B[1] - A[1], t = clamp(((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy || 1)); const ex = x - A[0] - t * dx, ey = y - A[1] - t * dy, dd = ex * ex + ey * ey; if (dd < dm) { dm = dd; um = (i - 1 + t) / (n - 1); } }
      const f = pl.fuse === false ? 1 : Math.pow(Math.sin(Math.PI * clamp(um * 0.92 + 0.08 * (pl.net ? 1 : 0.5))), 0.5);
      h[y * W + x] += a * f * Math.exp(-dm / (s * s));
    }
  }
  const lum = o.lum || [-0.62, -0.55, 0.56], ln = Math.hypot(...lum), l = lum.map(v => v / ln);
  const S = new Float64Array(W * H), rel = o.relief || 1;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!m[i]) continue;
    const gx = (h[i + 1] - h[i - 1]) / 2 * rel, gy = (h[i + W] - h[i - W]) / 2 * rel, n = Math.hypot(gx, gy, 1);
    let s = (-gx * l[0] - gy * l[1] + l[2]) / n;
    s = Math.max(0, s); s = Math.pow(s, o.contraste || 1.5);
    S[i] = clamp((o.amb == null ? 0.02 : o.amb) + s * (o.force || 1));
  }
  /* la seconde lumière, faible, venue de l'autre côté : elle garde lisible ce que l'ombre avale */
  const l2v = o.lum2 || [-lum[0] * 0.9, -0.25, 0.42], l2n = Math.hypot(...l2v), l2 = l2v.map(v => v / l2n), S2 = new Float64Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!m[i]) continue;
    const gx = (h[i + 1] - h[i - 1]) / 2 * rel, gy = (h[i + W] - h[i - W]) / 2 * rel, n = Math.hypot(gx, gy, 1);
    const s = Math.max(0, (-gx * l2[0] - gy * l2[1] + l2[2]) / n);
    S2[i] = clamp(0.16 + 0.55 * Math.pow(s, 1.3)) * clamp(1 - S[i] * 3.2);
  }
  const lire = (g, x, y) => { x = clamp(x, 0, W - 1.001); y = clamp(y, 0, H - 1.001); const X = x | 0, Y = y | 0, a = x - X, b = y - Y, i = Y * W + X; return (g[i] * (1 - a) + g[i + 1] * a) * (1 - b) + (g[i + W] * (1 - a) + g[i + W + 1] * a) * b; };
  const an = (o.angle == null ? 20 : o.angle) * Math.PI / 180, ux = Math.cos(an), uy = Math.sin(an), vx = -uy, vy = ux;
  const pas = o.pas || 7, wmax = pas * (o.max || 0.74), dep = o.dep == null ? 0.5 : o.dep;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, RR = Math.hypot(x1 - x0, y1 - y0) / 2 + pas * 2;
  const tailles = [], ombres = [], du = Math.max(1.5, pas * 0.45);
  let g = 1234567; const alea = () => { g ^= g << 13; g ^= g >>> 17; g ^= g << 5; return (g >>> 0) / 4294967296; };
  for (let v = -RR - (dep ? 60 : 0); v <= RR + (dep ? 60 : 0); v += pas) {
    let cur = null, cur2 = null; const ph = alea() * 6.28, fr = 0.02 + alea() * 0.02;
    for (let u = -RR; u <= RR; u += du) {
      const X = cx + ux * u + vx * v, Y = cy + uy * u + vy * v;
      /* la taille se soulève avec le volume */
      let px = X, py = Y;
      for (let k = 0; k < 2; k++) { const G = tr([px, py]); const hh = lire(h, G[0], G[1]) * q; px = X - vx * hh * dep; py = Y - vy * hh * dep; }
      const G = tr([px, py]), gx = G[0] | 0, gy = G[1] | 0;
      const dedans = gx > 0 && gy > 0 && gx < W - 1 && gy < H - 1 && m[gy * W + gx];
      let w = dedans ? lire(S, G[0], G[1]) : 0;
      if (o.tex) w *= o.tex(px, py);
      w = w * (1 + 0.10 * Math.sin(u * fr + ph));
      const e = w * wmax;
      if (dedans && o.ombre !== 0) { const e2 = lire(S2, G[0], G[1]) * pas * 0.42 * (o.tex ? o.tex(px, py) : 1); if (e2 > pas * 0.05) { if (!cur2) cur2 = []; cur2.push([px, py, e2]); } else if (cur2) { if (cur2.length > 2) ombres.push(cur2); cur2 = null; } } else if (cur2) { if (cur2.length > 2) ombres.push(cur2); cur2 = null; }
      if (dedans && e > pas * 0.07) { if (!cur) cur = []; cur.push([px, py, Math.min(wmax, e)]); }
      else if (cur) { if (cur.length > 2) tailles.push(cur); cur = null; }
    }
    if (cur && cur.length > 2) tailles.push(cur);
    if (cur2 && cur2.length > 2) ombres.push(cur2);
  }
  return { contour: poly, trous: (o.trous || []).map(t => o.brut ? t : courbe(t, true, 10)), tailles, ombres, bord: o.bord == null ? 1.6 : o.bord, S, m, W, H, x0, y0, q, mg };
}
/* une taille → un fuseau fermé */
function fuseau(T) {
  const n = T.length, A = [], B = [];
  for (let i = 0; i < n; i++) {
    const a = T[Math.max(0, i - 1)], b = T[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, f = Math.min(1, i / 1.5, (n - 1 - i) / 1.5), w = T[i][2] / 2 * f;
    A.push([T[i][0] + nx * w, T[i][1] + ny * w]); B.push([T[i][0] - nx * w, T[i][1] - ny * w]);
  }
  return A.concat(B.reverse());
}
/* le bord éclairé : le contour n'existe que là où la lumière le touche */
function liseré(G, o = {}) {
  const P = G.contour, n = P.length, lum = o.lum || [-0.62, -0.55], L = Math.hypot(lum[0], lum[1]);
  let aire = 0; for (let i = 0, j = n - 1; i < n; j = i++) aire += P[j][0] * P[i][1] - P[i][0] * P[j][1];
  const sg = aire > 0 ? 1 : -1, out = []; let cur = null;
  for (let k = 0; k <= n; k++) {
    const i = k % n, a = P[(i - 1 + n) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / l * sg, ny = -(b[0] - a[0]) / l * sg;
    const s = clamp((nx * lum[0] + ny * lum[1]) / L * 0.75 + (o.fond == null ? 0.28 : o.fond));
    const w = G.bord * (0.35 + 1.1 * s) * (s > 0.03 ? 1 : 0);
    if (w > 0.25) { if (!cur) cur = []; cur.push([P[i][0], P[i][1], w]); } else if (cur) { if (cur.length > 2) out.push(cur); cur = null; }
  }
  if (cur && cur.length > 2) out.push(cur);
  return out;
}
module.exports = { graver, courbe, fuseau, liseré, clamp };
