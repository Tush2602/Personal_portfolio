/**
 * Round to 2 decimals. Math.sin/cos can differ in the last bit between Node
 * (server render) and the browser, which breaks hydration — rounding makes
 * server and client output identical.
 */
export const r2 = (n: number) => Math.round(n * 100) / 100;

/** Deterministic PRNG so SVG previews render identically on server and client. */
export function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth-ish random walk → SVG polyline points string. */
export function walk(seed: number, n: number, x0: number, x1: number, yMid: number, amp: number, vol = 0.18): string {
  const rnd = seeded(seed);
  let v = 0;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    v += (rnd() - 0.5) * vol;
    v *= 0.94;
    const x = x0 + ((x1 - x0) * i) / (n - 1);
    const y = yMid + Math.sin(i / 6 + seed) * amp * 0.35 + v * amp;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export const C = {
  bg: "#0B0B0B",
  panel: "#101010",
  line: "rgba(255,255,255,0.09)",
  lineMid: "rgba(255,255,255,0.16)",
  text: "#F4F3EE",
  body: "#9A9890",
  muted: "#5C5B57",
  accent: "#E85D2A",
  gold: "#F59E0B",
} as const;

export const MONO = "var(--font-mono), ui-monospace, monospace";
