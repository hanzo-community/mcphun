// The library's second shelf: eleven more scenes in the same grammar, so a page can find a subject for almost
// anything it talks about. Fields: Range, Rain, Strata, Ribbon, Ripple, Aura. Objects: Facet, Helix, Seed,
// Pendulum, Lens. Each is a tone field in GLSL (`vec2 scene(vec2 p, float t)` returns ink and a plate mask)
// plus the treatment it is drawn with by default; units and helpers as in scenes.ts and glsl.ts.
import type { SceneDef } from './scenes'

export const range: SceneDef = {
  id: 'range', name: 'Range', kind: 'field', cost: 'Medium', t0: 24,
  blurb: 'Mountain ranges receding into mist, engraved.',
  lead: 'Ranges stacked toward the horizon in engraved hatching, each paler than the one in front, with mist pooling in the valleys and drifting between them. The sky above the farthest crest stays clear.',
  params: { detail: 'Ranges to the horizon', density: 'Roughness of the crests', aux: 'Sun' },
  defaults: { screen: 'hatch', pitch: 3, speed: 1, detail: 0.4, density: 0.2, aux: 0 },
  glsl: `
// Ridged noise along one axis: sharp crests, rounded valleys, 0..1.
float crests(float x, float s, float oct) {
  float v = 0., a = 0.5, f = 1., n = 0.;
  for (int i = 0; i < 5; i++) {
    if (float(i) >= ceil(oct)) break;
    float c = 1. - abs(noise(vec2(x * f + s, s * 1.7 + float(i) * 5.3)));
    float wgt = a * clamp(oct - float(i), 0., 1.);
    v += wgt * c * c; n += wgt;
    f *= 2.13; a *= 0.5;
  }
  return v / n;
}
vec2 scene(vec2 p, float t) {
  float N = floor(mix(3., 7., uP.x) + 0.5);
  float oct = mix(1.5, 4.5, uP.y);
  float ol = max(LINE, CELL);
  float ink = 0.;
  bool hit = false;
  // Nearest range first: the first one that covers this point is the one seen.
  for (int i = 7; i >= 0; i--) {
    float fi = float(i);
    if (fi >= N) continue;
    float k = fi / (N - 1.);
    float sc = mix(1.9, 0.75, k);
    float x = (p.x + t * mix(0.006, 0.04, k)) * sc + fi * 17.3 + SEED2.x;
    float base = mix(0.12, -0.46, pow(k, 0.8)), amp = mix(0.14, 0.62, k);
    float c0 = crests(x, fi * 3.1 + SEED2.y, oct);
    float h = base + amp * (pow(c0, 1.6) - 0.3);
    float d = h - p.y;
    if (d < 0.) continue;
    // Lit from the left: slopes that rise to the right face the light and take less ink. Engraved in one
    // direction only (tone under 0.5), darkest under the crest and thinning into the mist below.
    // The faces just under the crest: lit where the profile rises to the right, in shadow where it falls.
    float e = 0.06 / sc;
    float slope = amp * (pow(crests(x + 0.06, fi * 3.1 + SEED2.y, oct), 1.6) - pow(crests(x - 0.06, fi * 3.1 + SEED2.y, oct), 1.6)) / (2. * e);
    float shade = mix(1., mix(0.4, 1., smoothstep(-0.5, 0.5, -slope)), exp(-d / mix(0.05, 0.12, k)));
    float mist = smoothstep(-0.2, 0.7, noise(vec2(p.x * sc * 0.5 + t * 0.03 + fi * 4.1, fi * 2.3 + SEED2.y)));
    float foot = exp(-d / mix(0.035, 0.11, k));
    float crest = mix(0.14, 0.47, pow(k, 0.9)) * shade;
    float tone = crest * mix(mix(0.04, 0.16, k) * mix(1., 0.3, mist), 1., foot);
    tone = max(tone, 0.49 * exp(-d / 0.007));
    // Reversed is night: the near ranges go dark and the mist behind them holds the light.
    if (uInvert > 0.5) tone = (1. - k) * 0.55 * mix(1., 0.45, foot) + band(d, 0.5 * ol) * 0.6 * (1. - 0.5 * k);
    ink = tone; hit = true;
    break;
  }
  if (!hit && uP.z > 0.5) {
    vec2 c = vec2(HALF.x * 0.42, 0.56);
    float R = 0.16;
    float r = length(p - c);
    ink = max(band(r - R, 0.5 * ol), r < R ? (uInvert > 0.5 ? 0.85 : 0.2) : 0.);
  }
  return vec2(ink, 0.);
}`,
}

