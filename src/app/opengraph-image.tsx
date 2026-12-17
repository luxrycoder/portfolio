import { ImageResponse } from "next/og";

import { site } from "@/content/site";

export const alt = `${site.name}: ${site.headlineLines.join(" ")}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a link to the site is shared. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#fafaf8", color: "#111111" }}>
        <div style={{ display: "flex", fontSize: 34 }}>{`${site.name} · ${site.role}`}</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 100, lineHeight: 1.1, color: "#1f4fd8" }}>
          {site.headlineLines.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#55554f" }}>Azure platforms · Internal AI tools · Frontend teaching</div>
      </div>
    ),
    size,
  );
}
