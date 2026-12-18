import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_NAME, SITE_ROLE } from "@/content/site";

export const alt = `${SITE_NAME}, ${SITE_ROLE} in Sydney, Australia`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const portrait = await readFile(join(process.cwd(), "public/hero/profile.png"), "base64");

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "0 96px",
          background: "#05070a",
          color: "#e2e8f0",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${portrait}`} width={280} height={280} alt="" style={{ borderRadius: 40 }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1 }}>{SITE_NAME}</div>
          <div style={{ marginTop: 24, fontSize: 40, color: "#2bd4bd" }}>{SITE_ROLE}</div>
          <div style={{ marginTop: 40, fontSize: 28, color: "#94a3b8" }}>Sydney, Australia</div>
        </div>
      </div>
    ),
    size,
  );
}
