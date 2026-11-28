// Shader sources for the illustration engine. Two passes: a scene writes a tone field (ink 0..1 in red, plate
// mask in green) on a grid of tone cells; the print pass turns that tone into 1-bit ink at device pixels.

/** One triangle that covers the viewport; no buffers needed. */
export const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

/** Uniforms, hashes and noise every scene can use. Scenes define `vec2 scene(vec2 p, float t)`. */
export const COMMON = `#version 300 es
precision highp float;
#define PI 3.14159265
#define TAU 6.28318531
uniform vec2 uSize;    // device px
uniform vec2 uGrid;    // tone cells
uniform float uCell;   // device px per tone cell
uniform vec3 uView;    // zoom, x, y
uniform float uTime;
uniform float uSeed;
uniform vec4 uP;       // detail, density, scene-specific, scene-specific
uniform float uInvert;
uniform float uLineW;  // hairline in device px
out vec4 outTone;

float CELL;            // one tone cell in scene units
float LINE;            // one hairline in scene units
vec2 HALF;             // half the frame in scene units
vec2 SEED2;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float hash11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float hash13(vec3 p3) { p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }

// Gradient noise, roughly -1..1.
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6. - 15.) + 10.);
  float a = dot(hash22(i) * 2. - 1., f);
  float b = dot(hash22(i + vec2(1, 0)) * 2. - 1., f - vec2(1, 0));
  float c = dot(hash22(i + vec2(0, 1)) * 2. - 1., f - vec2(0, 1));
  float d = dot(hash22(i + vec2(1, 1)) * 2. - 1., f - vec2(1, 1));
  return 1.4 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
// Value noise with analytic derivatives (x: value -1..1, yz: gradient).
vec3 noised(vec2 x) {
  vec2 i = floor(x), f = fract(x);
  vec2 u = f * f * f * (f * (f * 6. - 15.) + 10.);
  vec2 du = 30. * f * f * (f * (f - 2.) + 1.);
  float a = hash12(i), b = hash12(i + vec2(1, 0)), c = hash12(i + vec2(0, 1)), d = hash12(i + vec2(1, 1));
  float k1 = b - a, k2 = c - a, k4 = a - b - c + d;
  return vec3(-1. + 2. * (a + k1 * u.x + k2 * u.y + k4 * u.x * u.y), 2. * du * vec2(k1 + k4 * u.y, k2 + k4 * u.x));
}
float noise3(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y), f.z) * 2. - 1.;
}
const mat2 OCT = mat2(1.6, 1.2, -1.2, 1.6);
float fbm(vec2 p, int o) {
  float s = 0., a = 0.5;
  for (int i = 0; i < 8; i++) { if (i >= o) break; s += a * noise(p); p = OCT * p + 17.1; a *= 0.5; }
  return s;
}
float fbm3(vec3 p, int o) {
  float s = 0., a = 0.5;
  for (int i = 0; i < 7; i++) { if (i >= o) break; s += a * noise3(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return s;
}
/** Coverage of a band of half-width w around distance d, antialiased over one cell. */
float band(float d, float w) { return 1. - smoothstep(w - 0.5 * CELL, w + 0.5 * CELL, abs(d)); }
`

/** Appended after the scene: maps the cell to scene coordinates (short side spans -1..1) and calls it. */
export const SCENE_MAIN = `
void main() {
  vec2 cell = vec2(gl_FragCoord.x, uGrid.y - gl_FragCoord.y);
  vec2 dev = cell * uCell;
  float s = 0.5 * min(uSize.x, uSize.y);
  float z = max(uView.x, 0.05);
  vec2 p = vec2(dev.x - 0.5 * uSize.x, 0.5 * uSize.y - dev.y) / s;
  p = p / z - uView.yz;
  CELL = uCell / (s * z);
  LINE = uLineW / (s * z);
  HALF = 0.5 * uSize / (s * z);
  SEED2 = vec2(hash11(uSeed * 1.37 + 0.11), hash11(uSeed * 2.71 + 0.53)) * 97.;
  vec2 r = scene(p, uTime);
  outTone = vec4(clamp(r, 0., 1.), 0., 1.);
}`

