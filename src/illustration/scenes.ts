// The illustration library. Each scene is a tone field in GLSL (`vec2 scene(vec2 p, float t)` returns ink and
// a plate mask, 0..1) plus the treatment it is drawn with by default. Scene units: the short side of the frame
// spans -1..1, y up. CELL is one tone cell and LINE one hairline in those units; uP is detail, density, aux.
import { MORE_SCENES } from './more-scenes'
import type { Art } from './types'

export type SceneId = 'current' | 'lattice' | 'foam' | 'drape' | 'bloom' | 'dunes' | 'volume' | 'orbit' | 'ridge'
  | 'range' | 'facet' | 'rain' | 'helix' | 'strata' | 'seed' | 'ribbon' | 'pendulum' | 'ripple' | 'lens' | 'aura'

export type SceneDef = {
  id: SceneId
  name: string
  /** field: fills any frame edge to edge. object: a subject composed in the middle of the frame. */
  kind: 'field' | 'object'
  blurb: string
  lead: string
  /** What the detail / density / aux params do in this scene. */
  params: { detail: string; density: string; aux?: string }
  defaults: Partial<Art>
  /** Seconds into the scene used for the first and the still frame. */
  t0: number
  cost: 'Light' | 'Medium' | 'Heavy'
  glsl: string
}

const VORONOI = `
// Animated cells. x: distance to the nearest wall, y: to the next wall of the same cell, z: cell id.
vec3 cells(vec2 x, float t, float jit) {
  vec2 n = floor(x), f = fract(x);
  vec2 mg = vec2(0.), mr = vec2(0.);
  float md = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j), h = hash22(n + g);
    vec2 o = 0.5 + jit * 0.5 * sin(t * (0.5 + 0.5 * h.yx) + TAU * h);
    vec2 r = g + o - f;
    float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  float b1 = 8., b2 = 8.;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(i, j), h = hash22(n + g);
    vec2 o = 0.5 + jit * 0.5 * sin(t * (0.5 + 0.5 * h.yx) + TAU * h);
    vec2 r = g + o - f, dr = r - mr;
    if (dot(dr, dr) > 1e-5) {
      float d = dot(0.5 * (mr + r), normalize(dr));
      if (d < b1) { b2 = b1; b1 = d; } else if (d < b2) b2 = d;
    }
  }
  return vec3(b1, b2, hash12(n + mg));
}
`

