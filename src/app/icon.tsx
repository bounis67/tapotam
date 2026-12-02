import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center",
      justifyContent: "center", borderRadius: 13, background: "#ff775b", color: "#22231f",
      border: "3px solid #22231f", fontSize: 50, fontWeight: 700 }}>
      t
    </div>,
    size,
  );
}
