import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

// Generated at build time — no image file to maintain.
export const alt = "Tushar Joshi — Machine Learning, Data Science & Production Systems";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "radial-gradient(ellipse 60% 55% at 85% 100%, rgba(232,93,42,0.32), rgba(5,5,5,0) 70%), #050505",
          color: "#F4F3EE",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 20, letterSpacing: 4, color: "#9A9890" }}>
          <div style={{ width: 10, height: 10, borderRadius: 10, background: "#E85D2A" }} />
          MACHINE LEARNING · DATA SCIENCE · PRODUCTION SYSTEMS
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 148, lineHeight: 1, letterSpacing: -4 }}>
            Tushar&nbsp;<span style={{ fontStyle: "italic" }}>Joshi</span>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 30, color: "#B8B6AE", maxWidth: 900, lineHeight: 1.35 }}>
            {`${profile.degreeShort} · ${profile.institutionShort} · ${profile.startYear}–${profile.gradYear}`}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 4, color: "#5C5B57" }}>
          <span>THE DATA. THE MODEL. THE INTELLIGENCE.</span>
          <span style={{ color: "#E85D2A" }}>↗</span>
        </div>
      </div>
    ),
    size,
  );
}
