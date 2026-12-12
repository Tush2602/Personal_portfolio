import type { PreviewKind } from "@/data/projects";
import { C, MONO, seeded, walk } from "./seeded";

/**
 * Built-in illustrative previews shown until a real screenshot is added in
 * `projects.ts`. They are abstract diagrams — they intentionally show no
 * numbers/metrics so nothing reads as a fabricated result.
 */
export function ProjectPreview({ kind }: { kind: PreviewKind }) {
  switch (kind) {
    case "pipeline":
      return <PipelinePreview />;
    case "recommender":
      return <RecommenderPreview />;
    case "volatility":
      return <VolatilityPreview />;
    case "vision":
      return <VisionPreview />;
    case "ranking":
      return <RankingPreview />;
  }
}

const svgProps = {
  viewBox: "0 0 640 400",
  preserveAspectRatio: "xMidYMid slice",
  role: "presentation" as const,
  "aria-hidden": true,
  style: { width: "100%", height: "100%", display: "block" },
};

function Grid({ step = 32 }: { step?: number }) {
  const lines = [];
  for (let x = step; x < 640; x += step) lines.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={400} />);
  for (let y = step; y < 400; y += step) lines.push(<line key={`y${y}`} x1={0} y1={y} x2={640} y2={y} />);
  return (
    <g stroke="rgba(255,255,255,0.035)" strokeWidth={1}>
      {lines}
    </g>
  );
}

