/**
 * PERSPECTIVE CANVAS — morphing dot formations.
 *
 * position = STRUCTURES target, aPosB = RIPPLES, aPosC = CONSTELLATION.
 * Each formation animates in its own space, then they are blended by uMix
 * (a smoothed one-hot vector), so switching modes morphs every particle.
 */

export const perspectiveVertex = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
uniform float uRot;
uniform float uHover;
uniform vec3 uMix;
uniform vec3 uMouse;

attribute vec3 aPosB;
attribute vec3 aPosC;
attribute float aRand;
attribute float aExtra; // 1 = hidden in STRUCTURES mode

varying float vHeat;
varying float vAlpha;

vec3 rotY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
}

void main() {
  float t = uTime;

  // --- STRUCTURES: topographic sine/cosine wave
  vec3 a = position;
  a.y = sin(a.x * 2.3 + t * 0.9) * cos(a.z * 2.3 + t * 0.72) * 0.2;

  // --- RIPPLES: radial pulse travelling outward
  vec3 b = aPosB;
  float r = length(b.xz);
  b.y = sin(r * 9.0 - t * 2.1) * 0.075 * exp(-r * 0.8);
  b.xz *= 1.0 + 0.014 * sin(t * 1.5 - r * 6.0);

  // --- CONSTELLATION: slow orbit + breathing
  vec3 c = rotY(aPosC, uRot);
  c *= 1.0 + 0.015 * sin(t * 0.9 + aRand * 6.2831);

  vec3 p = a * uMix.x + b * uMix.y + c * uMix.z;

  // --- Pointer: elevate + brighten nearby dots
  float d = distance(p.xz, uMouse.xz);
  float infl = exp(-d * d * 6.5) * uHover;
  float planar = uMix.x + uMix.y;
  p.y += infl * 0.3 * planar;
  p += normalize(p + vec3(1e-4)) * infl * 0.16 * uMix.z;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  // Warm luminous core for ripples
  float core = uMix.y * (1.0 - smoothstep(0.0, 0.55, r));
  vHeat = clamp(infl * 1.25 + core, 0.0, 1.0);

  float sizeBoost = 1.0 + infl * 1.1 + core * 0.9;
  gl_PointSize = uSize * uPixelRatio * sizeBoost * (4.1 / -mv.z);

  // Brightness cues: wave crests, ring proximity to core, sphere front face
  float crest = clamp(a.y * 3.2 + 0.55, 0.0, 1.0);
  float ringFade = 1.0 - smoothstep(0.2, 1.6, r);
  float front = clamp((c.z + 1.0) * 0.5, 0.25, 1.0);
  vAlpha = (0.44 + 0.46 * crest) * uMix.x
         + (0.28 + 0.6 * ringFade) * uMix.y
         + (0.22 + 0.62 * front) * uMix.z;
  // Rings/sphere use ~2× the particles; extras vanish into the lattice.
  vAlpha *= 1.0 - aExtra * uMix.x;
  // Denser formations get slightly smaller, dimmer dots
  gl_PointSize *= 1.0 - 0.18 * (uMix.y + uMix.z);
}
`;

export const perspectiveFragment = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uAccent;
uniform vec3 uGold;

varying float vHeat;
varying float vAlpha;

void main() {
  vec2 cc = gl_PointCoord - 0.5;
  float d = length(cc);
  float mask = 1.0 - smoothstep(0.34, 0.5, d);
  if (mask < 0.01) discard;

  vec3 warm = mix(uAccent, uGold, vHeat * vHeat);
  vec3 col = mix(uBase, warm, vHeat);
  float alpha = mask * clamp(vAlpha + vHeat * 0.55, 0.0, 1.0);
  gl_FragColor = vec4(col, alpha);
}
`;
