/**
 * Particle formations for PerspectiveCanvas. Every formation returns exactly
 * PARTICLE_COUNT points so the shader can morph between them per-vertex.
 * World: y is up; the plane formations lie in XZ.
 */

export const GRID = 30;
export const GRID_COUNT = GRID * GRID; // 900 visible lattice dots
/**
 * Total particles. Rings and the sphere need ~2× the lattice density to read
 * crisply, so extra particles exist that are hidden in STRUCTURES mode.
 */
export const PARTICLE_COUNT = GRID_COUNT * 2; // 1800

/**
 * Mode 1 — STRUCTURES: 30×30 lattice (height wave is computed in the shader).
 * Particles beyond GRID_COUNT stack onto lattice points and are flagged as
 * extras (`extraFlags`) so the shader hides them in this mode.
 */
export function structuresFormation(span = 2.2): Float32Array {
  const out = new Float32Array(PARTICLE_COUNT * 3);
  for (let n = 0; n < PARTICLE_COUNT; n++) {
    const g = n % GRID_COUNT;
    const x = g % GRID;
    const z = Math.floor(g / GRID);
    out[n * 3] = (x / (GRID - 1) - 0.5) * span;
    out[n * 3 + 1] = 0;
    out[n * 3 + 2] = (z / (GRID - 1) - 0.5) * span;
  }
  return out;
}

/** 1 for particles that are hidden in STRUCTURES mode, 0 for lattice dots. */
export function extraFlags(): Float32Array {
  const out = new Float32Array(PARTICLE_COUNT);
  for (let n = GRID_COUNT; n < PARTICLE_COUNT; n++) out[n] = 1;
  return out;
}

/** Mode 2 — RIPPLES: ~19 concentric rings + dense luminous core. */
export function ripplesFormation(rings = 19, maxRadius = 1.42, coreCount = 70): Float32Array {
  const out = new Float32Array(PARTICLE_COUNT * 3);
  let i = 0;

  // Core: small disc (golden-angle spiral for even coverage)
  for (let k = 0; k < coreCount; k++) {
    const r = Math.sqrt((k + 0.5) / coreCount) * 0.09;
    const a = k * 2.39996;
    out[i++] = Math.cos(a) * r;
    out[i++] = 0;
    out[i++] = Math.sin(a) * r;
  }

  // Rings: dots per ring ∝ radius so spacing stays even
  const remaining = PARTICLE_COUNT - coreCount;
  const radii = Array.from({ length: rings }, (_, r) => 0.16 + (r / (rings - 1)) * (maxRadius - 0.16));
  const total = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.floor((r / total) * remaining));
  counts[counts.length - 1] += remaining - counts.reduce((a, b) => a + b, 0);

  radii.forEach((r, ri) => {
    const n = counts[ri];
    const offset = ri * 0.37;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + offset;
      out[i++] = Math.cos(a) * r;
      out[i++] = 0;
      out[i++] = Math.sin(a) * r;
    }
  });
  return out;
}

/** Mode 3 — CONSTELLATION: Fibonacci sphere lattice + 3 tilted orbital rings. */
export function constellationFormation(radius = 0.78): Float32Array {
  const out = new Float32Array(PARTICLE_COUNT * 3);
  const sphereCount = Math.round(PARTICLE_COUNT * 0.68);
  const golden = Math.PI * (3 - Math.sqrt(5));
  let i = 0;

  for (let k = 0; k < sphereCount; k++) {
    const y = 1 - (k / (sphereCount - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * k;
    out[i++] = Math.cos(theta) * r * radius;
    out[i++] = y * radius;
    out[i++] = Math.sin(theta) * r * radius;
  }

  const orbits = [
    { r: radius * 1.32, tiltX: 0.32, tiltZ: 0.12 },
    { r: radius * 1.5, tiltX: -0.55, tiltZ: 0.38 },
    { r: radius * 1.66, tiltX: 1.05, tiltZ: -0.22 },
  ];
  const left = PARTICLE_COUNT - sphereCount;
  const per = Math.floor(left / orbits.length);
  orbits.forEach((o, oi) => {
    const n = oi === orbits.length - 1 ? left - per * (orbits.length - 1) : per;
    const cx = Math.cos(o.tiltX), sx = Math.sin(o.tiltX);
    const cz = Math.cos(o.tiltZ), sz = Math.sin(o.tiltZ);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      let x = Math.cos(a) * o.r;
      let y = 0;
      let z = Math.sin(a) * o.r;
      // rotate about X
      const y1 = y * cx - z * sx;
      const z1 = y * sx + z * cx;
      y = y1;
      z = z1;
      // rotate about Z
      const x2 = x * cz - y * sz;
      const y2 = x * sz + y * cz;
      x = x2;
      y = y2;
      out[i++] = x;
      out[i++] = y;
      out[i++] = z;
    }
  });
  return out;
}

/**
 * Line segments linking each of the first `nodes` sphere points (sampled
 * evenly) to its `k` nearest neighbours — the "interconnected" network.
 */
export function constellationLinks(positions: Float32Array, nodes = 180, k = 2): Float32Array {
  const sphereCount = Math.round(PARTICLE_COUNT * 0.68);
  const step = Math.max(1, Math.floor(sphereCount / nodes));
  const idx: number[] = [];
  for (let n = 0; n < sphereCount && idx.length < nodes; n += step) idx.push(n);

  const seen = new Set<string>();
  const segs: number[] = [];
  for (const a of idx) {
    const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
    const dists = idx
      .filter((b) => b !== a)
      .map((b) => {
        const dx = positions[b * 3] - ax, dy = positions[b * 3 + 1] - ay, dz = positions[b * 3 + 2] - az;
        return { b, d: dx * dx + dy * dy + dz * dz };
      })
      .sort((p, q) => p.d - q.d)
      .slice(0, k);
    for (const { b } of dists) {
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (seen.has(key)) continue;
      seen.add(key);
      segs.push(ax, ay, az, positions[b * 3], positions[b * 3 + 1], positions[b * 3 + 2]);
    }
  }
  return new Float32Array(segs);
}