export const facet: SceneDef = {
  id: 'facet', name: 'Facet', kind: 'object', cost: 'Medium', t0: 3,
  blurb: 'A round brilliant turning, every facet catching light.',
  lead: 'A cut stone with its table, crown and pavilion, turning slowly so each facet flashes as it meets the light. The edges are single hairlines; glints come and go around it.',
  params: { detail: 'Size in the frame', density: 'Fire in the facets' },
  defaults: { screen: 'bayer', pitch: 2, shape: 'square', speed: 1, detail: 0.5, density: 0.5 },
  glsl: `
// One face of a round brilliant as a half-space (outward normal, offset): table, 8 crown, 8 star, 8 pavilion,
// 8 lower girdle, 16 girdle.
vec4 facet(int i) {
  float a; vec3 n, q;
  if (i == 0) return vec4(0., 1., 0., 0.36);
  if (i < 9) { a = float(i - 1) * TAU / 8.; n = vec3(0.33 * cos(a), 0.43, 0.33 * sin(a)); q = vec3(cos(a), 0.03, sin(a)); }
  else if (i < 17) { a = (float(i - 9) + 0.5) * TAU / 8.; n = vec3(0.5 * cos(a), 0.36, 0.5 * sin(a)); q = vec3(cos(a), 0.03, sin(a)); }
  else if (i < 25) { a = float(i - 17) * TAU / 8.; n = vec3(0.86 * cos(a), -1., 0.86 * sin(a)); q = vec3(cos(a), -0.03, sin(a)); }
  else if (i < 33) { a = (float(i - 25) + 0.5) * TAU / 8.; n = vec3(1.05 * cos(a), -0.95, 1.05 * sin(a)); q = vec3(cos(a), -0.03, sin(a)); }
  else { a = (float(i - 33) + 0.25) * TAU / 16.; n = vec3(cos(a), 0., sin(a)); q = n * 1.012; }
  n = normalize(n);
  return vec4(n, dot(n, q));
}
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL);
  float S = mix(1.75, 1.15, uP.x);
  float pit = -0.24, yaw = t * 0.2 + SEED2.x;
  mat3 Rx = mat3(1., 0., 0., 0., cos(pit), sin(pit), 0., -sin(pit), cos(pit));
  mat3 Ry = mat3(cos(yaw), 0., -sin(yaw), 0., 1., 0., sin(yaw), 0., cos(yaw));
  mat3 M = Ry * Rx;
  vec3 ro = M * vec3(p * S + vec2(0., -0.22), 6.);
  vec3 rd = M * vec3(0., 0., -1.);
  float tn = -1e9, tf = 1e9;
  int face = -1;
  for (int i = 0; i < 49; i++) {
    vec4 P = facet(i);
    float dn = dot(P.xyz, rd), dist = P.w - dot(P.xyz, ro);
    if (abs(dn) < 1e-6) { if (dist < 0.) tf = -1e9; continue; }
    float tt = dist / dn;
    if (dn < 0.) { if (tt > tn) { tn = tt; face = i; } }
    else tf = min(tf, tt);
  }
  float plate = 1. - smoothstep(1.3, 1.36, length(p * S - vec2(0., -0.3)));
  if (face >= 0 && tn < tf) {
    vec3 x = ro + rd * tn;
    vec3 nf = facet(face).xyz;
    // Distance across this face to its nearest edge, for the hairline.
    float e = 1e9;
    for (int i = 0; i < 49; i++) {
      if (i == face) continue;
      vec4 P = facet(i);
      e = min(e, (P.w - dot(P.xyz, x)) / max(length(cross(nf, P.xyz)), 0.05));
    }
    vec3 L = M * normalize(vec3(-0.5, 0.75, 0.6));
    float lit = clamp(dot(nf, L), 0., 1.);
    float fire = 0.5 + 0.5 * sin(dot(nf, vec3(5.1, 9.7, 3.3)) * 2. + yaw * 3. + float(face) * 1.7);
    float tone = mix(1. - lit, fire, mix(0.25, 0.75, uP.y));
    tone = face == 0 ? tone * 0.25 + 0.02 : (face >= 17 && face < 33 ? 0.1 + 0.55 * tone : 0.04 + 0.5 * tone);
    tone = mix(tone, 1., 1. - smoothstep(0.3 * ol * S, 0.8 * ol * S, e));
    return vec2(uInvert > 0.5 ? 1. - 0.85 * tone : tone, plate);
  }
  // Glints round the stone: four-point stars that open and close.
  float ink = 0.;
  for (int g = 0; g < 3; g++) {
    float fg = float(g);
    vec2 gc = vec2(cos(fg * 2.4 + 0.6), sin(fg * 2.4 + 0.6)) * vec2(1.15, 0.8) / S + vec2(0., 0.12);
    float len = 0.12 * pow(max(sin(t * 0.9 + fg * 2.1), 0.), 6.);
    vec2 d = abs(p - gc);
    float arm = max(band(d.y, 0.5 * ol) * (1. - d.x / max(len, 1e-4)) * step(d.x, len),
                    band(d.x, 0.5 * ol) * (1. - d.y / max(len, 1e-4)) * step(d.y, len));
    ink = max(ink, arm);
  }
  return vec2(ink, plate);
}`,
}

