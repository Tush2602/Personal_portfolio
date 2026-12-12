/**
 * HERO PORTRAIT — halftone scroll-dispersion shaders.
 *
 * Each point is one halftone cell of the portrait. Dot size follows texture
 * luminance. As uProgress goes 0 → 1 points lift up/out with trigonometric
 * turbulence, warm toward amber/gold, and fade.
 */

export const portraitVertex = /* glsl */ `
uniform sampler2D uTex;
uniform float uProgress;
uniform float uTime;
uniform float uPointSize;
uniform float uPixelRatio;
uniform vec2 uUvScale;
uniform vec2 uUvOffset;
uniform float uKeepColor; // 1 = generated silhouette (keeps amber rim), 0 = photo → grayscale

attribute vec2 aUv;
attribute float aRand;

varying vec3 vColor;
varying float vAlpha;
varying float vHeat;

void main() {
  vec2 uv = aUv * uUvScale + uUvOffset;
  vec4 tex = texture2D(uTex, uv);
  float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114)) * tex.a;

  // Soft fade toward the chest so the cutout melts into the background.
  lum *= smoothstep(0.02, 0.2, aUv.y);

  // Staggered start: upper rows and random cells leave first.
  float delay = (1.0 - aUv.y) * 0.22 + aRand * 0.18;
  float t = smoothstep(delay, delay + 0.6, uProgress);
  float te = t * t * (3.0 - 2.0 * t);

  vec3 pos = position;

  // Trigonometric turbulence field
  float ph = aRand * 6.2831;
  vec3 turb = vec3(
    sin(aUv.y * 11.0 + uTime * 0.7 + ph),
    cos(aUv.x * 9.0 + uTime * 0.55 + ph * 0.5),
    sin((aUv.x + aUv.y) * 7.0 + uTime * 0.45 + ph)
  );

  pos.y += te * (0.45 + aRand * 0.9) + turb.y * 0.05 * te;
  pos.x += te * ((aUv.x - 0.5) * 0.9 + turb.x * 0.16);
  pos.z += te * turb.z * 0.4;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);

  float size = uPointSize * (0.18 + pow(lum, 0.8) * 0.95);
  size *= 1.0 + te * 0.5;
  gl_PointSize = max(size, 0.0) * uPixelRatio;

  // Highlights (bright cells) heat toward amber/gold as they disperse.
  vHeat = te * smoothstep(0.15, 0.75, lum);
  float rawLum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
  vColor = mix(vec3(rawLum), tex.rgb, uKeepColor);

  float appear = smoothstep(0.0, 0.16, uProgress);   // cross-fade in over static image
  float leave = 1.0 - smoothstep(0.55, 1.0, uProgress); // fade as hero exits
  vAlpha = appear * leave * smoothstep(0.03, 0.12, lum) * (1.0 - te * 0.35);
}
`;

export const portraitFragment = /* glsl */ `
uniform vec3 uAccent;
uniform vec3 uGold;
uniform vec3 uIvory;

varying vec3 vColor;
varying float vAlpha;
varying float vHeat;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float mask = 1.0 - smoothstep(0.38, 0.5, d);
  if (mask * vAlpha < 0.01) discard;

  // Warm-ivory tint keeps the halftone editorial instead of pure grey.
  vec3 base = vColor * mix(vec3(1.0), uIvory, 0.35);
  vec3 warm = mix(uAccent, uGold, clamp(vHeat * 1.3, 0.0, 1.0));
  vec3 col = mix(base, warm, clamp(vHeat * 1.6, 0.0, 0.9));

  gl_FragColor = vec4(col, mask * vAlpha);
}
`;
