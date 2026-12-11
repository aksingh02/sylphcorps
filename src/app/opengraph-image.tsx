import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { site } from "@/lib/site";

export const alt = "SylphCorps — Sylph (spirit of air) + Corps (guardians). Guardians of nature.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const photo = await readFile(path.join(process.cwd(), "public/images/og.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", fontFamily: "Georgia, serif" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, objectFit: "cover" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            background: "linear-gradient(90deg, rgba(6,22,25,0.82) 0%, rgba(6,22,25,0.45) 55%, rgba(6,22,25,0.05) 100%)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 72,
            width: "100%",
            color: "#ffffff",
          }}
        >
          <span style={{ fontSize: 20, letterSpacing: 8, color: "rgba(255,255,255,0.8)" }}>SYLPH · CORPS</span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 120, fontStyle: "italic", fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>
              <span>Sylph</span>
              <span style={{ color: "#a6e36b" }}>Corps</span>
            </div>
            <span style={{ marginTop: 24, fontSize: 32, maxWidth: 700, lineHeight: 1.25 }}>
              Guardians of nature — protecting and reviving the air, water, land and every living being.
            </span>
          </div>
          <span style={{ fontSize: 22, color: "rgba(255,255,255,0.75)" }}>
            Sylph — a spirit of the air · Corps — a body of guardians · {site.url.replace("https://", "")}
          </span>
        </div>
      </div>
    ),
    size,
  );
}
