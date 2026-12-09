import { ProductSpec } from "@/types";

const headingClass = "text-lg font-bold";

// Product page extras for catalogue items such as machinery: feature
// bullets and a spec list. Each part renders only when it has rows, so
// other products are unaffected. The model table is ProductModels.
export default function ProductSpecs({
  features,
  specs,
}: {
  features: string[];
  specs: ProductSpec[];
}) {
  if (features.length === 0 && specs.length === 0) return null;

  return (
    <div className="flex flex-col gap-8">
      {features.length > 0 && (
        <section aria-labelledby="features-heading">
          <h2 id="features-heading" className={headingClass}>
            Key features
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 font-serif leading-relaxed marker:text-primary">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </section>
      )}

      {specs.length > 0 && (
        <section aria-labelledby="specs-heading">
          <h2 id="specs-heading" className={headingClass}>
            Specifications
          </h2>
          <table className="mt-3 w-full border-collapse font-serif text-sm">
            <tbody>
              {specs.map(({ label, value }) => (
                <tr key={label} className="border-b border-border">
                  <th
                    scope="row"
                    className="w-2/5 py-2 pr-4 text-left align-top font-sans font-medium text-primary"
                  >{label}</th>
                  <td className="py-2 align-top">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

    </div>
  );
}
