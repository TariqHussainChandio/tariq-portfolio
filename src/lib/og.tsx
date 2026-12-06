import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/data";
import { tidyCase } from "@/lib/format";

export const ogSize = { width: 1200, height: 630 };

/** 1200×630 share card with the name and headline from the profile. */
export async function renderOgImage() {
  const profile = await getProfile();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #070b14 0%, #0b1a33 55%, #0b1d2a 100%)",
          color: "#e8eef8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
              fontSize: 28,
              fontWeight: 800,
              color: "#fff",
            }}
          >
            {profile.full_name
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w[0])
              .join("")}
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#93a3bd" }}>Portfolio</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 96,
              fontWeight: 800,
              letterSpacing: -3,
              backgroundImage: "linear-gradient(100deg, #ffffff, #93c5fd 60%, #67e8f9)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {profile.full_name}
          </div>
          {profile.headline && (
            <div style={{ display: "flex", marginTop: 16, fontSize: 32, color: "#93a3bd" }}>{tidyCase(profile.headline)}</div>
          )}
        </div>
        <div style={{ display: "flex", height: 6, width: 220, borderRadius: 6, background: "linear-gradient(90deg, #3b82f6, #22d3ee)" }} />
      </div>
    ),
    ogSize,
  );
}