// ---------------------------------------------------------------------------
// 01 — Production ML pipeline: stage graph + drift monitor + log tail
// ---------------------------------------------------------------------------
function PipelinePreview() {
  const stages = ["INGEST", "PREPROCESS", "TRAIN", "REGISTRY", "SERVE"];
  const x0 = 46;
  const w = 96;
  const gap = 18;
  return (
    <svg {...svgProps}>
      <rect width={640} height={400} fill={C.bg} />
      <Grid />
      <text x={46} y={52} fill={C.muted} fontFamily={MONO} fontSize={10} letterSpacing={2}>
        PIPELINE / STAGES
      </text>
      {stages.map((st, i) => {
        const x = x0 + i * (w + gap);
        const active = i === 4;
        return (
          <g key={st}>
            <rect x={x} y={70} width={w} height={46} rx={2} fill={C.panel} stroke={active ? C.accent : C.lineMid} />
            <circle cx={x + 12} cy={84} r={3} fill={active ? C.accent : C.body} />
            <text x={x + 12} y={104} fill={C.text} fontFamily={MONO} fontSize={9.5} letterSpacing={1.2}>
              {st}
            </text>
            {i < stages.length - 1 && (
              <path d={`M${x + w} 93 h${gap}`} stroke={C.lineMid} strokeWidth={1} markerEnd="url(#arrow)" />
            )}
          </g>
        );
      })}
      {/* retrain loop */}
      <path d="M560 118 v28 H272 v-26" fill="none" stroke={C.accent} strokeDasharray="3 4" strokeWidth={1} />
      <text x={392} y={160} fill={C.accent} fontFamily={MONO} fontSize={9} letterSpacing={1.6}>
        RETRAIN ON DRIFT
      </text>

      {/* drift monitor */}
      <rect x={46} y={188} width={340} height={164} rx={2} fill={C.panel} stroke={C.line} />
      <text x={62} y={210} fill={C.muted} fontFamily={MONO} fontSize={9} letterSpacing={1.8}>
        FEATURE DRIFT MONITOR
      </text>
      <line x1={62} y1={262} x2={370} y2={262} stroke={C.accent} strokeDasharray="2 4" opacity={0.6} />
      <text x={330} y={256} fill={C.accent} fontFamily={MONO} fontSize={8} letterSpacing={1}>
        THRESHOLD
      </text>
      <polyline points={walk(7, 60, 62, 370, 300, 40)} fill="none" stroke={C.text} strokeWidth={1.2} opacity={0.8} />

      {/* log tail */}
      <rect x={402} y={188} width={192} height={164} rx={2} fill={C.panel} stroke={C.line} />
      {[
        ["$", "pipeline run", C.text],
        [">", "preprocess ✓", C.body],
        [">", "experiment logged", C.body],
        [">", "model registered", C.body],
        [">", "drift check …", C.accent],
        [">", "api serving", C.body],
      ].map(([p, t, col], i) => (
        <text key={i} x={416} y={214 + i * 22} fontFamily={MONO} fontSize={10} fill={col}>
          <tspan fill={C.muted}>{p} </tspan>
          {t}
        </text>
      ))}
      <defs>
        <marker id="arrow" viewBox="0 0 6 6" refX={5} refY={3} markerWidth={6} markerHeight={6} orient="auto">
          <path d="M0 0 L6 3 L0 6 z" fill={C.lineMid} />
        </marker>
      </defs>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 02 — Recommender: poster grid + hybrid similarity links
// ---------------------------------------------------------------------------
function RecommenderPreview() {
  const rnd = seeded(21);
  const cols = 6;
  const rows = 3;
  const tiles = [];
  const picked = new Set([3, 8, 14]);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const x = 46 + c * 94;
      const y = 74 + r * 102;
      const shade = 0.05 + rnd() * 0.08;
      tiles.push(
        <g key={i}>
          <rect x={x} y={y} width={78} height={88} rx={2} fill={`rgba(244,243,238,${shade})`} stroke={picked.has(i) ? C.accent : C.line} />
          <rect x={x + 8} y={y + 66} width={40 + rnd() * 22} height={4} fill={C.muted} />
          <rect x={x + 8} y={y + 74} width={24} height={3} fill={C.line} />
        </g>,
      );
    }
  }
  return (
    <svg {...svgProps}>
      <rect width={640} height={400} fill={C.bg} />
      <text x={46} y={52} fill={C.muted} fontFamily={MONO} fontSize={10} letterSpacing={2}>
        BECAUSE YOU RATED · CONTENT + COLLABORATIVE
      </text>
      {tiles}
      <path d="M367 118 C 330 180, 250 190, 225 220 M225 220 C 330 250, 480 250, 485 322" fill="none" stroke={C.accent} strokeWidth={1} opacity={0.8} />
      {[
        [367, 118],
        [225, 220],
        [485, 322],
      ].map(([x, y]) => (
        <circle key={`${x}`} cx={x} cy={y} r={4} fill={C.accent} />
      ))}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 03 — Volatility: OHLC-style ranges + estimator curve
// ---------------------------------------------------------------------------
function VolatilityPreview() {
  const rnd = seeded(5);
  const bars = [];
  let mid = 210;
  for (let i = 0; i < 44; i++) {
    mid += (rnd() - 0.5) * 18;
    mid = Math.max(150, Math.min(260, mid));
    const range = 10 + rnd() * 34;
    const x = 52 + i * 12.6;
    bars.push(<line key={i} x1={x} x2={x} y1={mid - range} y2={mid + range * 0.7} stroke={i > 30 ? C.accent : C.body} strokeWidth={2} opacity={0.85} />);
  }
  return (
    <svg {...svgProps}>
      <rect width={640} height={400} fill={C.bg} />
      <Grid step={40} />
      <text x={46} y={52} fill={C.muted} fontFamily={MONO} fontSize={10} letterSpacing={2}>
        HIGH–LOW RANGE · PARKINSON ESTIMATOR
      </text>
      {bars}
      <polyline points={walk(11, 44, 52, 594, 330, 28, 0.3)} fill="none" stroke={C.gold} strokeWidth={1.4} />
      <text x={52} y={372} fill={C.gold} fontFamily={MONO} fontSize={9} letterSpacing={1.6}>
        σ ROLLING ESTIMATE
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 04 — Vision: intersection with detection boxes
// ---------------------------------------------------------------------------
function VisionPreview() {
  return (
    <svg {...svgProps}>
      <rect width={640} height={400} fill={C.bg} />
      <path d="M0 230 H640 M0 300 H640 M260 0 V400 M380 0 V400" stroke={C.lineMid} strokeWidth={1} />
      <path d="M0 265 H640 M320 0 V400" stroke={C.muted} strokeDasharray="10 10" />
      {[
        [96, 238, 70, 52, "VEHICLE", C.text],
        [448, 244, 64, 48, "VEHICLE", C.text],
        [288, 96, 64, 52, "EMERGENCY", C.accent],
        [300, 322, 46, 40, "VEHICLE", C.text],
      ].map(([x, y, w, h, label, col], i) => (
        <g key={i}>
          <rect x={x as number} y={y as number} width={w as number} height={h as number} fill="none" stroke={col as string} />
          <text x={x as number} y={(y as number) - 6} fill={col as string} fontFamily={MONO} fontSize={9} letterSpacing={1.4}>
            {label as string}
          </text>
        </g>
      ))}
      <text x={46} y={52} fill={C.muted} fontFamily={MONO} fontSize={10} letterSpacing={2}>
        DETECTION · PRIORITY SIGNALLING
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 05 — Ranking: rank → admission probability bars (illustrative, unlabeled)
// ---------------------------------------------------------------------------
function RankingPreview() {
  const rnd = seeded(13);
  return (
    <svg {...svgProps}>
      <rect width={640} height={400} fill={C.bg} />
      <text x={46} y={52} fill={C.muted} fontFamily={MONO} fontSize={10} letterSpacing={2}>
        RANK → INSTITUTE / BRANCH OUTLOOK
      </text>
      {Array.from({ length: 8 }).map((_, i) => {
        const w = 120 + rnd() * 380;
        const y = 82 + i * 36;
        return (
          <g key={i}>
            <rect x={46} y={y} width={88} height={6} fill={C.muted} />
            <rect x={150} y={y - 6} width={w} height={18} fill={i === 2 ? C.accent : "rgba(244,243,238,0.12)"} />
          </g>
        );
      })}
    </svg>
  );
}
