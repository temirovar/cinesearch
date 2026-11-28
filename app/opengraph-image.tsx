import { ImageResponse } from "next/og";

export const alt = "CineSearch — Discover Movies & TV Shows";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default Open Graph card for pages without their own artwork. */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background:
          "radial-gradient(circle at 75% 25%, #5a0b10 0%, #1f1f1f 45%, #141414 100%)",
        color: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", fontSize: 96, fontWeight: 900, letterSpacing: -2 }}>
        <span style={{ color: "#E50914" }}>CINE</span>
        <span>SEARCH</span>
      </div>
      <div style={{ marginTop: 24, fontSize: 40, color: "#B3B3B3" }}>
        Discover movies & TV shows, trailers and more.
      </div>
      <div style={{ marginTop: 56, display: "flex", gap: 16 }}>
        {["Trending", "Trailers", "Watchlist", "Discover"].map((label) => (
          <div
            key={label}
            style={{
              display: "flex",
              padding: "10px 24px",
              borderRadius: 999,
              border: "2px solid #333333",
              fontSize: 28,
              color: "#ffffff",
            }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
