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
    case "agents": {
      const nodes: [number, number, string][] = [
        [110, 180, "PLANNER"],
        [290, 100, "RESEARCH"],
        [290, 260, "WRITER"],
        [470, 180, "REVIEW"],
      ];
      return (
        <>
          <path d="M150 180 L250 108 M150 180 L250 252 M330 108 L430 172 M330 252 L430 188 M290 122 L290 238" stroke={C.lineMid} fill="none" />
          <path d="M510 180 C 560 180, 560 300, 330 268" stroke={C.accent} strokeDasharray="4 4" fill="none" />
          {nodes.map(([x, y, label], i) => (
            <g key={label}>
              <rect x={x - 46} y={y - 20} width={92} height={40} rx={3} fill={C.panel} stroke={i === 3 ? C.accent : C.lineMid} />
              <text x={x} y={y + 4} textAnchor="middle" fill={C.text} fontFamily={MONO} fontSize={10} letterSpacing={1.4}>
                {label}
              </text>
            </g>
          ))}
        </>
      );
    }
    case "chat":
      return (
        <>
          {[
            [70, 60, 300, false],
            [270, 118, 300, true],
            [70, 176, 240, false],
            [330, 234, 240, true],
          ].map(([x, y, w, me], i) => (
            <g key={i}>
              <rect x={x as number} y={y as number} width={w as number} height={42} rx={14} fill={me ? "rgba(232,93,42,0.16)" : C.panel} stroke={me ? C.accent : C.lineMid} />
              <rect x={(x as number) + 18} y={(y as number) + 14} width={(w as number) * 0.55} height={5} fill={me ? C.accent : C.muted} />
              <rect x={(x as number) + 18} y={(y as number) + 24} width={(w as number) * 0.35} height={4} fill={C.line} />
            </g>
          ))}
          <circle cx={92} cy={312} r={4} fill={C.body} />
          <circle cx={108} cy={312} r={4} fill={C.body} opacity={0.6} />
          <circle cx={124} cy={312} r={4} fill={C.body} opacity={0.3} />
        </>
      );
    case "cnn": {
      const labels = ["DOG", "CAT", "PERSON"];
      return (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={70 + i * 18} y={90 + i * 14} width={150 - i * 28} height={150 - i * 28} fill="none" stroke={i === 0 ? C.text : C.lineMid} />
          ))}
          <text x={70} y={74} fill={C.muted} fontFamily={MONO} fontSize={10} letterSpacing={2}>
            CONV · POOL · FC
          </text>
          {labels.map((l, i) => {
            const w = [70, 210, 40][i];
            return (
              <g key={l}>
                <text x={360} y={128 + i * 52} fill={i === 1 ? C.accent : C.body} fontFamily={MONO} fontSize={10} letterSpacing={1.6}>
                  {l}
                </text>
                <rect x={360} y={138 + i * 52} width={w} height={8} fill={i === 1 ? C.accent : "rgba(244,243,238,0.16)"} />
              </g>
            );
          })}
        </>
      );
    }
  }
}
