import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import ProductModels from "@/components/products/product-models";

const product = { id: 41, name: "maize harvester" };

const models = [
  {
    code: "AN AG-MZH 100-1R",
    version: "Walk-behind",
    attrs: [
      { label: "Rows", value: "1" },
      { label: "Weight", value: "from 124 to 360 kg" },
    ],
  },
  {
    code: "AN AG-MZH 200-RO",
    version: "Ride-on",
    attrs: [
      { label: "Weight", value: "about 580 kg" },
      { label: "Power", value: "18 or 25 hp" },
    ],
  },
];

const html = (m = models) =>
  renderToStaticMarkup(<ProductModels product={product} models={m} />);

it("renders nothing for a product without models", () => {
  expect(html([])).toBe("");
});

it("builds the model table from every label, with an em dash for gaps", () => {
  const out = html();
  const headers = [...out.matchAll(/<th[^>]*scope="col"[^>]*>([^<]*)<\/th>/g)].map((m) => m[1]);
  expect(headers).toEqual(["Model", "Version", "Rows", "Weight", "Power", "Quote"]);
  // 100-1R has no Power; 200-RO has no Rows.
  const rows = out.split("<tr").filter((r) => r.includes("AN AG-MZH"));
  expect(rows).toHaveLength(2);
  expect(rows[0]).toContain("—");
  expect(rows[0]).not.toContain("18 or 25 hp");
  expect(rows[1]).toContain("—");
  expect(rows[1]).toContain("18 or 25 hp");
  expect(out).toContain("overflow-x-auto");
});

it("links each model to a WhatsApp quote naming that model", () => {
  const out = html();
  const hrefs = [...out.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) =>
    // Undo HTML attribute escaping first, as a browser would.
    decodeURIComponent(
      m[1].replace(/&amp;/g, "&").replace(/&#x27;/g, "'").split("?text=")[1],
    ),
  );
  expect(hrefs).toEqual([
    "Hi, I'd like a quote for the Maize Harvester, model AN AG-MZH 100-1R (https://tajalras.net/products/41-maize-harvester).",
    "Hi, I'd like a quote for the Maize Harvester, model AN AG-MZH 200-RO (https://tajalras.net/products/41-maize-harvester).",
  ]);
  expect(out).toContain('target="_blank"');
  expect(out).toContain('rel="noopener noreferrer"');
});
