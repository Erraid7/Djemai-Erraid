import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/lib/seed/profile";

export const OG_SIZE = { width: 1200, height: 630 };

// Hex versions of the theme's oklch colours, which ImageResponse can't parse.
const COLOR = {
  background: "#101312",
  foreground: "#f3f2ef",
  muted: "#adafa9",
  primary: "#5fe0a0",
};

const photo = `data:image/jpeg;base64,${await readFile(join(process.cwd(), "public", profile.avatarUrl), "base64")}`;

/** The one social card design, shared by the home page and every project. */
export function renderOgImage({
  title,
  subtitle,
  body,
  request,
}: {
  title: string;
  subtitle: string;
  body?: string;
  /** Shown as `GET <request> -> 200 OK`. */
  request: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: "0 72px",
          background: COLOR.background,
          color: COLOR.foreground,
          borderTop: `10px solid ${COLOR.primary}`,
        }}
      >
        {/* next/image can't render inside ImageResponse. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          src={photo}
          width={260}
          height={260}
          style={{
            borderRadius: "50%",
            border: `4px solid ${COLOR.primary}`,
            objectFit: "cover",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 56, lineHeight: 1.1 }}>{title}</div>
          <div style={{ fontSize: 30, color: COLOR.muted, marginTop: 14 }}>
            {subtitle}
          </div>
          {body ? (
            <div style={{ fontSize: 26, lineHeight: 1.4, marginTop: 24 }}>
              {body}
            </div>
          ) : null}
          <div style={{ fontSize: 24, color: COLOR.primary, marginTop: 28 }}>
            {`GET ${request} -> 200 OK`}
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