export const rain: SceneDef = {
  id: 'rain', name: 'Rain', kind: 'field', cost: 'Light', t0: 7,
  blurb: 'Rain in three depths, rings where it lands.',
  lead: 'Rain falling at three depths, short and slow at the back, long and quick in front, leaning with a wind that gusts. Where it lands, rings open on the water and fade.',
  params: { detail: 'Amount of rain', density: 'Wind', aux: 'Splashes' },
  defaults: { screen: 'line', pitch: 1, speed: 1, detail: 0.5, density: 0.3, aux: 1 },
  glsl: `
// One depth of rain: a streak per column, falling along -y of q.
float drops(vec2 q, float t, float cols, float len, float speed, float s, float amount, float lw) {
  float cx = q.x * cols;
  float ci = floor(cx);
  float h1 = hash11(ci * 1.37 + s), h2 = hash11(ci * 7.13 + s * 3.1), h3 = hash11(ci * 3.91 + s * 1.7);
  if (h2 > amount) return 0.;
  float dx = (fract(cx) - 0.5 - (h1 - 0.5) * 0.6) / cols;
  float period = len * mix(3., 6., h3);
  float f = fract((q.y + t * speed * mix(0.85, 1.15, h1)) / period + h3 * 7.3) * period;
  return band(dx, lw) * step(f, len);
}
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL), lw = 0.5 * ol;
  float wind = mix(0., 0.42, uP.y) + 0.05 * sin(t * 0.37 + SEED2.x) + 0.025 * sin(t * 1.13);
  float amount = mix(0.2, 0.95, uP.x);
  float ink = drops(rot(-wind * 0.7) * p, t, 72., 0.05, 1.5, 1.1 + SEED2.x, amount, lw);
  ink = max(ink, drops(rot(-wind * 0.85) * p, t, 34., 0.12, 2.2, 7.3 + SEED2.y, amount * 0.85, lw));
  ink = max(ink, drops(rot(-wind) * p, t, 13., 0.3, 3.1, 3.9 + SEED2.x, amount * 0.7, lw));
  if (uP.z > 0.5) {
    // The water: rows of rings in perspective, rounder and wider apart toward the front.
    float top = -HALF.y + 0.42;
    float z = (top - p.y) / 0.42;
    if (z > 0. && z < 1.) {
      float rz = floor(z * 5.);
      float zc = (rz + 0.5) / 5.;
      float cw = mix(0.16, 0.42, zc), sq = mix(0.18, 0.4, zc);
      float xi = floor((p.x + rz * 0.37) / cw);
      vec2 hh = hash22(vec2(xi, rz) + SEED2);
      float T = mix(1.1, 2.4, hh.y);
      float a = fract(t / T + hh.x);
      vec2 c = vec2((xi + 0.25 + 0.5 * hh.x) * cw - rz * 0.37, top - zc * 0.42);
      float e = length((p - c) / vec2(1., sq));
      float R = a * cw * 0.42;
      ink = max(ink, band(e - R, lw) * step(a, 0.7));
      ink = max(ink, band(e - R * 0.55, lw) * step(0.18, a) * step(a, 0.55));
    }
  }
  return vec2(ink, 0.);
}`,
}

