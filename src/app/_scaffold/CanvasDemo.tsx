"use client";

// TEMPORARY BATCH-2 DEMO — replaced by the real Section 01 / 04 switchers in Batch 3.
import { useState } from "react";
import { PerspectiveCanvas } from "@/components/canvas/PerspectiveCanvas";
import { perspectives } from "@/data/profile";

export function CanvasDemo({ initial = 0 }: { initial?: number }) {
  const [active, setActive] = useState(initial);
  return (
    <div style={{ maxWidth: 620, marginTop: 48 }}>
      <PerspectiveCanvas mode={perspectives[active].mode} />
      <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
        {perspectives.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setActive(i)}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 2,
              border: "1px solid rgba(255,255,255,.12)",
              background: i === active ? "#F4F3EE" : "transparent",
              color: i === active ? "#050505" : "#9A9890",
            }}
          >
            {p.tab}
          </button>
        ))}
      </div>
    </div>
  );
}