const current: SceneDef = {
  id: 'current', name: 'Current', kind: 'field', cost: 'Light', t0: 8,
  blurb: 'Marbled flow lines drawn in dots.',
  lead: 'A marbled field: the contour lines of a twice-warped noise, drawn as single dots that crowd into dark filaments where the flow pinches. It drifts like ink on water.',
  params: { detail: 'Scale of the swirls', density: 'Lines per swirl' },
  defaults: { screen: 'stipple', pitch: 2, shape: 'round', speed: 1, detail: 0.3, density: 0.35 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float sc = mix(0.3, 0.8, uP.x);
  vec2 q = p * sc + SEED2;
  float tt = t * 0.03;
  vec2 a = vec2(fbm(q + vec2(0., tt), 3), fbm(q + vec2(5.2, 1.3) - vec2(tt, 0.), 3));
  vec2 b = vec2(fbm(q + 3. * a + vec2(1.7, 9.2), 3), fbm(q + 3. * a + vec2(8.3, 2.8) + vec2(0., 0.5 * tt), 3));
  float f = fbm(q + 3.4 * b, 2) + 0.6 * b.x;
  float v = f * mix(3.5, 9., uP.y);
  float w = max(fwidth(v), 1e-4);
  float d = abs(fract(v) - 0.5) / w * CELL;
  float line = band(d, 0.55 * max(LINE, CELL));
  float crowd = smoothstep(0.3, 0.6, w);
  float wt = 0.5 + 0.5 * smoothstep(-0.4, 0.4, noise(q * 2.2 + 3.1 + tt));
  float ink = mix(line * wt, 0.6, crowd);
  ink = max(ink, 0.025 * smoothstep(0.45, 0.9, noise(q * 3.1 - 7.)));
  return vec2(ink, 0.);
}`,
}

const lattice: SceneDef = {
  id: 'lattice', name: 'Lattice', kind: 'field', cost: 'Light', t0: 4,
  blurb: 'A breathing cell network, stippled.',
  lead: 'A network of curved cells whose walls are stippled and whose junctions gather into dense stars. The cells drift and breathe; nothing ever lines up twice.',
  params: { detail: 'Cells per frame', density: 'Junction weight' },
  defaults: { screen: 'stipple', pitch: 2, shape: 'round', speed: 1, detail: 0.35, density: 0.5 },
  glsl: VORONOI + `
vec2 scene(vec2 p, float t) {
  float sc = mix(1.4, 3.4, uP.x);
  vec2 q = p * sc + SEED2;
  q += 0.28 * vec2(noise(q * 0.42 + t * 0.03), noise(q * 0.42 + 4.7 - t * 0.03));
  vec3 v = cells(q, t * 0.3, 0.75);
  float qs = max(length(fwidth(q)) * 0.7071, 1e-5) / CELL;
  float b1 = v.x / qs, b2 = v.y / qs;
  float node = exp(-b2 / mix(0.035, 0.09, uP.y));
  float w = max(LINE, CELL) * (0.7 + 4.5 * node * node);
  float ink = band(b1, w) * mix(0.45, 1., smoothstep(0.15, 0.7, node));
  return vec2(ink, 0.);
}`,
}

const foam: SceneDef = {
  id: 'foam', name: 'Foam', kind: 'object', cost: 'Medium', t0: 6,
  blurb: 'Hairline bubble walls on a turning sphere.',
  lead: 'Soap-film walls drawn as single hairlines that thicken into the junctions, wrapped round a slowly turning sphere so the cells crowd and vanish at its edge.',
  params: { detail: 'Bubbles across the sphere', density: 'Junction weight', aux: 'Sphere' },
  defaults: { screen: 'line', pitch: 1, speed: 1, detail: 0.4, density: 0.5, aux: 1 },
  glsl: VORONOI + `
vec2 scene(vec2 p, float t) {
  float R = 0.9;
  float r = length(p) / R;
  vec2 q;
  float mask = 1.;
  if (uP.z > 0.5) {
    float rr = min(r, 0.995);
    q = (p / R) * (asin(rr) / max(rr, 1e-4)) * 1.5 + vec2(t * 0.035, 0.);
    mask = 1. - smoothstep(0.55, 1.0, r);
  } else {
    q = p * 1.2 + vec2(t * 0.02, 0.);
  }
  q = q * mix(1., 2.6, uP.x) + SEED2;
  q += 0.2 * vec2(noise(q * 0.5 + t * 0.02), noise(q * 0.5 + 3.3));
  vec3 v = cells(q, t * 0.25, 0.7);
  float qs = max(length(fwidth(q)) * 0.7071, 1e-5) / CELL;
  float b1 = v.x / qs, b2 = v.y / qs;
  float node = exp(-b2 / mix(0.02, 0.05, uP.y));
  float w = 0.4 * max(LINE, CELL) * (1. + 9. * node * node) * mask;
  float ink = band(b1, w) * smoothstep(0., 0.2, mask);
  return vec2(ink, 0.);
}`,
}

const drape: SceneDef = {
  id: 'drape', name: 'Drape', kind: 'field', cost: 'Light', t0: 3,
  blurb: 'Lit cloth folds, moved by a draft.',
  lead: 'Cloth hung from above and lit from the side, like the robe of a marble figure. A slow draft runs down the folds. Printed in reverse, light out of ink.',
  params: { detail: 'Folds across the frame', density: 'Depth of the folds' },
  defaults: { screen: 'bayer', pitch: 2, shape: 'square', invert: true, speed: 1, detail: 0.4, density: 0.5 },
  glsl: `
float fold(float u) { return sqrt(0.5 + 0.5 * cos(u)); }
// Height of the cloth (x) and how open the folds are (y, 0 in a crease).
vec2 cloth(vec2 p, float t) {
  float g = clamp(0.5 - 0.5 * p.y, 0., 1.5);
  vec2 w = vec2(noise(p * 0.4 + SEED2 + vec2(0., t * 0.02)), noise(p * 0.4 + SEED2.yx + 5.1));
  float F = mix(6., 16., uP.x);
  float wind = 0.2 * sin(p.y * 2.3 - t * 0.6 + p.x * 0.7) * g * g;
  float hf = 0.;
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float ang = (fk - 1.) * 0.38 + 0.3 * w.x;
    vec2 d = vec2(cos(ang), sin(ang));
    float u = (dot(p, d) + 0.45 * w.y + wind) * F * (0.8 + 0.3 * fk) * mix(1.25, 0.85, g) + fk * 2.1;
    float m = smoothstep(-0.3, 0.4, noise(p * 0.6 + vec2(fk * 3.7, -fk * 1.3) + SEED2));
    hf = max(hf, fold(u) * mix(0.3, 1., m));
  }
  float crease = 0.12 * fold(dot(p, vec2(0.96, 0.28)) * F * 3.1 + 4. * w.x) * smoothstep(0.1, 0.6, noise(p * 1.3 + 9.));
  float body = noise(p * vec2(0.5, 0.36) + SEED2 + vec2(0., t * 0.015));
  float depth = mix(0.5, 1.1, uP.y) / F;
  return vec2((hf + crease) * depth + 0.3 * body, hf);
}
vec2 scene(vec2 p, float t) {
  float e = max(CELL, 0.002);
  vec2 c = cloth(p, t);
  float hx = cloth(p + vec2(e, 0.), t).x, hy = cloth(p + vec2(0., e), t).x;
  vec3 n = normalize(vec3(-(hx - c.x) / e, -(hy - c.x) / e, 1.));
  vec3 L = normalize(vec3(-0.6, 0.55, 0.5));
  float dif = max(dot(n, L), 0.);
  float ao = mix(0.12, 1., smoothstep(0., 0.7, c.y));
  float sheen = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 16.) * 0.45;
  float lum = clamp(1.25 * pow(dif, 1.4) * ao + sheen - 0.04, 0., 1.);
  return vec2(uInvert > 0.5 ? lum : (1. - lum) * 0.9, 0.);
}`,
}

const bloom: SceneDef = {
  id: 'bloom', name: 'Bloom', kind: 'object', cost: 'Medium', t0: 5,
  blurb: 'A swaying spray of blossom on a pale plate.',
  lead: 'A spray of five-petal blossom on a branch, each petal creased and veined, set on a pale plate. The spray sways from its root and a few petals fall across the frame.',
  params: { detail: 'Blossoms on the branch', density: 'Petal tone' },
  defaults: { screen: 'bayer', pitch: 2, shape: 'pixel', plate: true, speed: 1, detail: 0.6, density: 0.5 },
  glsl: `