export const helix: SceneDef = {
  id: 'helix', name: 'Helix', kind: 'object', cost: 'Light', t0: 2,
  blurb: 'Two strands and their pairs, turning on a lean.',
  lead: 'A double helix leaning across the frame, its strands shaded as tubes and its base pairs meeting in the middle. It turns on its own axis; the far strand sinks back into the paper.',
  params: { detail: 'Turns in view', density: 'Pairs per turn' },
  defaults: { screen: 'stipple', pitch: 2, shape: 'round', speed: 1, detail: 0.5, density: 0.5 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL);
  vec2 q = rot(0.42) * p;
  float u = q.y, v = q.x;
  float R = 0.3;
  float K = mix(4., 9., uP.x);
  float nb = floor(mix(6., 13., uP.y) + 0.5);
  float spin = t * 0.55 + SEED2.x;
  float rt = 0.042 * (1. - smoothstep(0.7, 0.98, abs(u)));
  float best = -1e9, ink = 0.;
  for (int j = 0; j < 2; j++) {
    float ph = K * u + spin + float(j) * 2.25;
    float sv = R * cos(ph), sz = R * sin(ph);
    float sl = R * K * sin(ph);
    float d = abs(v - sv) / sqrt(1. + sl * sl);
    if (d < rt && sz > best) {
      float c = d / max(rt, 1e-4) * sign(v - sv);
      float depth = sz / R * 0.5 + 0.5;
      float tone = mix(0.32, 0.9, depth) * mix(0.75, 1.05, c * c);
      tone *= 1. - 0.55 * exp(-pow((c + 0.35) / 0.22, 2.));
      ink = tone; best = sz;
    }
  }
  // Base pairs: a rung from strand to strand, with a gap where the two bases meet.
  float du = TAU / K / nb;
  float um = floor(u / du + 0.5) * du;
  if (abs(um) < 0.9) {
    float ph1 = K * um + spin, ph2 = ph1 + 2.25;
    float v1 = R * cos(ph1), v2 = R * cos(ph2);
    float f = (v - v1) / (v2 - v1);
    if (f > 0. && f < 1. && abs(u - um) < max(0.011, 0.6 * ol) && abs(f - 0.5) > 0.05) {
      float z = mix(R * sin(ph1), R * sin(ph2), f);
      if (z > best) ink = mix(0.25, 0.75, z / R * 0.5 + 0.5) * (f < 0.5 ? 1. : 0.8);
    }
  }
  return vec2(ink, 0.);
}`,
}

export const strata: SceneDef = {
  id: 'strata', name: 'Strata', kind: 'field', cost: 'Light', t0: 0,
  blurb: 'Folded rock beds in a cutaway, under the grass.',
  lead: 'A cutaway through folded rock: beds of clay, shale, sand and pebbles, each with its own texture, broken by faults where one side has slipped. Grass grows along the surface and the sky above it is clear.',
  params: { detail: 'Beds per frame', density: 'Folding', aux: 'Ground and sky' },
  defaults: { screen: 'bayer', pitch: 2, shape: 'square', speed: 1, detail: 0.5, density: 0.5, aux: 1 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL), lw = 0.5 * ol;
  vec2 q = vec2(p.x + t * 0.015 + SEED2.x, p.y);
  float ground = 0.42 + 0.05 * noise(vec2(q.x * 1.3, 3.1)) + 0.015 * noise(vec2(q.x * 7., 1.3));
  if (uP.z > 0.5 && p.y > ground) {
    // Grass along the surface, one hairline a blade, leaning in the wind.
    float bx = q.x / 0.022;
    float bi = floor(bx);
    float lean = (hash11(bi * 3.1) - 0.5) * 0.9 + 0.25 * sin(t * 0.8 + bi * 0.3);
    float hgt = mix(0.012, 0.055, pow(hash11(bi * 1.7 + 4.), 2.)) * step(0.35, hash11(bi * 9.2));
    float yb = p.y - ground;
    return vec2(band((fract(bx) - 0.5) * 0.022 - lean * yb, lw) * step(yb, hgt), 0.);
  }
  float fold = mix(0.03, 0.3, uP.y) * (sin(q.x * 1.3) + 0.45 * sin(q.x * 2.9 + 1.7)) + 0.07 * fbm(q * 0.8 + SEED2, 2);
  // Faults every few units; each one drops the beds beyond it a little further.
  float fc = q.x - 0.45 * q.y;
  float slip = floor(fc / 3.1) * 0.16;
  float fd = abs(fc - floor(fc / 3.1 + 0.5) * 3.1) * 0.912;
  float F = mix(5., 13., uP.x);
  float Y = (q.y + fold + slip) * F;
  float v = Y + 0.35 * sin(Y * 0.83 + 1.3);
  float id = floor(v), f = fract(v);
  float h = hash11(id * 1.73 + SEED2.y);
  float tone;
  if (h < 0.18) tone = 0.05;
  else if (h < 0.36) tone = 0.2;
  else if (h < 0.5) tone = 0.4;
  else if (h < 0.66) {
    float sl = fract(f * 4.) - 0.5;
    tone = max(0.04, band(sl / (4. * F), lw));
  } else if (h < 0.82) {
    tone = step(0.86, hash12(floor(q / (CELL * 1.5)) + id)) * 0.9 + 0.04;
  } else {
    vec2 pc = vec2(q.x * F * 1.7, v);
    vec2 ci = floor(pc), cf = fract(pc) - 0.5;
    vec2 jh = hash22(ci + id * 3.1);
    float dd = length((cf - (jh - 0.5) * 0.24) * vec2(1.5, 1.)) - mix(0.2, 0.36, jh.x);
    tone = max(dd < 0. ? 0.14 : 0.03, band(dd / (F * 1.5), lw));
  }
  tone = max(tone, band(min(f, 1. - f) / F, lw));
  tone = max(tone, band(fd, 0.75 * ol));
  if (uP.z > 0.5) {
    float dg = ground - p.y;
    tone = max(tone, band(dg, lw));
    tone = max(tone, 0.42 * (1. - smoothstep(0., 0.05, dg)));
  }
  return vec2(tone, 0.);
}`,
}

