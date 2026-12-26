import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

interface OgImageOptions {
  title: string;
  subtitle: string;
  /** Data URL of a square photo, shown beside the title. */
  photo?: string;
}

const FONT_DIR = "node_modules/geist/dist/fonts/geist-sans";

function readFont(file: string) {
  return readFile(path.join(process.cwd(), FONT_DIR, file));
}

/** The share preview: the site's dark card look, with real text on it. */
export async function renderOgImage({
  title,
  subtitle,
  photo,
}: OgImageOptions) {
  const [regular, bold] = await Promise.all([
    readFont("Geist-Regular.ttf"),
    readFont("Geist-Bold.ttf"),
  ]);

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
          color: "#fafafa",
          fontFamily: "Geist",
          backgroundColor: "#121212",
          backgroundImage:
            "radial-gradient(circle at 100% 0%, rgba(59,130,246,0.35), transparent 55%), radial-gradient(circle at 0% 100%, rgba(139,92,246,0.25), transparent 50%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 48 }}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo}
              alt=""
              width={200}
              height={200}
              style={{ borderRadius: 200, border: "4px solid #3b82f6" }}
            />
          ) : null}
          <div
            style={{
              display: "flex",
              flex: 1,
              fontWeight: 700,
              fontSize: photo ? 84 : title.length > 60 ? 64 : 76,
              lineHeight: 1.15,
              letterSpacing: -2,
            }}
          >
            {title}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 32,
            color: "#a3a3a3",
          }}
        >
          <span>{subtitle}</span>
          <span style={{ color: "#fafafa" }}>mohammadfaizan.com</span>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Geist", data: regular, weight: 400 },
        { name: "Geist", data: bold, weight: 700 },
      ],
    }
  );
}
