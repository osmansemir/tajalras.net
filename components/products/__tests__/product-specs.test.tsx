import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import ProductSpecs from "@/components/products/product-specs";


const html = (props: Partial<Parameters<typeof ProductSpecs>[0]>) =>
  renderToStaticMarkup(
    <ProductSpecs features={[]} specs={[]} {...props} />,
  );

it("renders nothing when a product has no features or specs", () => {
  expect(html({})).toBe("");
});

it("lists the feature bullets", () => {
  const out = html({ features: ["Sows and fertilises in one pass."] });
  expect(out).toContain("Key features");
  expect(out).toContain("<li");
  expect(out).toContain("Sows and fertilises in one pass.");
  expect(out).not.toContain("Specifications");
});

it("shows specs as label and value rows", () => {
  const out = html({ specs: [{ label: "Engine power", value: "from 25 to 150 hp" }] });
  expect(out).toContain("Specifications");
  expect(out).toMatch(/<th[^>]*>Engine power<\/th>\s*<td[^>]*>from 25 to 150 hp<\/td>/);
});