export const seed: SceneDef = {
  id: 'seed', name: 'Seed', kind: 'object', cost: 'Light', t0: 5,
  blurb: 'A seed head in golden-angle spirals, growing.',
  lead: 'A sunflower head packed in golden-angle spirals, ringed by two layers of petals. New seeds are born at the centre and the rest drift outward along the spirals, so the head is always growing.',
  params: { detail: 'Seeds', density: 'Petal length', aux: 'Petals' },
  defaults: { screen: 'stipple', pitch: 2, shape: 'round', speed: 1, detail: 0.5, density: 0.5, aux: 1, fps: 24 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL);
  float N = floor(mix(160., 440., uP.x));
  float Rh = 0.6;
  float c = Rh / sqrt(N);
  // Seeds drift outward one place every few seconds; a whole place on, the head is itself turned by the golden angle.
  float s = t * 0.22;
  float sf = fract(s);
  vec2 q = rot(floor(s) * 2.39996323 + t * 0.04 + SEED2.x) * p;
  float r = length(q);
  float ink = 0.;
  if (r < Rh * 1.04) {
    float ne = (r / c) * (r / c) - sf;
    float W = 2. * sqrt(max(ne, 1.)) + 6.;
    float i0 = max(0., floor(ne - W));
    float best = 1e9, bi = 0.;
    for (int k = 0; k < 110; k++) {
      float i = i0 + float(k);
      if (i > ne + W || i >= N) break;
      float a = i * 2.39996323;
      float d = length(q - c * sqrt(i + sf) * vec2(cos(a), sin(a)));
      if (d < best) { best = d; bi = i; }
    }
    float age = bi + sf;
    // The oldest seeds shrink away under the petals as new ones are born at the centre.
    float rs = c * mix(0.4, 0.66, sqrt(age / N)) * smoothstep(N, N - 8., age);
    if (best < rs) ink = age < 12. ? 0.9 : mix(0.38, 0.95, smoothstep(0.35, 1., best / rs));
  }
  if (uP.z > 0.5 && ink == 0. && r > Rh * 0.94) {
    float len = Rh * mix(0.35, 0.85, uP.y);
    float th0 = atan(q.y, q.x);
    for (int ring = 0; ring < 2; ring++) {
      float fr = float(ring);
      float P = 21.;
      float th = th0 + fr * PI / P;
      float j = floor(th / (TAU / P) + 0.5);
      float da = th - j * TAU / P - 0.05 * sin(t * 0.7 + j * 1.3 + fr);
      float rho = (r - Rh * 0.94) / (len * (1. + 0.14 * fr));
      if (rho < 1.) {
        float w = 0.62 * (TAU / P) * sqrt(max(sin(PI * rho), 0.));
        if (abs(da) < w) {
          float edge = (w - abs(da)) * r;
          float tone = mix(0.08, 0.16, fr) + 0.35 * exp(-abs(da) * r / (0.6 * ol + 0.004));
          ink = max(tone, 1. - smoothstep(0.4 * ol, 1.1 * ol, edge));
          break;
        }
      }
    }
  }
  return vec2(ink, 0.);
}`,
}

export const ribbon: SceneDef = {
  id: 'ribbon', name: 'Ribbon', kind: 'field', cost: 'Light', t0: 6,
  blurb: 'A band of hairlines twisting through space.',
  lead: 'One ribbon drawn as parallel hairlines, sweeping across the frame and turning over on itself as it goes. Its far face keeps only every other line, so each twist reads in depth, and the lines gather where it turns edge-on.',
  params: { detail: 'Twists', density: 'Lines across the band' },
  defaults: { screen: 'line', pitch: 1, speed: 1, detail: 0.45, density: 0.35 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL), lw = 0.5 * ol;
  vec2 q = rot(-0.32) * p;
  float x = q.x;
  float N = 2. * floor(mix(7., 28., uP.y) + 0.5) + 1.;
  float yc = 0.34 * sin(0.8 * x + 0.21 * t + SEED2.x) + 0.1 * sin(1.9 * x - 0.15 * t + SEED2.y);
  float th = mix(0.8, 3.2, uP.x) * x + 0.32 * t + SEED2.y;
  float hw = 0.42 * (0.85 + 0.15 * sin(0.7 * x + 0.1 * t)) * cos(th);
  // Lines by fraction of the band's width; derivatives keep each one a pixel wide however foreshortened it is.
  float s = (q.y - yc) / (abs(hw) + 1e-4) * sign(hw);
  float u = (s + 1.) * 0.5 * (N - 1.);
  float wu = max(fwidth(u), 1e-4);
  float lines = band(abs(fract(u + 0.5) - 0.5) / wu * CELL, lw) * step(abs(s), 1.) * (1. - smoothstep(0.35, 0.75, wu));
  // The far face keeps every other line, so it recedes.
  lines *= mix(1., step(0.5, fract(floor(u + 0.5) * 0.5)), step(cos(th), 0.));
  float e1 = q.y - (yc + hw), e2 = q.y - (yc - hw);
  float edge = max(band(abs(e1) / max(fwidth(e1), 1e-5) * CELL, lw), band(abs(e2) / max(fwidth(e2), 1e-5) * CELL, lw));
  return vec2(max(lines, edge), 0.);
}`,
}

