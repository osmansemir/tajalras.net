import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

// next/image needs the Next runtime; a plain <img> keeps the test about
// the gallery itself.
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

const { default: ProductGallery } = await import(
  "@/components/products/product-gallery"
);

const images = [
  { src: "/images/products/machinery/oil-press-1.webp", alt: "Oil Press — photo 1" },
  { src: "/images/products/machinery/oil-press-2.webp", alt: "Oil Press — photo 2" },
];

it("shows the first photo large, with a thumbnail button per photo", () => {
  const out = renderToStaticMarkup(<ProductGallery images={images} name="Oil Press" />);
  const buttons = [...out.matchAll(/<button[^>]*aria-label="Show photo (\d)"[^>]*aria-pressed="(true|false)"/g)];
  expect(buttons.map((b) => [b[1], b[2]])).toEqual([
    ["1", "true"],
    ["2", "false"],
  ]);
  // Main image first in the markup, then the two thumbnails.
  const srcs = [...out.matchAll(/<img[^>]*src="([^"]+)"/g)].map((m) => m[1]);
  expect(srcs[0]).toBe(images[0].src);
  expect(srcs).toHaveLength(3);
});

it("has no thumbnail row for a single photo", () => {
  const out = renderToStaticMarkup(<ProductGallery images={images.slice(0, 1)} name="Oil Press" />);
  expect(out).not.toContain("<button");
  expect([...out.matchAll(/<img/g)]).toHaveLength(1);
});

it("falls back to the product name when a photo has no alt text", () => {
  const out = renderToStaticMarkup(
    <ProductGallery images={[{ src: "/x.webp", alt: null }]} name="Oil Press" />,
  );
  expect(out).toContain('alt="Oil Press"');
});
