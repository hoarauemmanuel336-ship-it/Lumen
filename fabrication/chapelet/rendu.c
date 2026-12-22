/* LE CHAPELET DE BOIS, SCULPTÉ ET ÉCLAIRÉ PAR LE CODE
   Chaque pièce est un volume défini par sa distance (perles percées, œillets
   et maillons de laiton, médaille, croix, écriteau, Christ), dans son bois
   ou son métal, éclairé par une grande lumière douce venue d'en haut à
   gauche et un filet de lumière par derrière. La vue est de face, sans
   perspective : un point de l'image tombe exactement sur le point du même
   nom dans la géométrie du site (geoChapelet, pages/accueil.js).
   Mode d'emploi : fabrique.sh. */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { V a = { x, y, z }; return a; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static inline V had(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(V a) { return sqrtf(dot(a, a)); }
static inline V nor(V a) { return mul(a, 1 / (len(a) + 1e-12f)); }
static inline V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline float cl(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float mixf(float a, float b, float t) { return a + (b - a) * t; }
static inline V mix(V a, V b, float t) { return add(mul(a, 1 - t), mul(b, t)); }
static inline float ss(float a, float b, float x) { float t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
static inline float smin(float a, float b, float k) { float h = fmaxf(k - fabsf(a - b), 0) / k; return fminf(a, b) - h * h * k * .25f; }
static inline float smax(float a, float b, float k) { return -smin(-a, -b, k); }
static inline float hy(float a, float b) { return sqrtf(a * a + b * b); }

/* ── bruit ── */
static inline float hsh(int x, int y, int z) { uint32_t h = (uint32_t)x * 374761393u + (uint32_t)y * 668265263u + (uint32_t)z * 2147483647u; h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return (h & 0xffffff) / 16777216.f; }
static float noise(V p) {
  float fx = floorf(p.x), fy = floorf(p.y), fz = floorf(p.z); int i = fx, j = fy, k = fz;
  float x = p.x - fx, y = p.y - fy, z = p.z - fz; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z);
#define H(a, b, c) hsh(i + a, j + b, k + c)
  return mixf(mixf(mixf(H(0,0,0), H(1,0,0), x), mixf(H(0,1,0), H(1,1,0), x), y), mixf(mixf(H(0,0,1), H(1,0,1), x), mixf(H(0,1,1), H(1,1,1), x), y), z) * 2 - 1;
}
static float fbm(V p) { return .55f * noise(p) + .3f * noise(mul(p, 2.1f)) + .15f * noise(mul(p, 4.3f)); }

/* ── volumes ── */
static inline float ell(V p, V c, V r) { V q = sub(p, c); V a = v(q.x / r.x, q.y / r.y, q.z / r.z), b = v(a.x / r.x, a.y / r.y, a.z / r.z); float k0 = len(a), k1 = len(b); return k0 * (k0 - 1) / (k1 + 1e-6f); }
/* un membre : du point a (rayon ra) au point b (rayon rb) */
static inline float mem(V p, V a, V b, float ra, float rb) { V pa = sub(p, a), ba = sub(b, a); float h = cl(dot(pa, ba) / dot(ba, ba), 0, 1); return len(sub(pa, mul(ba, h))) - mixf(ra, rb, h); }
static inline float box2(float x, float y, float bx, float by) { float dx = fabsf(x) - bx, dy = fabsf(y) - by; return hy(fmaxf(dx, 0), fmaxf(dy, 0)) + fminf(fmaxf(dx, dy), 0); }
static inline float seg2(float x, float y, float ax, float ay, float bx, float by, float r) { float px = x - ax, py = y - ay, qx = bx - ax, qy = by - ay, h = cl((px * qx + py * qy) / (qx * qx + qy * qy), 0, 1); return hy(px - qx * h, py - qy * h) - r; }
/* une forme plate d'épaisseur 2h, aux arêtes adoucies de r */
static inline float ext(float d, float z, float h, float r) { float a = d + r, b = fabsf(z) - h + r; return fminf(fmaxf(a, b), 0) + hy(fmaxf(a, 0), fmaxf(b, 0)) - r; }

enum { PERLE, OEIL, MAILLON, MEDAILLE, CROIX, ECRITEAU, CHRIST, CLOU };
enum { OLIVIER, NOYER, NOYERCROIX, BUIS, LAITON, FER };
typedef struct { int t, m; V o, X, Y, Z, b0, b1; float a, b, c; int s; } O;
static O ob[2000]; static int no = 0;

static float dPerle(V p, const O *o) {
  /* une perle tournée : la sphère, percée le long du fil, l'entrée du trou un
     peu évasée, avec un méplat là où l'outil l'a coupée */
  float r = o->a, d = len(p) - r, h = hy(p.y, p.z), ax = fabsf(p.x);
  d = smax(d, ax - r * .965f, r * .06f);
  return smax(d, -(h - .62f - .5f * ss(r * .8f, r, ax)), .25f);
}
static float dAnneau(V p, const O *o) { /* anneau de fil, dans le plan XY, allongé de o->b */
  float x = fmaxf(fabsf(p.x) - o->b, 0); return hy(hy(x, p.y) - o->a, p.z) - o->c;
}
static float coeur(float x, float y) { /* cœur debout, pointe en bas, haut d'environ 2 */
  x = fabsf(x); y = -y + .55f;
  if (y + x > 1) return hy(x - .25f, y - .75f) - .3536f;
  float a = hy(x, y - 1), m = .5f * fmaxf(x + y, 0), b = hy(x - m, y - m); return fminf(a, b) * (x > y ? 1 : -1);
}
static float dMedaille(V p) {
  /* le revers de la médaille miraculeuse : la croix, sa barre passée dans les
     jambes du M, les deux cœurs au-dessous, les douze étoiles autour */
  const float RX = 13.4f, RY = 17.4f; float k = hy(p.x / RX, p.y / RY), g = hy(p.x / (RX * RX), p.y / (RY * RY)), d2 = k * (k - 1) / (g + 1e-6f);
  float d = ext(d2, p.z, 2.5f, 1.1f);
  if (d > 1.5f || p.z < 0) return d;
  float champ = ss(-1.9f, -2.7f, d2), h = -.95f * champ + .5f * champ * (1 - k * k);
  float x = p.x, y = p.y, m = 1e9f, u;
  m = fminf(m, seg2(x, y, 0, -10.9f, 0, -1.6f, .62f)); m = fminf(m, seg2(x, y, -2.7f, -8.1f, 2.7f, -8.1f, .62f));
  m = fminf(m, seg2(x, y, -6.4f, -1.4f, 6.4f, -1.4f, .5f));
  m = fminf(m, seg2(x, y, -4.3f, 4.2f, -3.9f, -3.2f, .62f)); m = fminf(m, seg2(x, y, 4.3f, 4.2f, 3.9f, -3.2f, .62f));
  m = fminf(m, seg2(x, y, -3.9f, -3.2f, 0, 2.6f, .62f)); m = fminf(m, seg2(x, y, 3.9f, -3.2f, 0, 2.6f, .62f));
  m = fminf(m, seg2(x, y, -5.4f, 4.3f, -3.3f, 4.3f, .4f)); m = fminf(m, seg2(x, y, 5.4f, 4.3f, 3.3f, 4.3f, .4f));
  for (int s = -1; s <= 1; s += 2) { float c = coeur((x - s * 3.1f) / 3.1f, (y - 8.6f) / 3.1f) * 3.1f;
    if (s < 0) c = fmaxf(c, .3f - fabsf(fabsf(y - 8.3f + .1f * (x + 3.1f) * (x + 3.1f)) - .5f)); /* celui de Jésus, ceint d'épines */
    else c = fminf(fmaxf(c, .55f - fabsf(seg2(x, y, 5.6f, 6.0f, .9f, 10.6f, 0))), seg2(x, y, 5.6f, 6.0f, .9f, 10.6f, .26f)); /* celui de Marie, percé d'un glaive */
    m = fminf(m, c); m = fminf(m, seg2(x, y, s * 3.1f, 6.4f, s * 3.1f, 5.7f, .34f)); }
  for (int i = 0; i < 12; i++) { float a = (i + .5f) * 6.2831853f / 12, ex = x - 9.5f * cosf(a), ey = y - 13.2f * sinf(a), e = hy(ex, ey), t = atan2f(ey, ex) + 1.5708f; u = (e - .52f - .24f * cosf(5 * t)) * .8f; m = fminf(m, u); }
  h += .9f * ss(.32f, -.3f, m);
  return (d - h * ss(-1.3f, 1.2f, p.z)) * .62f;
}
/* la croix : deux poutres et, à chaque bout, trois lobes ; origine au
   croisement des poutres. o->a : bras, o->b : haut, o->c : bas */
static float croix2(float x, float y, const O *o) {
  float d = fminf(box2(x, y - (o->c - o->b) * .5f, 3.7f, (o->c + o->b) * .5f), box2(x, y, o->a, 3.7f));
  float q[4][4] = { { 0, -o->b, 0, -1 }, { 0, o->c, 0, 1 }, { -o->a, 0, -1, 0 }, { o->a, 0, 1, 0 } };
  for (int i = 0; i < 4; i++) { float dx = q[i][2], dy = q[i][3], a = (x - q[i][0]) * dx + (y - q[i][1]) * dy, b = fabsf(-(x - q[i][0]) * dy + (y - q[i][1]) * dx);
    float l = fminf(hy(a - 3.1f, b) - 3.1f, hy(a + .6f, b - 3.6f) - 2.9f); d = smin(d, l, 1.1f); }
  return d;
}
static float dCroix(V p, const O *o) {
  float d2 = croix2(p.x, p.y, o), d = ext(d2, p.z, 2.6f, .75f);
  if (d < 1 && p.z > 0) d += .32f * ss(.42f, .08f, fabsf(d2 + 1.25f)); /* le filet creusé le long des bords */
  return d * .85f;
}
static float dEcriteau(V p) {
  float w = p.z - .02f * p.x * p.x * .5f; float d = ext(box2(p.x, p.y, 6.1f, 2.8f), w, .7f, .35f);
  if (d < 1 && p.z > 0) { float x = p.x, y = p.y, m = 1e9f; const float h = 1.75f, r = .3f;
#define T(a, b, c, e) m = fminf(m, seg2(x, y, a, b, c, e, r))
    T(-5, -h, -5, h); T(-3.3f, h, -3.3f, -h); T(-3.3f, -h, -1.1f, h); T(-1.1f, h, -1.1f, -h);
    T(.9f, h, .9f, -h); T(.9f, -h, 2.2f, -h); T(2.2f, -h, 2.85f, -1.2f); T(2.85f, -1.2f, 2.85f, -.6f); T(2.85f, -.6f, 2.2f, -.05f); T(2.2f, -.05f, .9f, -.05f); T(1.8f, 0, 3.0f, h); T(4.9f, -h, 4.9f, h);
    d += .5f * ss(.22f, -.18f, m); }
  return d * .8f;
}
/* ── le Christ en croix ──
   Origine au croisement des poutres, sur leur face avant. Un corps d'environ
   soixante unités, l'envergure égale à la taille : il pend de ses mains
   clouées, les épaules sous le bois ; la tête couronnée d'épines tombe sur
   son épaule droite (à gauche pour qui regarde) ; le torse tiré vers le haut
   creuse le ventre sous les côtes ; le linge noué sur la hanche ; les genoux
   ployés vers l'avant, le pied droit sur le gauche, percés d'un seul clou. */
static float dMain(V p, int s) {
  p.x *= s; V w = v(24.f, .55f, 2.2f), m = v(27.0f, -.35f, 1.6f);
  float d = mem(p, w, m, .98f, 1.25f); d = smin(d, ell(p, v(27.1f, -.35f, 1.5f), v(1.9f, 1.55f, .85f)), .8f);
  static const float f[4][6] = { { 28.5f, -1.5f, 30.1f, -2.0f, 31.0f, -1.5f }, { 28.8f, -.75f, 30.7f, -.95f, 31.5f, -.5f }, { 28.7f, 0, 30.5f, .1f, 31.2f, .5f }, { 28.4f, .7f, 29.8f, 1.05f, 30.5f, 1.35f } };
  for (int i = 0; i < 4; i++) { V a = v(f[i][0], f[i][1], 1.5f), b = v(f[i][2], f[i][3], 2.0f), c = v(f[i][4], f[i][5], 2.9f); d = smin(d, fminf(mem(p, a, b, .46f, .42f), mem(p, b, c, .42f, .34f)), .22f); }
  return smin(d, fminf(mem(p, v(26.2f, -1.4f, 1.8f), v(27.3f, -2.5f, 2.5f), .52f, .44f), mem(p, v(27.3f, -2.5f, 2.5f), v(28.5f, -2.7f, 3.0f), .42f, .34f)), .4f);
}
/* le repère de la tête : penchée sur l'épaule, le visage un peu baissé */
static V tete(V p) {
  V q = sub(p, v(-2.5f, 2.3f, 7.0f)); float a = .42f, c = cosf(a), s = sinf(a); q = v(c * q.x + s * q.y, -s * q.x + c * q.y, q.z); /* penche vers la gauche de l'image */
  a = .30f; c = cosf(a); s = sinf(a); q = v(q.x, c * q.y + s * q.z, -s * q.y + c * q.z);
  a = .22f; c = cosf(a); s = sinf(a); return v(c * q.x + s * q.z, q.y, -s * q.x + c * q.z);
}
static float dTete(V p) {
  V q = tete(p); float L = len(q); if (L > 11) return L - 8; float ax = fabsf(q.x); V a = v(ax, q.y, q.z);
  float d = ell(q, v(0, -.9f, -.5f), v(2.75f, 3.1f, 3.1f));                       /* le crâne */
  d = smin(d, ell(q, v(0, 1.1f, .75f), v(2.0f, 2.9f, 2.2f)), .9f);                  /* la face */
  d = smin(d, ell(a, v(1.25f, 1.0f, 2.0f), v(.75f, .65f, .7f)), .6f);              /* les pommettes */
  d = smin(d, ell(q, v(0, -.45f, 2.55f), v(1.75f, .42f, .5f)), .4f);               /* l'arcade */
  d = smax(d, -ell(a, v(.95f, .3f, 3.15f), v(.72f, .42f, .55f)), .35f);            /* les orbites */
  d = smin(d, ell(a, v(.92f, .38f, 2.55f), v(.52f, .28f, .3f)), .15f);             /* les paupières closes */
  d = smin(d, mem(q, v(0, -.1f, 2.85f), v(0, 1.35f, 3.55f), .26f, .42f), .25f);     /* le nez */
  float barbe = ell(q, v(0, 3.6f, 1.5f), v(1.75f, 2.2f, 1.5f)); barbe = smin(barbe, ell(a, v(.6f, 5.0f, 1.45f), v(.65f, 1.35f, .75f)), .5f); barbe = smin(barbe, ell(a, v(1.55f, 2.4f, .9f), v(.7f, 1.9f, 1.1f)), .6f);
  barbe += .1f * sinf(q.x * 6.5f + sinf(q.y * 1.7f)) ; d = smin(d, barbe, .3f);
  d = smin(d, mem(a, v(.12f, 1.95f, 3.2f), v(1.1f, 2.65f, 2.55f), .3f, .22f), .15f); /* la moustache */
  d = smax(d, -ell(q, v(0, 2.45f, 3.3f), v(.6f, .14f, .45f)), .12f);               /* la bouche */
  /* les cheveux, séparés au milieu, tombent sur les épaules */
  float ch = smax(ell(q, v(0, -1.0f, -.8f), v(3.25f, 3.45f, 3.4f)), -ell(q, v(0, 1.6f, 3.4f), v(2.1f, 3.9f, 2.9f)), .5f);
  ch = smin(ch, mem(a, v(2.65f, .2f, .3f), v(2.75f, 4.3f, .1f), .95f, 1.0f), .7f); ch = smin(ch, mem(a, v(2.7f, 4.2f, .1f), v(3.0f, 7.4f, .9f), 1.0f, .45f), .6f);
  ch += .075f * sinf(ax * 7.5f + 1.2f * sinf(q.y * .9f) + q.z * 4.4f) + .04f * sinf(ax * 13 + q.z * 6); d = smin(d, ch, .2f);
  /* la couronne d'épines : trois tiges tressées et leurs épines */
  float t = atan2f(q.x, q.z), R = 3.45f, y0 = -1.55f, e = 1e9f, rad = hy(q.x, q.z + .45f);
  for (int i = 0; i < 3; i++) { float f = t * 7 + i * 2.0944f; e = fminf(e, hy(rad - R - .34f * cosf(f), q.y - y0 - .38f * sinf(f)) - .27f); }
  float n = 13, k = roundf(t * n / 6.2832f), at = k * 6.2832f / n, up = (((int)k) & 1) ? -1 : 1; V b = v(sinf(at) * (R + .3f), y0 + .2f * up, cosf(at) * (R + .3f) - .45f), c = v(sinf(at + .16f) * (R + 1.35f), y0 + .95f * up, cosf(at + .16f) * (R + 1.35f) - .45f);
  e = fminf(e, mem(q, b, c, .2f, .05f)); return fminf(d, e * .75f);
}
static float dLinge(V p) {
  /* le linge : une bande drapée sur les hanches, ses plis tirés vers le nœud */
  float y = p.y, u = ss(21.8f, 25.5f, y), l = ss(26, 33.5f, y), cx = .55f + .35f * l, rx = mixf(4.7f, 6.1f, u) + .25f * l, rz = mixf(3.2f, 4.2f, u) + .9f * l, X = p.x - cx, Z = p.z - (3.6f + .75f * l);
  float k = hy(X / rx, Z / rz), g = hy(X / (rx * rx), Z / (rz * rz)), d = k * (k - 1) / (g + 1e-5f);
  float haut = 22.6f + .1f * X + .02f * X * X, bas = 35.4f - .2f * X + .3f * sinf(X * .8f + .6f);
  d -= .3f * ss(1.5f, .3f, fabsf(p.y - bas + .5f));                                /* l'ourlet, plus épais */
  float dx = p.x + 5.2f, dy = p.y - 24.2f, r = hy(dx, dy), t = atan2f(dy, dx);
  d -= .34f * sinf(t * 13 + .5f * sinf(r * .8f)) * ss(.5f, 4, r) + .16f * sinf(t * 23 + 1);
  d = smax(d, haut - y, .5f); d = smax(d, y - bas, .5f);
  d = smin(d, mem(p, v(-4.2f, 23.3f, 5.6f), v(5.4f, 23.4f, 5.4f), .1f, .1f) - .35f, .4f);
  float n = ell(p, v(-5.0f, 24.3f, 5.6f), v(1.35f, 1.2f, 1.15f)) + .14f * sinf((p.x - p.y) * 4.2f) * ss(.2f, 1, fabsf(p.x + p.y - 19.3f)); /* le nœud, ses plis croisés, et ses deux pans */
  V a = v(-5.3f, 24.8f, 5.6f), b = v(-6.5f, 29.2f, 5.5f), c = v(-6.0f, 33.6f, 5.0f); float pan = smin(mem(p, a, b, .6f, 1.05f), mem(p, b, c, 1.05f, 1.25f), .4f); pan = smax(pan, p.y - 33.9f + .4f * (p.x + 6), .2f); pan -= .15f * sinf(p.x * 5.5f + p.y * .35f);
  float p2 = mem(p, a, v(-7.5f, 27.4f, 5.0f), .55f, .8f) - .1f * sinf(p.y * 4 + p.x * 3);
  return smin(d, smin(n, fminf(pan, p2), .3f), .3f) * .7f;
}
static float dChrist(V p) {
  float ax = fabsf(p.x); int s = p.x < 0 ? -1 : 1; V a = v(ax, p.y, p.z), q; float d;
  /* le torse */
  d = ell(p, v(-.1f, 12.0f, 4.0f), v(6.2f, 6.9f, 3.7f));
  d = smin(d, ell(p, v(.25f, 20.2f, 3.6f), v(4.7f, 6.2f, 2.8f)), 2.8f);
  d = smin(d, ell(p, v(.55f, 26.3f, 3.6f), v(5.0f, 4.4f, 3.3f)), 1.8f);
  d = smin(d, ell(a, v(3.0f, 9.9f, 6.1f), v(3.0f, 2.4f, 1.75f)), .8f);             /* les pectoraux, étirés vers les bras */
  d = smin(d, mem(a, v(4.6f, 9.4f, 5.2f), v(8.6f, 6.7f, 4.3f), 1.75f, 1.6f), 1.2f);
  d = smin(d, mem(a, v(4.7f, 15.5f, 3.4f), v(8.2f, 7.8f, 3.3f), 1.1f, 1.3f), 2.2f); /* le grand dorsal */
  d = smin(d, mem(a, v(.6f, 6.8f, 5.6f), v(6.6f, 5.7f, 4.8f), .5f, .5f), .7f);      /* les clavicules */
  d = smin(d, mem(a, v(1.2f, 5.9f, 4.4f), v(7.0f, 6.1f, 4.2f), 1.5f, 1.7f), 1.0f);  /* les trapèzes */
  if (d < 1.2f && p.z > 3) {
    float r = p.y - 13.2f + .16f * ax * ax * .8f - .5f * ax, arc = ss(12, 13.4f, p.y) * ss(20.5f, 17.5f, p.y) * ss(1.5f, 3.2f, ax);
    d -= .2f * cosf(r * 3.0f) * arc;                                               /* les côtes */
    float bord = p.y - (15.2f + .62f * ax); d += .36f * ss(0, 1.4f, bord) * ss(5.5f, 1.2f, bord) * ss(5.2f, 3.2f, ax); /* le creux sous les côtes */
    d += .13f * ss(.8f, 0, fabsf(p.x - .25f)) * (ss(8.5f, 10, p.y) * ss(14.8f, 13, p.y) + .8f * ss(16, 17.5f, p.y) * ss(21, 19.5f, p.y)); /* la ligne du milieu */
    d += .08f * ss(.7f, 0, fabsf(p.y - 18.3f)) * ss(2.6f, 1.4f, ax);
    d += .6f * ss(.55f, .1f, hy(p.x - .3f, (p.y - 21.3f) * .8f));                 /* le nombril */
    q = v(p.x + 4.1f, p.y - 15.4f, 0); d += .75f * ss(.42f, .05f, hy((q.x * .8f + q.y * .6f) * .3f, -q.x * .6f + q.y * .8f)); /* la plaie du côté droit */
  }
  d = smin(d, mem(p, v(0, 7.6f, 4.0f), v(-1.7f, 4.0f, 5.9f), 2.0f, 1.65f), 1.0f);   /* le cou */
  /* les bras */
  V ep = v(7.6f, 6.5f, 4.1f), co = v(16.7f, 3.5f, 4.4f), po = v(24.0f, .55f, 2.3f);
  float b = ell(a, v(7.9f, 6.4f, 4.3f), v(2.7f, 2.2f, 2.2f)); b = smin(b, mem(a, ep, co, 1.9f, 1.4f), 1.2f); b = smin(b, ell(a, v(12.0f, 5.35f, 4.9f), v(3.4f, 1.55f, 1.5f)), .8f);
  b = smin(b, mem(a, co, po, 1.45f, 1.0f), 1.2f); b = smin(b, ell(a, v(18.3f, 3.0f, 4.15f), v(3.0f, 1.45f, 1.35f)), 1.8f);
  d = smin(d, b, 1.3f); d = smin(d, dMain(p, s), .4f);
  /* les jambes : [hanche, genou, cheville], la droite (à gauche de l'image) devant */
  static const V H[2] = { { -2.2f, 27.5f, 3.8f }, { 3.4f, 27.5f, 3.7f } }, G[2] = { { -.6f, 41.0f, 7.0f }, { 3.3f, 40.4f, 6.3f } }, C[2] = { { .1f, 53.6f, 3.9f }, { 1.5f, 53.3f, 2.2f } }, D[2] = { { 1.3f, 61.2f, 3.6f }, { -1.7f, 60.6f, 1.5f } };
  float j[2];
  for (int i = 0; i < 2; i++) {
    float e = mem(p, H[i], G[i], 3.0f, 1.85f); V m = mix(H[i], G[i], .45f); m.z += .5f; e = smin(e, ell(p, m, v(2.6f, 5.4f, 2.5f)), 1.0f);
    e = smin(e, ell(p, add(G[i], v(0, .2f, .55f)), v(1.45f, 1.65f, 1.35f)), .6f);  /* le genou */
    e = smin(e, mem(p, G[i], C[i], 1.7f, 1.0f), .7f); m = mix(G[i], C[i], .32f); m.z -= .45f; e = smin(e, ell(p, m, v(1.95f, 4.0f, 1.8f)), .9f); /* le mollet */
    e = smin(e, ell(p, add(C[i], v(i ? .95f : -.95f, .1f, 0)), v(.42f, .55f, .55f)), .7f);
    V t = mix(C[i], D[i], .72f), n = nor(sub(D[i], C[i])); float f = mem(p, C[i], t, 1.05f, .95f); f = smin(f, ell(p, t, v(1.6f, 2.6f, .85f)), 1.0f); /* le pied et ses orteils */
    for (int k = 0; k < 5; k++) { float o = (k - 2) * .66f * (i ? 1 : -1), lg = k == 0 ? 1.55f : 1.6f - .2f * k; V u = v(t.x + o * .9f, t.y + .9f, t.z + .1f); f = smin(f, mem(p, u, add(u, v(n.x * lg + o * .06f, lg, .25f)), k ? .38f : .55f, k ? .34f : .5f), .22f); }
    j[i] = smin(e, f, .5f);
  }
  float jb = smin(j[0], j[1], .18f); d = smin(d, jb, .9f); d = smin(d, dLinge(p), .15f); return smin(d, dTete(p), .3f) * .8f;
}
static float D(V p, const O *o) {
  switch (o->t) { case PERLE: return dPerle(p, o); case OEIL: case MAILLON: return dAnneau(p, o); case MEDAILLE: return dMedaille(p); case CROIX: return dCroix(p, o); case ECRITEAU: return dEcriteau(p); case CHRIST: return dChrist(p); case CLOU: return ell(p, v(0, 0, 0), v(o->a, o->a, o->a * .6f)); }
  return 1e9f;
}

/* ── matières ── */
static V srgb(int h) { float c[3]; for (int i = 0; i < 3; i++) c[i] = powf(((h >> (16 - 8 * i)) & 255) / 255.f, 2.2f); return v(c[0], c[1], c[2]); }
/* le bois est une matière pleine : ses cernes tournent autour du cœur du
   tronc, d'où la perle est tirée ; le fil court le long de x */
static V bois(V p, const O *o) {
  int s = o->s; V q = p, c, f; float r1 = hsh(s, 1, 7), r2 = hsh(s, 2, 7), r3 = hsh(s, 3, 7), r4 = hsh(s, 4, 7);
  if (o->m == NOYERCROIX) { if (fabsf(p.x) < 3.7f || fabsf(p.y) > 3.7f) q = v(p.y, p.x + 40, p.z); }
  else if (o->m == BUIS) q = v(p.y, p.x, p.z);
  else { float a = (r1 - .5f) * 1.5f, b = (r2 - .5f) * 1.3f; q = v(cosf(a) * p.x - sinf(a) * p.y, sinf(a) * p.x + cosf(a) * p.y, p.z); q = v(cosf(b) * q.x - sinf(b) * q.z, q.y, sinf(b) * q.x + cosf(b) * q.z); }
  float dec = r3 * 90; V w = v(q.x * .1f + dec, q.y * .32f, q.z * .32f + s * 3.1f);
  float R = hy(q.y + 7 + 5 * r4, q.z + 3 - 8 * r2) + 1.5f * noise(w), k = R * (o->m == BUIS ? .75f : .62f), fr = k - floorf(k), cern = powf(fr, 2.2f) * ss(1, .9f, fr);
  float tache = ss(-.05f, .62f, fbm(v(q.x * .07f + dec, q.y * .42f, q.z * .42f + s))), fil = noise(v(q.x * .5f + dec, q.y * 5, q.z * 5)), pore = ss(.52f, .8f, noise(v(q.x * .85f, q.y * 7.5f + dec, q.z * 7.5f)));
  if (o->m == OLIVIER) { c = mix(srgb(0xd0924e), srgb(0xb0713a), r4); f = srgb(0x4a240e); c = mix(c, f, .5f * cern + .55f * tache); c = mul(c, 1 + .1f * fil); c = mix(c, f, .3f * pore); }
  else if (o->m == BUIS) { c = srgb(0xdcb079); c = mix(c, srgb(0x9a6432), .28f * cern + .3f * tache); c = mul(c, 1 + .07f * fil); }
  else { c = o->m == NOYER ? srgb(0x84532a) : srgb(0x7d4d2a); f = srgb(0x331a0b); c = mix(c, f, .5f * cern + .45f * tache); c = mul(c, 1 + .14f * fil); c = mix(c, f, .4f * pore); }
  return c;
}

/* ── lancer de rayons ── */
static inline V loc(const O *o, V d) { return v(dot(d, o->X), dot(d, o->Y), dot(d, o->Z)); }
static inline V glo(const O *o, V d) { return add(add(mul(o->X, d.x), mul(o->Y, d.y)), mul(o->Z, d.z)); }
static int boite(const O *o, V p, V d, float *a, float *b) {
  float t0 = *a, t1 = *b; const float *P = &p.x, *DD = &d.x, *m = &o->b0.x, *M = &o->b1.x;
  for (int i = 0; i < 3; i++) { float iv = 1 / (fabsf(DD[i]) < 1e-9f ? 1e-9f : DD[i]), x = (m[i] - P[i]) * iv, y = (M[i] - P[i]) * iv; if (x > y) { float z = x; x = y; y = z; } if (x > t0) t0 = x; if (y < t1) t1 = y; if (t0 > t1) return 0; }
  *a = t0; *b = t1; return 1;
}
static float bs[2000][4];
static int lance(V p, V d, float tmin, float tmax, float *T, int ombre) {
  int best = -1; float bt = tmax;
  for (int i = 0; i < no; i++) {
    const O *o = &ob[i]; V oc = sub(v(bs[i][0], bs[i][1], bs[i][2]), p); float pr = dot(oc, d), q = dot(oc, oc) - pr * pr; if (q > bs[i][3] * bs[i][3]) continue;
    V lp = loc(o, sub(p, o->o)), ld = loc(o, d); float a = tmin, b = bt; if (!boite(o, lp, ld, &a, &b)) continue;
    float t = a; for (int k = 0; k < 160 && t < b; k++) { float h = D(add(lp, mul(ld, t)), o); if (h < .004f) { if (ombre) return i; bt = t; best = i; break; } t += fmaxf(h, .004f); }
  }
  *T = bt; return best;
}
static V normale(const O *o, V p) {
  const float e = o->t == CHRIST ? .035f : .02f; V n = v(0, 0, 0); static const V k[4] = { { 1, -1, -1 }, { -1, -1, 1 }, { -1, 1, -1 }, { 1, 1, 1 } };
  for (int i = 0; i < 4; i++) n = add(n, mul(k[i], D(add(p, mul(k[i], e)), o))); return nor(n);
}
/* la lumière : une grande fenêtre douce en haut à gauche, un filet par
   derrière à droite, et un reste de clarté */
static V KL, RL;
static V ciel(V d, int spec) {
  float up = .5f - .5f * d.y, k = ss(.55f, .98f, dot(d, KL)), r = ss(.6f, .95f, dot(d, RL)); V c = mul(v(1, .93f, .83f), .035f + .16f * up * up);
  if (spec) c = add(c, mul(v(1, .95f, .87f), 3.4f * k)); return add(c, mul(v(1, .88f, .7f), (spec ? 2.4f : 1.5f) * r));
}
typedef struct { uint32_t s; } RG;
static inline float rnd(RG *g) { g->s ^= g->s << 13; g->s ^= g->s >> 17; g->s ^= g->s << 5; return (g->s >> 8) / 16777216.f; }
static void base(V n, V *a, V *b) { *a = nor(fabsf(n.x) > .7f ? cross(n, v(0, 1, 0)) : cross(n, v(1, 0, 0))); *b = cross(n, *a); }
static V autour(V n, float cosmax, RG *g) { V a, b; base(n, &a, &b); float z = 1 - rnd(g) * (1 - cosmax), r = sqrtf(fmaxf(0, 1 - z * z)), f = 6.2831853f * rnd(g); return add(add(mul(a, r * cosf(f)), mul(b, r * sinf(f))), mul(n, z)); }
static V hemi(V n, RG *g) { V a, b; base(n, &a, &b); float u = rnd(g), r = sqrtf(u), f = 6.2831853f * rnd(g); return add(add(mul(a, r * cosf(f)), mul(b, r * sinf(f))), mul(n, sqrtf(1 - u))); }
static V ombrage(int i, V P, V d, RG *g) {
  const O *o = &ob[i]; V lp = loc(o, sub(P, o->o)), n = glo(o, normale(o, lp)), al, F0 = v(.045f, .045f, .045f); float rug = .5f, T; int metal = o->m >= LAITON;
  if (o->m == LAITON) { F0 = srgb(0xc9a266); al = v(0, 0, 0); rug = .34f; float s = .75f + .25f * noise(mul(P, 2.3f)); F0 = mul(F0, s); }
  else if (o->m == FER) { F0 = srgb(0x7d7060); al = v(0, 0, 0); rug = .45f; }
  else { al = bois(lp, o); rug = o->m == BUIS ? .5f : .36f;
    if (o->t == CHRIST) { /* la patine : le bois brunit au fond des creux */
      float e = D(add(lp, mul(loc(o, n), 1.1f)), o) / (.8f * 1.1f); al = mix(had(al, v(.36f, .27f, .2f)), al, ss(.2f, .95f, e));
      V q = tete(lp); if (fabsf(q.y + 1.55f) < 1.4f && hy(q.x, q.z + .45f) > 3.25f && hy(q.x, q.z + .45f) < 5.2f) al = mul(srgb(0x8a5a30), .9f); }
    if (o->t == MEDAILLE || o->t == CROIX) { float e = D(add(lp, mul(loc(o, n), .8f)), o) / ((o->t == CROIX ? .85f : .62f) * .8f); al = mix(mul(al, .3f), al, ss(.35f, .97f, e)); }
    if (o->t == ECRITEAU && lp.z < .42f + .01f * lp.x * lp.x && fabsf(lp.x) < 6 && fabsf(lp.y) < 2.5f) al = mul(al, .28f); }
  V S = add(P, mul(n, .02f)), c = v(0, 0, 0), w = mul(d, -1); float nv = fmaxf(dot(n, w), .02f);
  if (!metal) {
    V l = autour(KL, .955f, g); float nl = dot(n, l); if (nl > 0 && lance(S, l, .01f, 200, &T, 1) < 0) c = add(c, mul(had(al, v(1, .95f, .87f)), 2.6f * nl));
    l = autour(RL, .97f, g); nl = dot(n, l); if (nl > 0 && lance(S, l, .01f, 200, &T, 1) < 0) c = add(c, mul(had(al, v(1, .88f, .7f)), .9f * nl));
    l = hemi(n, g); int h = lance(S, l, .01f, 60, &T, 0); if (h < 0) c = add(c, had(al, ciel(l, 0))); else if (ob[h].m < LAITON) c = add(c, mul(had(al, bois(loc(&ob[h], sub(add(S, mul(l, T)), ob[h].o)), &ob[h])), .32f));
  }
  /* le reflet */
  float a2 = rug * rug, u = rnd(g), ct = sqrtf((1 - u) / (1 + (a2 * a2 - 1) * u)), st = sqrtf(fmaxf(0, 1 - ct * ct)), f = 6.2831853f * rnd(g); V a, b; base(n, &a, &b);
  V hh = add(add(mul(a, st * cosf(f)), mul(b, st * sinf(f))), mul(n, ct)), r = sub(mul(hh, 2 * dot(w, hh)), w);
  if (dot(r, n) > 0) { float fr = powf(1 - cl(dot(w, hh), 0, 1), 5) * (1 - rug); V F = add(F0, mul(sub(v(1, 1, 1), F0), fr)); int h = lance(S, r, .01f, 60, &T, 0); V L = h < 0 ? ciel(r, 1) : v(.05f, .035f, .02f); c = add(c, had(F, L)); }
  (void)nv; return c;
}
static void pose(int t, int m, V o, V X, V Y, V Z, V b0, V b1, float a, float b, float c, int s) {
  O q = { t, m, o, X, Y, Z, b0, b1, a, b, c, s }; V ce = mul(add(b0, b1), .5f), g = add(o, add(add(mul(X, ce.x), mul(Y, ce.y)), mul(Z, ce.z))); bs[no][0] = g.x; bs[no][1] = g.y; bs[no][2] = g.z; bs[no][3] = len(sub(b1, b0)) * .5f; ob[no++] = q;
}
static void anneau(float x, float y, float z, float ang, float roul, float R, float alg, float fil, int m) {
  V X = v(cosf(ang), sinf(ang), 0), Y0 = v(-sinf(ang), cosf(ang), 0), Z0 = v(0, 0, 1), Y = add(mul(Y0, cosf(roul)), mul(Z0, sinf(roul))), Z = cross(X, Y); float e = fil + .05f;
  pose(alg ? MAILLON : OEIL, m, v(x, y, z), X, Y, Z, v(-R - alg - e, -R - e, -e), v(R + alg + e, R + e, e), R, alg, fil, no);
}
int main(int n, char **A) {
  /* rendu scène sortie échelle rayons x0 y0 largeur hauteur */
  FILE *f = fopen(A[1], "r"); char k[16]; float a, b, c, d, e, g; const V I = { 1, 0, 0 }, J = { 0, 1, 0 }, K = { 0, 0, 1 };
  while (fscanf(f, "%15s %f %f %f %f %f %f", k, &a, &b, &c, &d, &e, &g) == 7) {
    if (*k == 'P') { V X = v(cosf(d), sinf(d), 0), Y = v(-sinf(d), cosf(d), 0); pose(PERLE, e ? NOYER : OLIVIER, v(a, b, 0), X, Y, K, v(-c, -c, -c), v(c, c, c), c, 0, 0, (int)g); }
    else if (*k == 'O') anneau(a, b, 0, c, d, e, 0, g, LAITON);
    else if (*k == 'L') anneau(a, b, 0, c, d, .72f, e, g, LAITON);
    else if (*k == 'M') pose(MEDAILLE, NOYER, v(a, b, 0), I, J, K, v(-14, -18, -3), v(14, 18, 3.6f), 0, 0, 0, 903);
    else if (*k == 'C') {
      pose(CROIX, NOYERCROIX, v(a, b, 0), I, J, K, v(-c - 6.5f, -d - 6.5f, -2.7f), v(c + 6.5f, e + 6.5f, 2.7f), c, d, e, 17);
      pose(ECRITEAU, BUIS, v(a, b - d + 6.4f, 3.1f), I, J, K, v(-6.7f, -3.2f, -.9f), v(6.7f, 3.2f, 1.6f), 0, 0, 0, 5);
      pose(CHRIST, BUIS, v(a, b, 2.4f), I, J, K, v(-32.2f, -4.6f, -.5f), v(32.2f, 63.5f, 13), 0, 0, 0, 9);
      float cl[3][3] = { { -26.9f, -.35f, 4.9f }, { 26.9f, -.35f, 4.9f }, { .75f, 57.3f, 6.35f } }; for (int i = 0; i < 3; i++) { float T; if (lance(v(a + cl[i][0], b + cl[i][1], 40), v(0, 0, -1), 0, 80, &T, 0) >= 0) cl[i][2] = 40 - T + .12f; }
      for (int i = 0; i < 3; i++) pose(CLOU, FER, v(a + cl[i][0], b + cl[i][1], cl[i][2]), I, J, K, v(-1, -1, -1), v(1, 1, 1), .72f, 0, 0, 1);
    }
  }
  fclose(f); KL = nor(v(-.66f, -.8f, .62f)); RL = nor(v(.85f, -.28f, -.42f));
  float ech = atof(A[3]); int spp = atoi(A[4]); float x0 = atof(A[5]), y0 = atof(A[6]), w = atof(A[7]), h = atof(A[8]); int W = lroundf(w * ech), HH = lroundf(h * ech); uint8_t *im = calloc(W * HH, 4);
#pragma omp parallel for schedule(dynamic, 4)
  for (int y = 0; y < HH; y++) for (int x = 0; x < W; x++) {
    RG r = { (uint32_t)(y * 73856093u ^ x * 19349663u) | 1 }; for (int i = 0; i < 4; i++) rnd(&r); V s = v(0, 0, 0); int in = 0, m = (int)ceilf(sqrtf(spp)), fait = 0;
    /* un premier passage léger dit si le point touche une pièce */
    for (int q = 0; q < m * m; q++) { if (q == 16 && !in) { int pres = 0; float X = x0 + (x + .5f) / ech, Y = y0 + (y + .5f) / ech; for (int i = 0; i < no && !pres; i++) pres = hy(bs[i][0] - X, bs[i][1] - Y) < bs[i][3] + 1 && ob[i].t != CROIX && ob[i].t != CHRIST; if (!pres) { fait = 16; break; } }
      int qq = (q * 7919) % (m * m); float sx = (qq % m + rnd(&r)) / m, sy = (qq / m + rnd(&r)) / m; V p = v(x0 + (x + sx) / ech, y0 + (y + sy) / ech, 40); float T; int i = lance(p, v(0, 0, -1), 0, 80, &T, 0); fait++;
      if (i >= 0) { V c = ombrage(i, add(p, v(0, 0, -T)), v(0, 0, -1), &r); c.x = fminf(c.x, 6); c.y = fminf(c.y, 6); c.z = fminf(c.z, 6); s = add(s, c); in++; } }
    if (!in) continue; s = mul(s, 1.f / in); uint8_t *o = im + 4 * (y * W + x); float C[3] = { s.x, s.y, s.z };
    for (int i = 0; i < 3; i++) { float t = C[i] * .95f; t = t * (1 + t * .12f) / (1 + t * .55f); o[i] = cl(powf(t, 1 / 2.2f), 0, 1) * 255 + .5f; } o[3] = 255.f * in / fait + .5f;
  }
  f = fopen(A[2], "wb"); fwrite(im, 4, W * HH, f); fclose(f); printf("%d %d\n", W, HH); return 0;
}
