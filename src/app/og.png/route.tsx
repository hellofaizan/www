import { readFile } from "node:fs/promises";
import path from "node:path";
import { renderOgImage } from "~/lib/og";
import { siteConfig } from "~/lib/site";

export const dynamic = "force-static";

export async function GET() {
  const photo = await readFile(
    path.join(process.cwd(), "public/hellofaizan.png")
  );

  return renderOgImage({
    title: siteConfig.name,
    subtitle: "Full-stack and Android developer",
    photo: `data:image/png;base64,${photo.toString("base64")}`,
  });
}