// One five-petal blossom; q relative to its centre, already turned and tilted. Returns ink and coverage.
vec2 blossom(vec2 q, float R, float s, float ol) {
  float r = length(q);
  if (r > R * 1.1) return vec2(0.);
  float ink = 0., cov = 0.;
  for (int i = 0; i < 5; i++) {
    float a = float(i) * TAU / 5. + 0.16 * sin(s * 7.1 + float(i) * 2.3);
    vec2 d = vec2(cos(a), sin(a));
    vec2 l = vec2(dot(q, d), dot(q, vec2(-d.y, d.x)));
    float along = clamp(l.x / R, 0., 1.);
    float hw = 0.4 * R * (0.55 + 0.6 * along);
    vec2 e = vec2((l.x - 0.52 * R) / (0.52 * R), l.y / hw);
    float de = length(e);
    float nd = length((l - vec2(R * 1.03, 0.)) / vec2(0.1 * R, 0.07 * R));
    if (de < 1. && nd > 1. && l.x > 0.) {
      float edge = min((1. - de) * min(0.52 * R, hw) * 0.7, (nd - 1.) * 0.07 * R);
      float v = 0.26 + 0.2 * uP.y;
      v += 0.45 * (1. - smoothstep(0.05 * R, 0.45 * R, l.x));
      v += 0.4 * exp(-abs(l.y) / (0.02 * R)) * smoothstep(0.12 * R, 0.35 * R, l.x) * (1. - smoothstep(0.55 * R, 0.9 * R, l.x));
      v += 0.08 * (0.5 + 0.5 * cos(l.y / R * 70.)) * smoothstep(0.25 * R, 0.85 * R, l.x);
      v += 0.22 * smoothstep(0.55, 1., abs(e.y)) * smoothstep(0.2 * R, 0.6 * R, l.x);
      v -= 0.12 * smoothstep(0.65 * R, 0.95 * R, l.x);
      v = mix(v, 1., 1. - smoothstep(0.3 * ol, 0.9 * ol, edge));
      ink = v; cov = 1.;
    }
  }
  float th = atan(q.y, q.x);
  float fa = (fract(th / TAU * 17. + s) - 0.5) * TAU / 17. * r;
  float fl = R * (0.3 + 0.07 * sin(th * 7. + s * 9.));
  if (r < fl && r > 0.1 * R) { float f = 1. - smoothstep(0.25 * ol, 0.75 * ol, abs(fa)); ink = mix(ink, 1., f); cov = max(cov, f); }
  if (length(vec2(fa, r - fl)) < max(0.035 * R, 0.8 * ol)) { ink = 1.; cov = 1.; }
  if (r < 0.11 * R) { ink = 0.7 + 0.3 * step(0.5, hash12(floor(q / max(CELL, 1e-4)))); cov = 1.; }
  return vec2(ink, cov);
}
float branchY(float x) { return -1.15 + 0.66 * x - 0.075 * x * x; }
float segment(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL);
  vec2 root = vec2(-1.7, -1.15);
  vec2 P = root + rot(0.025 * sin(t * 0.45) + 0.01 * sin(t * 1.27)) * (p - root);
  float ink = 0., plate = 0.;
  float bx = P.x - root.x;
  if (bx > 0. && bx < 4.) {
    float slope = 0.66 - 0.15 * bx;
    float bd = (P.y - branchY(bx)) / sqrt(1. + slope * slope);
    float bw = mix(0.05, 0.012, clamp(bx / 4., 0., 1.));
    ink = band(bd, bw) * (0.75 + 0.25 * noise(vec2(bx * 20., bd * 90.)));
    plate = 1. - smoothstep(bw + 0.035, bw + 0.075, abs(bd));
  }
  vec2 C = vec2(0.35, 0.06);
  float n = floor(mix(5., 13., uP.x));
  for (int i = 12; i >= 0; i--) {
    float fi = float(i);
    if (fi >= n) continue;
    float s = hash11(fi * 7.31 + floor(uSeed) * 3.1);
    float k = sqrt((fi + 0.35) / n);
    float a = fi * 2.39996 + uSeed;
    vec2 c = C + k * vec2(cos(a) * 1.05, sin(a) * 0.72);
    float R = mix(0.36, 0.2, k) * (0.85 + 0.3 * hash11(fi * 5.3 + 2.)) * (1. + 0.015 * sin(t * 0.9 + fi));
    float bxi = c.x - root.x - 0.18 * sign(c.y - branchY(c.x - root.x) - 0.001) * (0.5 + hash11(fi * 1.3));
    vec2 base = vec2(bxi + root.x, branchY(bxi));
    float tw = segment(P, base, c);
    if (tw < ol * 1.2 + 0.006) ink = max(ink, band(tw, 0.006 + 0.4 * ol) * 0.9);
    plate = max(plate, 1. - smoothstep(1.18 * R, 1.3 * R, length(P - c)));
    vec2 q = rot(TAU * hash11(fi * 9.1) + 0.08 * sin(t * 0.6 + fi)) * (P - c);
    q.y /= mix(0.62, 1., hash11(fi * 2.9 + 4.));
    vec2 b;
    if (s > 0.84) {
      float de = length(q / vec2(0.34 * R, 0.25 * R));
      b = de < 1. ? vec2(mix(0.45 + 0.4 * exp(-abs(q.y) / (0.03 * R)), 1., 1. - smoothstep(0.3 * ol, 0.9 * ol, (1. - de) * 0.25 * R)), 1.) : vec2(0.);
    } else b = blossom(q, R, s, ol);
    if (b.y > 0.) ink = b.x;
  }
  for (int k = 0; k < 5; k++) {
    float fk = float(k);
    float sp = 0.6 + 0.5 * hash11(fk * 4.1 + 1.);
    float ph = fract(t * 0.018 * sp + hash11(fk * 8.3));
    vec2 c = vec2(mix(HALF.x + 0.3, -HALF.x - 0.3, ph), mix(HALF.y * 0.85, -HALF.y - 0.3, ph * 0.8 + 0.2 * hash11(fk * 1.9))) + vec2(0., 0.08 * sin(t * 1.3 + fk * 2.));
    float R = 0.08 + 0.04 * hash11(fk * 1.7);
    vec2 q = rot(t * (0.5 + 0.4 * hash11(fk * 3.)) + fk) * (p - c);
    q.y /= max(0.3, abs(cos(t * 0.8 * sp + fk)));
    vec2 l = q + vec2(0.5 * R, 0.);
    float de = length(vec2((l.x - 0.5 * R) / (0.5 * R), l.y / (0.32 * R * (0.6 + 0.6 * clamp(l.x / R, 0., 1.)))));
    if (de < 1. && l.x > 0.) ink = mix(0.25 + 0.4 * exp(-abs(l.y) / (0.03 * R)), 1., 1. - smoothstep(0.3 * ol, 0.9 * ol, (1. - de) * 0.15 * R));
  }
  return vec2(ink, plate);
}`,
}

const dunes: SceneDef = {
  id: 'dunes', name: 'Dunes', kind: 'field', cost: 'Heavy', t0: 12,
  blurb: 'Contour hairlines over drifting dunes.',
  lead: 'Wind-cut dunes drawn as contour hairlines, meandering to the horizon while the camera drifts across. Switch the contours off and the same dunes are shaded by a low sun instead. The sky stays clear for words.',
  params: { detail: 'Dunes per view', density: 'Contours per dune', aux: 'Contour lines' },
  defaults: { screen: 'line', pitch: 1, speed: 1, detail: 0.5, density: 0.5, aux: 1, fps: 24 },
  glsl: `
