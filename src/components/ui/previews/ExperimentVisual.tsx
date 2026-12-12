import type { ExperimentVisual as Kind } from "@/data/experiments";
import { C, MONO, r2, seeded, walk } from "./seeded";

const svgProps = {
  viewBox: "0 0 640 360",
  preserveAspectRatio: "xMidYMid slice",
  "aria-hidden": true,
  style: { width: "100%", height: "100%", display: "block" },
};

/** Minimal dark artwork headers for experiment cards (illustrative only). */
export function ExperimentVisual({ kind }: { kind: Kind }) {
  return (
    <svg {...svgProps}>
      <rect width={640} height={360} fill={C.bg} />
      {render(kind)}
    </svg>
  );
}

function render(kind: Kind) {
  switch (kind) {
    case "text": {
      const rnd = seeded(3);
      return Array.from({ length: 9 }).map((_, i) => {
        const w = 180 + rnd() * 300;
        const flag = i === 2 || i === 6;
        return (
          <g key={i}>
            <rect x={60} y={58 + i * 28} width={w} height={8} fill={flag ? C.accent : "rgba(244,243,238,0.14)"} />
            <text x={560} y={66 + i * 28} fill={flag ? C.accent : C.muted} fontFamily={MONO} fontSize={10} textAnchor="end">
              {flag ? "FLAG" : "OK"}
            </text>
          </g>
        );
      });
    }
    case "clusters": {
      const rnd = seeded(9);
      const centers: [number, number, string][] = [
        [200, 140, C.text],
        [420, 120, C.accent],
        [330, 250, C.body],
      ];
      return centers.flatMap(([cx, cy, col], k) =>
        Array.from({ length: 46 }).map((_, i) => {
          const a = rnd() * Math.PI * 2;
          const r = Math.sqrt(rnd()) * 62;
          return <circle key={`${k}-${i}`} cx={r2(cx + Math.cos(a) * r)} cy={r2(cy + Math.sin(a) * r * 0.8)} r={2.6} fill={col} opacity={0.75} />;
        }),
      );
    }
    case "regression": {
      const rnd = seeded(17);
      return (
        <>
          {Array.from({ length: 60 }).map((_, i) => {
            const x = 70 + rnd() * 500;
            const y = 300 - (x - 70) * 0.42 + (rnd() - 0.5) * 70;
            return <circle key={i} cx={r2(x)} cy={r2(y)} r={2.6} fill={C.body} opacity={0.8} />;
          })}
          <line x1={70} y1={300} x2={570} y2={90} stroke={C.accent} strokeWidth={1.6} />
        </>
      );
    }
    case "forecast":
      return (
        <>
          <polyline points={walk(4, 50, 60, 380, 190, 60)} fill="none" stroke={C.text} strokeWidth={1.4} />
          <path d="M380 150 L580 110 L580 270 L380 230 Z" fill="rgba(232,93,42,0.12)" />
          <polyline points={walk(8, 20, 380, 580, 190, 30)} fill="none" stroke={C.accent} strokeWidth={1.4} strokeDasharray="4 4" />
          <line x1={380} y1={40} x2={380} y2={320} stroke={C.lineMid} strokeDasharray="2 5" />
        </>
      );
    case "embeddings": {
      const rnd = seeded(31);
      return Array.from({ length: 14 }).flatMap((_, r) =>
        Array.from({ length: 26 }).map((__, c) => {
          const v = rnd();
          return (
            <rect
              key={`${r}-${c}`}
              x={50 + c * 21}
              y={36 + r * 21}
              width={16}
              height={16}
              fill={v > 0.86 ? C.accent : `rgba(244,243,238,${(v * 0.22).toFixed(3)})`}
            />
          );
        }),
      );
    }
    case "market": {
      const rnd = seeded(44);
      return (
        <>
          {Array.from({ length: 40 }).map((_, i) => {
            const h = 10 + rnd() * 60;
            return <rect key={i} x={60 + i * 13} y={300 - h} width={7} height={h} fill={i % 7 === 0 ? C.accent : "rgba(244,243,238,0.16)"} />;
          })}
          <polyline points={walk(19, 40, 63, 570, 130, 50)} fill="none" stroke={C.gold} strokeWidth={1.3} />
          <text x={60} y={46} fill={C.muted} fontFamily={MONO} fontSize={10} letterSpacing={2}>
            SANDBOX
          </text>
        </>
      );
    }
  }
}
