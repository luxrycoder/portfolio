import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import { site } from "@/content/site";

export const alt = `${site.name}: ${site.headlineLines.join(" ")}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Cached, so the image is drawn once at build time and not on every request. */
async function readPhoto() {
  "use cache";
  return readFile(join(process.cwd(), "src/assets/og-photo.jpg"), "base64");
}

/**
 * The picture shown when a link to the site is shared. Everything sits in the
 * middle, because some apps crop the sides off to make a small thumbnail.
 */
export default async function OpenGraphImage() {
  const photo = await readPhoto();

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#fafaf8", color: "#111111" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- this is drawn to a PNG, not a page */}
        <img src={`data:image/jpeg;base64,${photo}`} alt="" width={300} height={300} style={{ borderRadius: 150, border: "6px solid #1f4fd8" }} />
        <div style={{ display: "flex", marginTop: 28, fontSize: 56 }}>{site.name}</div>
        <div style={{ display: "flex", marginTop: 6, fontSize: 30, color: "#55554f" }}>{site.role}</div>
        <div style={{ display: "flex", marginTop: 26, fontSize: 34, color: "#1f4fd8" }}>{site.headlineLines.join(" ")}</div>
      </div>
    ),
    size,
  );
}