export const pendulum: SceneDef = {
  id: 'pendulum', name: 'Pendulum', kind: 'object', cost: 'Medium', t0: 3,
  blurb: 'A harmonograph trace, decaying inward.',
  lead: 'The drawing a pendulum harmonograph makes: one curve, traced again and again as the swing decays, each pass a little smaller and a little later. The phase drifts, so the figure seems to turn in space; the pen rides the outermost pass.',
  params: { detail: 'Frequency ratio', density: 'Passes', aux: 'Graticule' },
  defaults: { screen: 'line', pitch: 1, speed: 1, detail: 0, density: 0.5, aux: 0 },
  glsl: `
float cheb(float n, float x) { return cos(n * acos(clamp(x, -1., 1.))); }
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL), lw = 0.5 * ol;
  float ri = floor(uP.x * 5.99);
  vec2 ab = ri < 0.5 ? vec2(1., 1.) : ri < 1.5 ? vec2(1., 2.) : ri < 2.5 ? vec2(2., 3.) : ri < 3.5 ? vec2(3., 4.) : ri < 4.5 ? vec2(3., 5.) : vec2(4., 5.);
  float copies = floor(mix(4., 18., uP.y) + 0.5);
  float rose = ri < 0.5 ? 1. : 0.;
  float R = 0.8;
  float phi = t * 0.11 + SEED2.x;
  float ink = 0.;
  // x = cos(a s), y = cos(b s + φ) is the curve T_b(x)² + T_a(y)² − 2 T_b T_a cos aφ = sin² aφ, drawn by its
  // distance in cells; every pass is the same curve, smaller and later.
  for (int k = 0; k < 18; k++) {
    float fk = float(k);
    if (fk >= copies) break;
    float sc = R * pow(mix(0.87, 0.9, rose), fk);
    vec2 q = rot(fk * mix(0.05, 0.24, rose) + rose * t * 0.05) * p / sc;
    float al = mix(ab.x * (phi - fk * 0.11), 0.62 + 0.18 * sin(t * 0.13 + SEED2.y), rose);
    float Tb = cheb(ab.y, q.x), Ta = cheb(ab.x, q.y);
    float F = Tb * Tb + Ta * Ta - 2. * Tb * Ta * cos(al) - sin(al) * sin(al);
    float d = abs(F) / max(fwidth(F), 1e-5) * CELL;
    float inside = step(max(abs(q.x), abs(q.y)), 1.);
    ink = max(ink, band(d, lw) * inside);
  }
  float sp = t * 0.9;
  float al0 = mix(ab.x * phi, 0.62 + 0.18 * sin(t * 0.13 + SEED2.y), rose) / ab.x;
  vec2 pen = R * (rot(-rose * t * 0.05) * vec2(cos(ab.x * sp), cos(ab.y * sp + al0)));
  ink = max(ink, band(length(p - pen), 1.6 * ol));
  if (uP.z > 0.5) {
    float G = R * 1.1;
    vec2 a = abs(p);
    ink = max(ink, band(max(a.x, a.y) - G, lw));
    float tick = G * 0.1;
    float ax = band(p.y, lw) * step(a.x, G) * step(0.5, fract(p.x / tick * 2.));
    float ay = band(p.x, lw) * step(a.y, G) * step(0.5, fract(p.y / tick * 2.));
    float tx = band(abs(fract(p.x / tick + 0.5) - 0.5) * tick, lw) * step(a.y, 0.02) * step(a.x, G);
    float ty = band(abs(fract(p.y / tick + 0.5) - 0.5) * tick, lw) * step(a.x, 0.02) * step(a.y, G);
    ink = max(ink, max(max(ax, ay), max(tx, ty)));
  }
  return vec2(ink, 0.);
}`,
}