float sand(vec2 x, bool fine) {
  vec2 w = vec2(fbm(x * 0.12 + SEED2, 3), fbm(x * 0.12 + SEED2.yx + 3.1, 3));
  float k = mix(0.35, 0.75, uP.x);
  float u = (x.x + 0.35 * x.y) * k + 2.2 * w.x;
  float ph = fract(u);
  float prof = ph < 0.78 ? smoothstep(0., 0.78, ph) : 1. - smoothstep(0.78, 1., ph);
  float h = prof * (0.75 + 0.5 * w.y) / k * 0.5 + 0.6 * noise(x * 0.07 + 9.);
  if (fine) h += 0.006 * sin(dot(x, vec2(11., 4.)) + 6. * w.y);
  return h;
}
vec2 scene(vec2 p, float t) {
  vec3 ro = vec3(t * 0.16, 1.7, 0.);
  vec3 rd = normalize(vec3(p.x, p.y - 0.42, 1.7));
  float tt = 0.1, hit = -1.;
  for (int i = 0; i < 150; i++) {
    vec3 q = ro + rd * tt;
    float h = q.y - sand(q.xz, false);
    if (h < 0.002 * tt) { hit = tt; break; }
    tt += 0.6 * h;
    // Sand never stands above 2.6: a ray climbing past that is sky.
    if (tt > 45. || (rd.y > 0. && q.y > 2.6)) break;
  }
  if (hit < 0.) return vec2(0.);
  vec3 q = ro + rd * hit;
  float e = 0.0015 * hit + 0.002;
  vec3 n = normalize(vec3(sand(q.xz - vec2(e, 0.), true) - sand(q.xz + vec2(e, 0.), true), 2. * e, sand(q.xz - vec2(0., e), true) - sand(q.xz + vec2(0., e), true)));
  vec3 L = normalize(vec3(-0.8, 0.35, -0.2));
  float dif = clamp(dot(n, L), 0., 1.);
  float sh = 1., st = 0.05;
  for (int i = 0; i < 24; i++) {
    vec3 s = q + L * st;
    float hh = s.y - sand(s.xz, false);
    sh = min(sh, 16. * hh / st);
    if (sh < 0.01 || st > 8.) break;
    st += clamp(hh, 0.05, 0.6);
  }
  sh = clamp(sh, 0., 1.);
  float lum = clamp(1.35 * dif * sh + 0.08, 0., 1.);
  float fog = exp(-0.05 * hit);
  float ink = uInvert > 0.5 ? lum * fog : (1. - lum) * fog;
  if (uP.z > 0.5) {
    float c = q.y * mix(8., 24., uP.y);
    float w = max(fwidth(c), 1e-4);
    float cl = band(abs(fract(c) - 0.5) / w * CELL, 0.5 * max(LINE, CELL)) * fog * (1. - smoothstep(0.2, 0.45, w));
    ink = max(ink * 0.35, cl);
  }
  return vec2(ink, 0.);
}`,
}

const volume: SceneDef = {
  id: 'volume', name: 'Volume', kind: 'object', cost: 'Medium', t0: 2,
  blurb: 'Stacked blocks rising and settling, isometric.',
  lead: 'A seven by seven yard of stacked blocks in isometric, the kit’s own block motif in three dimensions. Columns rise and settle in a slow wave, casting hard shadows across the floor grid.',
  params: { detail: 'Camera distance', density: 'Height of the stacks' },
  defaults: { screen: 'bayer', pitch: 2, shape: 'square', speed: 1, detail: 0.5, density: 0.5 },
  glsl: `
