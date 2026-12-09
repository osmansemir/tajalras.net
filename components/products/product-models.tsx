import { modelCell, modelColumns } from "@/lib/machinery";
import { modelQuoteLink } from "@/lib/site";
import { ProductModel } from "@/types";

const thClass =
  "bg-primary px-3 py-2 text-left font-sans text-xs font-medium uppercase tracking-wide text-primary-foreground whitespace-nowrap";

// A product's model table, with a WhatsApp quote link per model. Columns
// are every label any model uses; a model without one shows "—".
export default function ProductModels({
  product,
  models,
}: {
  product: { id: number; name: string };
  models: ProductModel[];
}) {
  if (models.length === 0) return null;
  const columns = modelColumns(models);

  return (
    <section aria-labelledby="models-heading">
      <h2 id="models-heading" className="text-lg font-bold">
        Models
      </h2>
      {/* Scrolls inside its own box on narrow screens, never the page. */}
      <div className="mt-3 max-w-full overflow-x-auto rounded-sm border border-border">
        <table className="w-full border-collapse font-serif text-sm">
          <thead>
            <tr>
              <th scope="col" className={thClass}>Model</th>
              <th scope="col" className={thClass}>Version</th>
              {columns.map((column) => (
                <th key={column} scope="col" className={thClass}>{column}</th>
              ))}
              <th scope="col" className={thClass}>Quote</th>
            </tr>
          </thead>
          <tbody>
            {models.map((model) => (
              <tr key={model.code} className="border-t border-border">
                <td className="px-3 py-2 font-sans font-medium whitespace-nowrap">
                  {model.code}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {model.version ?? "—"}
                </td>
                {columns.map((column) => (
                  <td key={column} className="px-3 py-2 whitespace-nowrap">
                    {modelCell(model, column)}
                  </td>
                ))}
                <td className="px-3 py-2 whitespace-nowrap">
                  <a
                    href={modelQuoteLink(product, model.code)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Get a quote for ${model.code} on WhatsApp`}
                    className="font-sans font-medium text-green-700 underline-offset-2 hover:underline dark:text-green-500"
                  >
                    Quote
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
