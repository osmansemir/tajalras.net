import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { ImageResponse } from "next/og";
import { getBrandBySlug } from "@/lib/data";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Ségôr Fragrance";

const CREAM = "#f4efe8";

// Brand logo centred on the cream panel. The logo file has a white
// background, and Satori (which draws this image) ignores mix-blend-mode, so
// a copy pre-blended onto the cream is used when it exists:
// "<logo>-on-cream.png" next to the logo (made with ImageMagick:
// magick logo.jpg \( +clone -fill '#f4efe8' -colorize 100 \) +swap
//   -compose multiply -composite logo-on-cream.png).
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const brand = await getBrandBySlug((await params).slug);
  let logo: string | null = null;
  if (brand?.logo_url?.startsWith("/")) {
    const ext = extname(brand.logo_url);
    const candidates = [
      brand.logo_url.slice(0, -ext.length) + "-on-cream.png",
      brand.logo_url,
    ];
    for (const path of candidates) {
      try {
        const file = await readFile(join(process.cwd(), "public", path));
        const type = extname(path).toLowerCase() === ".png" ? "png" : "jpeg";
        logo = `data:image/${type};base64,${file.toString("base64")}`;
        break;
      } catch {
        // Try the next file.
      }
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: CREAM,
          overflow: "hidden",
        }}
      >
        {logo ? (
          // The wordmark sits in the middle of a mostly empty square image,
          // so it's drawn larger than the card and the edges are cut off.
          <img
            src={logo}
            alt=""
            width={960}
            height={921}
          />
        ) : (
          <div style={{ fontSize: 120, color: "#1c1c1c" }}>
            {brand?.name ?? "Taj Alras"}
          </div>
        )}
      </div>
    ),
    size,
  );
}
