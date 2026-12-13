import { ImageResponse } from "next/og";

// iOS home-screen icon (180×180), generated at build time.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          background: "#050505",
          color: "#F4F3EE",
          fontSize: 92,
          fontFamily: "serif",
          letterSpacing: -3,
        }}
      >
        T<span style={{ fontStyle: "italic" }}>J</span>
        <div style={{ position: "absolute", top: 34, right: 34, width: 14, height: 14, borderRadius: 14, background: "#E85D2A" }} />
      </div>
    ),
    size,
  );
}