const float U = 0.78;
float stackH(vec2 ij, float t) {
  vec2 c = ij - 3.;
  float w = 0.5 + 0.5 * sin(t * 0.7 - length(c) * 0.85 + hash12(ij + SEED2) * 1.4);
  float n = 0.5 + 0.5 * noise(ij * 0.33 + SEED2 + vec2(t * 0.06, 0.));
  return U * (0.35 + 6. * pow(w, 3.) * mix(0.3, 1., n) * mix(0.5, 1.2, uP.y));
}
vec2 hitBox(vec3 ro, vec3 ird, vec3 a, vec3 b) {
  vec3 t0 = (a - ro) * ird, t1 = (b - ro) * ird;
  vec3 tn = min(t0, t1), tf = max(t0, t1);
  return vec2(max(max(tn.x, tn.y), tn.z), min(min(tf.x, tf.y), tf.z));
}
vec2 scene(vec2 p, float t) {
  float S = mix(5.6, 3.4, uP.x);
  vec3 f = normalize(vec3(-1., -0.82, -1.));
  vec3 rx = normalize(vec3(1., 0., -1.));
  vec3 uy = cross(rx, f);
  vec3 ro = vec3(0., 1.1, 0.) + (rx * p.x + uy * p.y) * S - f * 40.;
  vec3 ird = 1. / f;
  float tmin = 1e9;
  vec3 nrm = vec3(0.), bmin = vec3(0.), bmax = vec3(0.);
  float hs[49];
  for (int j = 0; j < 7; j++) for (int i = 0; i < 7; i++) {
    float h = stackH(vec2(i, j), t);
    hs[j * 7 + i] = h;
    vec3 c = vec3(float(i) - 3., 0., float(j) - 3.);
    vec3 a = c - vec3(U * 0.5, 0., U * 0.5), b = c + vec3(U * 0.5, h, U * 0.5);
    vec2 hb = hitBox(ro, ird, a, b);
    if (hb.x < hb.y && hb.x > 0. && hb.x < tmin) {
      tmin = hb.x; bmin = a; bmax = b;
      vec3 t0 = (a - ro) * ird, t1 = (b - ro) * ird, tn = min(t0, t1);
      nrm = hb.x == tn.x ? vec3(-sign(f.x), 0., 0.) : hb.x == tn.y ? vec3(0., -sign(f.y), 0.) : vec3(0., 0., -sign(f.z));
    }
  }
  vec3 L = normalize(vec3(0.35, 0.8, 0.6));
  float tf = -ro.y / f.y;
  bool box = tmin < tf;
  vec3 hp = ro + f * (box ? tmin : tf);
  float sh = 0.;
  vec3 so = hp + (box ? nrm : vec3(0., 1., 0.)) * 0.002, isl = 1. / L;
  for (int j = 0; j < 7; j++) for (int i = 0; i < 7; i++) {
    vec3 c = vec3(float(i) - 3., 0., float(j) - 3.);
    vec2 hb = hitBox(so, isl, c - vec3(U * 0.5, 0., U * 0.5), c + vec3(U * 0.5, hs[j * 7 + i], U * 0.5));
    if (hb.x < hb.y && hb.y > 0.) sh = 1.;
  }
  float ol = max(LINE, CELL);
  float ink;
  if (box) {
    float e;
    if (nrm.y > 0.5) {
      ink = 0.06;
      vec2 d = min(hp.xz - bmin.xz, bmax.xz - hp.xz);
      e = min(d.x, d.y);
    } else {
      ink = nrm.x > 0.5 ? 0.4 : 0.74;
      float u = nrm.x > 0.5 ? min(hp.z - bmin.z, bmax.z - hp.z) : min(hp.x - bmin.x, bmax.x - hp.x);
      e = min(u, bmax.y - hp.y);
      float seam = abs(fract(hp.y / U + 0.5) - 0.5) * U;
      ink = max(ink, 1. - smoothstep(0.25 * ol * S, 0.6 * ol * S, seam) * 1.);
      ink -= 0.0;
      ink += 0.12 * (1. - smoothstep(0., 0.8, hp.y));
    }
    ink = min(1., ink + 0.3 * sh);
    ink = mix(ink, 1., 1. - smoothstep(0.35 * ol * S, 0.75 * ol * S, e));
  } else {
    float r = length(hp.xz);
    float fadeF = 1. - smoothstep(3.6, 5.2, r);
    ink = 0.5 * sh * fadeF;
  }
  if (uInvert > 0.5) ink = box ? 1. - ink : 0.;
  return vec2(clamp(ink, 0., 1.), 0.);
}`,
}

const orbit: SceneDef = {
  id: 'orbit', name: 'Orbit', kind: 'object', cost: 'Light', t0: 30,
  blurb: 'A banded planet and its rings, in halftone.',
  lead: 'A banded giant with a storm, its rings cutting across the disc and its shadow falling across the rings. The bands turn slowly; stars are single dots.',
  params: { detail: 'Size in the frame', density: 'Band count' },
  defaults: { screen: 'halftone', pitch: 5, invert: true, speed: 1, detail: 0.5, density: 0.5 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float S = mix(2.3, 1.5, uP.x);
  vec3 ro = vec3(rot(0.36) * p * S, 6.);
  vec3 rd = vec3(0., 0., -1.);
  float tilt = 0.3;
  mat3 R = mat3(1., 0., 0., 0., cos(tilt), sin(tilt), 0., -sin(tilt), cos(tilt));
  ro = R * ro; rd = R * rd;
  vec3 L = normalize(vec3(-0.65, 0.35, 0.7));
  float lum = 0., cov = 0.;
  float b = dot(ro, rd), c = dot(ro, ro) - 1., disc = b * b - c;
  float ts = disc > 0. ? -b - sqrt(disc) : 1e9;
  float tr = -ro.y / rd.y;
  vec3 rp = ro + rd * tr;
  float rr = length(rp.xz);
  float ringA = 0.;
  if (tr > 0. && rr > 1.25 && rr < 2.15) {
    float k = (rr - 1.25) / 0.9;
    ringA = (0.55 + 0.45 * noise(vec2(rr * 30., 1.7))) * smoothstep(0., 0.05, k) * (1. - smoothstep(0.9, 1., k));
    ringA *= smoothstep(0.006, 0.02, abs(rr - 1.8)) * mix(0.4, 1., smoothstep(0.003, 0.01, abs(rr - 2.02)));
  }
  float planet = 0.;
  if (ts < 1e8) {
    vec3 n = ro + rd * ts;
    float lat = n.y, lon = atan(n.z, n.x) + t * 0.035;
    vec3 sp = vec3(cos(lon) * sqrt(1. - lat * lat), lat, sin(lon) * sqrt(1. - lat * lat));
    float turb = fbm3(sp * 3. + SEED2.xyx * 0.1, 4);
    float bands = 0.5 + 0.5 * sin(lat * mix(10., 26., uP.y) + turb * 2.4 + 1.4 * sin(lat * 5.));
    float alb = mix(0.5, 1., bands);
    vec2 sc = vec2(mod(lon - 1.1 + PI, TAU) - PI, lat + 0.36);
    float sd = length(sc * vec2(0.7, 2.4));
    alb = mix(alb, 0.3, 1. - smoothstep(0.07, 0.12, sd));
    alb = mix(alb, 1., (1. - smoothstep(0.13, 0.16, sd)) * smoothstep(0.1, 0.13, sd));
    float dif = clamp(dot(n, L) * 1.1 + 0.02, 0., 1.);
    float tl = -n.y / L.y;
    vec3 rs = n + L * tl;
    float rsr = length(rs.xz);
    float shade = (tl > 0. && rsr > 1.25 && rsr < 2.15) ? 0.3 : 1.;
    planet = alb * dif * shade * pow(max(dot(n, -rd), 0.), 0.3);
  }
  float ringL = 0.;
  if (ringA > 0.) {
    float bb = dot(rp, L), cc = dot(rp, rp) - 1.;
    float shadow = (bb * bb - cc > 0. && -bb - sqrt(bb * bb - cc) > 0.) ? 0.08 : 1.;
    ringL = ringA * shadow * 0.72;
  }
  bool ringFront = ringA > 0. && tr < ts;
  if (ts < 1e8) { lum = planet; cov = 1.; }
  if (ringA > 0. && (ringFront || ts >= 1e8)) { lum = mix(lum, ringL, ringA); cov = max(cov, ringA); }
  float star = step(0.9975, hash12(floor(p * S / max(CELL * S, 0.004)) + SEED2)) * (1. - cov);
  float ink = uInvert > 0.5 ? lum : cov * (1. - lum);
  return vec2(max(ink, star), 0.);
}`,
}