/** The print pass: tone in, ink out. Screens: 0 Bayer, 1 stipple, 2 halftone, 3 hatch, 4 line, 5 tone. */
export const PRINT = `#version 300 es
precision highp float;
uniform sampler2D uTone;
uniform sampler2D uBlue;
uniform vec2 uTex;      // allocated tone texture size
uniform vec2 uGrid;     // tone cells in use
uniform vec2 uSize;     // device px
uniform float uCell;    // device px per tone cell
uniform float uDot;     // device px per Bayer or stipple dot; a hairline otherwise
uniform float uPitch;   // device px per screen period
uniform float uDpr;     // device px per css px, whole
uniform int uScreen;
uniform int uShape;     // 0 square, 1 pixel (with a gap), 2 round
uniform vec4 uInk;      // premultiplied
uniform vec4 uPaper;
uniform vec4 uPlate;
uniform float uPlateOn;
uniform vec2 uLevels;   // contrast, level
uniform vec2 uFade;     // mode, amount
uniform float uReveal;  // 0..1, 1 = fully printed
uniform vec2 uShift;    // screen offset in cells, per seed
out vec4 o;

vec2 texel(vec2 dev) { vec2 c = dev / uCell; return vec2(c.x, uGrid.y - c.y); }
vec4 toneAt(vec2 dev) { return texture(uTone, clamp(texel(dev), vec2(0.5), uGrid - 0.5) / uTex); }

float adjust(float t) {
  if (t < 0.004) return 0.;
  t = clamp(t + uLevels.y, 0., 1.);
  return clamp((t - 0.5) * (1. + uLevels.x) + 0.5, 0., 1.);
}
float fade(vec2 dev) {
  vec2 uv = dev / uSize;
  int m = int(uFade.x);
  float a = uFade.y;
  float asp = uSize.x / uSize.y;
  if (m == 1) return smoothstep(a - 0.25, a + 0.25, uv.x);
  if (m == 2) return smoothstep(a - 0.25, a + 0.25, 1. - uv.x);
  if (m == 3) return smoothstep(a - 0.25, a + 0.25, uv.y);
  if (m == 4) return smoothstep(a - 0.25, a + 0.25, 1. - uv.y);
  if (m == 5) { float r = length((uv - 0.5) * 2.); return smoothstep(a * 0.9, a * 0.9 + 0.45, r); }
  if (m == 6) { vec2 d = min(uv, 1. - uv) * vec2(asp, 1.); return smoothstep(0., 0.05 + a * 0.4, min(d.x, d.y)); }
  return 1.;
}
float bayer(vec2 c) {
  int x = int(mod(c.x, 8.)), y = int(mod(c.y, 8.));
  int xy = x ^ y;
  int v = ((xy & 1) << 5) | ((x & 1) << 4) | ((xy & 2) << 2) | ((x & 2) << 1) | ((xy & 4) >> 1) | ((x & 4) >> 2);
  return (float(v) + 0.5) / 64.;
}
float blue(vec2 c) { return texelFetch(uBlue, ivec2(mod(c, 64.)), 0).r + 0.5 / 256.; }
float rank8(float k) {
  int i = int(mod(k, 8.));
  float r = i == 0 ? 0. : i == 1 ? 4. : i == 2 ? 2. : i == 3 ? 6. : i == 4 ? 1. : i == 5 ? 5. : i == 6 ? 3. : 7.;
  return (r + 0.5) / 8.;
}
float dotShape(vec2 f) {
  if (uShape == 0 || uDot < 3.) return 1.;
  vec2 px = f * uDot;
  if (uShape == 1) { float g = max(1., floor(uDot * 0.25 + 0.5)); return (px.x < uDot - g && px.y < uDot - g) ? 1. : 0.; }
  float r = uDot * 0.44;
  return clamp(r - length(px - 0.5 * uDot) + 0.5, 0., 1.);
}
float halftone(vec2 dev) {
  float H = uPitch;
  const float c = 0.70710678;
  mat2 R = mat2(c, c, -c, c);
  vec2 q = R * dev / H;
  // Dots never reach past 0.74 of a period, so only the four centres around the nearest lattice corner can cover q.
  vec2 b = floor(q - 0.5);
  float cov = 0.;
  for (int j = 0; j <= 1; j++) for (int i = 0; i <= 1; i++) {
    vec2 cc = b + vec2(i, j) + 0.5;
    vec2 cd = transpose(R) * cc * H;
    float t = adjust(toneAt(cd).r) * fade(cd);
    if (t < 0.004) continue;
    float r = t < 0.785 ? sqrt(t / 3.14159265) : mix(0.5, 0.74, (t - 0.785) / 0.215);
    cov = max(cov, clamp((r - length(q - cc)) * H + 0.5, 0., 1.));
  }
  return cov;
}
float hatch(vec2 dev, float t) {
  vec2 q = floor(dev / uDpr);
  float P = max(2., floor(uPitch / uDpr + 0.5));
  float a = q.x + q.y, b = q.x - q.y + 8192.;
  float cov = 0.;
  if (mod(a, P) < 0.5 && t * 2. > rank8(floor(a / P))) cov = 1.;
  if (mod(b, P) < 0.5 && t * 2. - 1. > rank8(floor(b / P) + 3.)) cov = 1.;
  return cov;
}

void main() {
  vec2 dev = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec4 lin = toneAt(dev);
  float cov = 0.;
  if (uScreen <= 1) {
    vec2 cell = floor(dev / uDot);
    vec2 cc = (cell + 0.5) * uDot;
    float t = adjust(toneAt(cc).r) * fade(cc);
    float th = uScreen == 0 ? bayer(cell + uShift) : blue(cell + uShift);
    if (t > th) cov = dotShape(fract(dev / uDot));
  } else if (uScreen == 2) {
    cov = halftone(dev);
  } else if (uScreen == 3) {
    cov = hatch(dev, adjust(lin.r) * fade(dev));
  } else if (uScreen == 4) {
    float t = adjust(lin.r) * fade(dev);
    float w = max(fwidth(t), 1e-3);
    cov = smoothstep(0.5 - w, 0.5 + w, t);
  } else {
    cov = adjust(lin.r) * fade(dev);
  }
  if (uReveal < 1.) {
    vec2 rc = floor(dev / max(uDot, uDpr * 2.));
    float gate = uReveal * 1.35 - (dev.y / uSize.y) * 0.35;
    cov *= step(blue(rc + vec2(23., 41.)), gate);
  }
  vec4 bg = uPaper;
  if (uPlateOn > 0.5) {
    float pw = max(fwidth(lin.g), 1e-3);
    float pm = smoothstep(0.5 - pw, 0.5 + pw, lin.g);
    bg = uPlate * pm + bg * (1. - uPlate.a * pm);
  }
  o = uInk * cov + bg * (1. - uInk.a * cov);
}`