export const ripple: SceneDef = {
  id: 'ripple', name: 'Ripple', kind: 'field', cost: 'Light', t0: 6,
  blurb: 'Rings spreading on still water, seen from above.',
  lead: 'Still water from above. Drops land one after another and their rings spread, cross and pass through each other; only the faces of the waves that tilt away from the light print, so flat water stays paper.',
  params: { detail: 'Drops at once', density: 'Ring spacing' },
  defaults: { screen: 'halftone', pitch: 4, speed: 1, detail: 0.45, density: 0.5 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float n = floor(mix(2., 7., uP.x) + 0.5);
  float k = mix(46., 20., uP.y);
  vec2 g = vec2(0.);
  for (int j = 0; j < 7; j++) {
    float fj = float(j);
    if (fj >= n) break;
    float T = mix(6., 10., hash11(fj * 3.7 + uSeed));
    float ph = hash11(fj * 1.9 + uSeed * 2.3);
    float cyc = floor(t / T + ph);
    float age = (t / T + ph - cyc) * T;
    vec2 c = (hash22(vec2(fj * 7.1, cyc) + SEED2) - 0.5) * 2. * HALF * 0.85;
    vec2 dv = p - c;
    float d = length(dv) + 1e-4;
    float x = d - age * 0.19;
    float env = x < 0. ? exp(x * 3.5) : exp(-x * x * 900.);
    // A drop eases in as it lands and leaves its very centre clear, so no ring starts as a blot.
    env *= (1. - age / T) * (1. - age / T) / (1. + 3. * d) * smoothstep(0., 0.8, age) * smoothstep(0.01, 0.06, d);
    g += k * cos(k * x) * env * dv / d;
  }
  float s = dot(g, normalize(vec2(-0.6, 0.8)));
  return vec2(clamp(s * 0.09, 0., 1.), 0.);
}`,
}

export const lens: SceneDef = {
  id: 'lens', name: 'Lens', kind: 'object', cost: 'Light', t0: 8,
  blurb: 'A glass sphere bending the grid beneath it.',
  lead: 'A glass sphere drifting over a hairline grid. Through it the grid swells, bends and turns upside down, as it would through a real ball lens; the shadow beneath is hatched, with a bright point where the glass gathers the light.',
  params: { detail: 'Grid', density: 'Refraction', aux: 'Shadow' },
  defaults: { screen: 'line', pitch: 1, speed: 1, detail: 0.5, density: 0.5, aux: 1 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL), lw = 0.5 * ol;
  float g = mix(0.13, 0.05, uP.x);
  float ior = mix(1.25, 1.75, uP.y);
  float R = 0.5;
  vec2 c = vec2(0.24 * sin(t * 0.09 + SEED2.x), 0.1 * sin(t * 0.13 + SEED2.y));
  vec2 dp = p - c;
  float r = length(dp);
  // Where this point sees the grid: straight down outside the glass, through both faces of the sphere inside it.
  vec2 G = p;
  if (r < R) {
    vec3 P1 = vec3(dp, sqrt(R * R - r * r));
    vec3 d1 = refract(vec3(0., 0., -1.), P1 / R, 1. / ior);
    vec3 P2 = P1 - 2. * dot(P1, d1) * d1;
    vec3 d2 = refract(d1, -P2 / R, ior);
    if (dot(d2, d2) < 1e-6) d2 = reflect(d1, -P2 / R);
    G = c + P2.xy + d2.xy * (-0.9 - P2.z) / min(d2.z, -0.05);
  }
  // The grid, one pixel wide whatever the glass does to it, fading where it is squeezed to grey.
  vec2 u = (G + vec2(t * 0.012, t * 0.006)) / g;
  vec2 wu = max(fwidth(u), vec2(1e-4));
  vec2 a = abs(fract(u - 0.5) - 0.5) / wu * CELL;
  float ink = max(band(a.x, lw), band(a.y, lw)) * (1. - smoothstep(0.3, 0.6, max(wu.x, wu.y)));
  if (r < R) {
    // A window of light up and to the left, and the glass's thickness as a crescent opposite it.
    vec2 hp = rot(-0.6) * (dp - vec2(-0.2, 0.21));
    ink *= smoothstep(0.85, 1., length(hp / vec2(0.1, 0.055)));
    ink = max(ink, band(r - (R - 0.016), lw) * smoothstep(0.25, 0.7, dot(dp / max(r, 1e-4), vec2(0.707, -0.707))));
  } else if (uP.z > 0.5) {
    // The shadow on the grid: hatched, except where the sphere focuses the light.
    float sr = length((p - c - vec2(0.22, -0.26)) / vec2(1.12, 0.86)) / R;
    float h = abs(fract((p.x + p.y) / 0.03) - 0.5) * 0.0212;
    ink = max(ink, band(h, lw) * smoothstep(0.16, 0.45, sr) * (1. - smoothstep(0.9, 1., sr)));
  }
  return vec2(max(ink, band(r - R, lw)), 0.);
}`,
}