const ridge: SceneDef = {
  id: 'ridge', name: 'Ridge', kind: 'field', cost: 'Heavy', t0: 10,
  blurb: 'Stacked signal ridges in single hairlines.',
  lead: 'Rows of a signal stacked into a landscape, each row hiding the ones behind it. Every mark is one hairline; the peaks travel as the signal changes.',
  params: { detail: 'Width of the peak band', density: 'Rows' },
  defaults: { screen: 'line', pitch: 1, speed: 1, detail: 0.5, density: 0.5 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float rows = floor(mix(26., 60., uP.y));
  float lw = 0.5 * max(LINE, CELL);
  float ink = 0.;
  for (int i = 0; i < 60; i++) {
    float fi = float(i);
    if (fi >= rows) break;
    float k = fi / (rows - 1.);
    float depth = mix(1., 0.55, k);
    float base = mix(-0.92, 0.62, 1. - pow(1. - k, 1.3));
    // A row peaks at most 0.41 × depth above its base: rows that can't reach this point skip their noise.
    if (p.y - base > 0.41 * depth + lw + CELL) continue;
    float x = p.x / depth;
    float env = exp(-x * x * mix(1.6, 0.5, uP.x));
    float n = 0.62 * noise(vec2(x * 2.4 + SEED2.x, fi * 0.33 + t * 0.12)) + 0.28 * noise(vec2(x * 5.3 - SEED2.y, fi * 0.71 - t * 0.17)) + 0.1 * noise(vec2(x * 12., fi * 1.9 + t * 0.3));
    float y = base + env * max(n + 0.25, 0.) * 0.32 * depth + 0.004 * noise(vec2(x * 40., fi));
    float d = p.y - y;
    if (d < lw + CELL) {
      ink = max(band(d, lw), d < 0. ? 0.24 * exp(d / 0.03) * env : 0.);
      break;
    }
  }
  return vec2(ink, 0.);
}`,
}

export const SCENES: Record<SceneId, SceneDef> = { current, lattice, foam, drape, bloom, dunes, volume, orbit, ridge, ...MORE_SCENES }
export const SCENE_IDS = Object.keys(SCENES) as SceneId[]
