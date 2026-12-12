import type { PreviewKind } from "@/data/projects";
import { C, MONO, r2, seeded, walk } from "./seeded";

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
    case "spiral":
      return <SpiralPreview />;
    case "transformer":
      return <TransformerPreview />;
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
  const stages = ["INGEST", "ENCODE", "TRAIN", "DRIFT · KS", "SERVE"];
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
        [">", "validate ✓", C.body],
        [">", "scale + encode ✓", C.body],
        [">", "train logreg ✓", C.body],
        [">", "ks-test drift …", C.accent],
        [">", "fastapi serving", C.body],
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
// 04 — SpiralNet: two interleaved spirals + learned non-linear boundary
// ---------------------------------------------------------------------------
function SpiralPreview() {
  const pts = [];
  for (let cls = 0; cls < 2; cls++) {
    for (let i = 0; i < 70; i++) {
      const t = (i / 70) * 3.2 * Math.PI + 0.4;
      const r = 14 + i * 2.05;
      const a = t + cls * Math.PI;
      pts.push(
        <circle
          key={`${cls}-${i}`}
          cx={r2(430 + Math.cos(a) * r)}
          cy={r2(214 + Math.sin(a) * r * 0.92)}
          r={3}
          fill={cls ? C.accent : C.text}
          opacity={0.85}
        />,
      );
    }
  }
  return (
    <svg {...svgProps}>
      <rect width={640} height={400} fill={C.bg} />
      <Grid step={40} />
      <text x={46} y={52} fill={C.muted} fontFamily={MONO} fontSize={10} letterSpacing={2}>
        NON-LINEAR DECISION BOUNDARY
      </text>
      {/* linear baseline: a straight line can't separate spirals */}
      <line x1={250} y1={380} x2={610} y2={50} stroke={C.muted} strokeDasharray="5 5" />
      <text x={46} y={330} fill={C.muted} fontFamily={MONO} fontSize={9} letterSpacing={1.4}>
        - - LOGISTIC REGRESSION
      </text>
      <text x={46} y={350} fill={C.gold} fontFamily={MONO} fontSize={9} letterSpacing={1.4}>
        ── NEURAL NETWORK (NUMPY)
      </text>
      {pts}
      {/* network layers glyph */}
      {[0, 1, 2, 3].map((l) =>
        Array.from({ length: l === 0 || l === 3 ? 2 : 4 }).map((_, n, arr) => (
          <circle key={`${l}-${n}`} cx={60 + l * 42} cy={150 + (n - (arr.length - 1) / 2) * 30} r={6} fill="none" stroke={C.lineMid} />
        )),
      )}
      <text x={46} y={236} fill={C.muted} fontFamily={MONO} fontSize={9} letterSpacing={1.2}>
        FORWARD · BACKPROP · GD
      </text>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 05 — AkharFormer: encoder/decoder stacks + attention matrix
// ---------------------------------------------------------------------------
function TransformerPreview() {
  const rnd = seeded(27);
  const cells = [];
  const n = 9;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const diag = Math.max(0, 1 - Math.abs(r - c) * 0.38);
      const v = Math.min(1, diag * 0.85 + rnd() * 0.18);
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={380 + c * 24}
          y={86 + r * 24}
          width={21}
          height={21}
          fill={v > 0.7 ? C.accent : `rgba(244,243,238,${(v * 0.35).toFixed(3)})`}
        />,
      );
    }
  }
  const block = (x: number, label: string) => (
    <g>
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={x} y={92 + i * 34} width={110} height={26} rx={2} fill={C.panel} stroke={i === 0 ? C.accent : C.lineMid} />
      ))}
      <text x={x} y={80} fill={C.text} fontFamily={MONO} fontSize={9.5} letterSpacing={1.6}>
        {label}
      </text>
    </g>
  );
  return (
    <svg {...svgProps}>
      <rect width={640} height={400} fill={C.bg} />
      <text x={46} y={52} fill={C.muted} fontFamily={MONO} fontSize={10} letterSpacing={2}>
        TRANSFORMER FROM SCRATCH · EN → HI
      </text>
      {block(46, "ENCODER ×6")}
      {block(200, "DECODER ×6")}
      <path d="M156 105 C 178 105, 178 160, 200 160" fill="none" stroke={C.accent} strokeWidth={1} />
      <text x={380} y={80} fill={C.muted} fontFamily={MONO} fontSize={9} letterSpacing={1.6}>
        CROSS-ATTENTION · 8 HEADS
      </text>
      {cells}
      <text x={46} y={330} fill={C.muted} fontFamily={MONO} fontSize={9} letterSpacing={1.4}>
        d_model 512 · d_ff 2048 · label smoothing
      </text>
    </svg>
  );
}