export const aura: SceneDef = {
  id: 'aura', name: 'Aura', kind: 'field', cost: 'Light', t0: 12,
  blurb: 'Orbs of light on a grainy gradient.',
  lead: 'Orbs in soft light, shaded in a fine grain from their lit shoulder to their shadowed rim, each wrapped in a glow that thins into the paper. The smaller ones drift in front of the larger; reversed, they glow out of the ink.',
  params: { detail: 'Orbs', density: 'Glow', aux: 'Outlines' },
  defaults: { screen: 'stipple', pitch: 2, shape: 'round', speed: 1, detail: 0.4, density: 0.5, aux: 0 },
  glsl: `
vec2 scene(vec2 p, float t) {
  float ol = max(LINE, CELL);
  float n = floor(mix(2., 5., uP.x) + 0.5);
  vec3 L = normalize(vec3(-0.55, 0.6, 0.62));
  float ink = 0., glow = 0., edge = 0.;
  // Back to front, largest first: the nearest orb covering a point is the one seen.
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    if (fi >= n) break;
    vec2 h = hash22(vec2(fi * 3.1, 7.7) + SEED2);
    float R = mix(0.62, 0.22, fi / max(n - 1., 1.)) * mix(0.85, 1.15, h.y);
    vec2 c = (h - 0.5) * vec2(HALF.x * 1.5, 1.3) + 0.12 * vec2(sin(t * (0.05 + 0.03 * h.x) + fi * 2.), cos(t * (0.04 + 0.03 * h.y) + fi * 1.3));
    vec2 d = (p - c) / R;
    float r = length(d);
    glow += 0.35 * exp(-max(r - 1., 0.) * mix(10., 3., uP.y));
    if (r < 1.) {
      float dif = max(dot(vec3(d, sqrt(1. - r * r)), L), 0.);
      ink = 0.04 + 0.52 * pow(1. - dif, 1.6);
      glow = 0.;
    }
    edge = max(edge, band((r - 1.) * R, 0.5 * ol));
  }
  float tone = ink > 0. ? ink : min(glow, 0.3);
  if (uP.z > 0.5) tone = max(tone, edge);
  return vec2(tone, 0.);
}`,
}
export const MORE_SCENES = { range, facet, rain, helix, strata, seed, ribbon, pendulum, ripple, lens, aura }
