import Link from "next/link";
import { brandHref } from "@/lib/site";
import { titleCase } from "@/lib/utils";
import { Brand, PerfumeInfo } from "@/types";

const PYRAMID: { key: "topNotes" | "heartNotes" | "baseNotes"; label: string }[] =
  [
    { key: "topNotes", label: "Top" },
    { key: "heartNotes", label: "Heart" },
    { key: "baseNotes", label: "Base" },
  ];

// Perfume facts for the product page: brand badge, code, gender,
// concentration, size, scent family, the notes pyramid, and "Inspired by"
// only when a public inspiration row exists.
export default function PerfumeDetails({
  perfume,
  brand,
}: {
  perfume: PerfumeInfo;
  brand: Pick<Brand, "name" | "slug"> | null;
}) {
  const facts = [
    { label: "Code", value: perfume.code },
    { label: "For", value: titleCase(perfume.gender) },
    { label: "Concentration", value: perfume.concentration },
    { label: "Size", value: perfume.sizeMl ? `${perfume.sizeMl} ml` : null },
    { label: "Scent family", value: perfume.scentFamily },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        {brand && (
          <Link
            href={brandHref(brand)}
            className="rounded-full border border-primary px-3 py-1 text-sm text-primary hover:bg-primary hover:text-primary-foreground"
          >
            {brand.name}
          </Link>
        )}
        {perfume.code && (
          <span
            className="rounded-sm border-l-4 bg-card px-3 py-1 font-sans text-xl font-bold"
            style={{ borderLeftColor: perfume.accentColor ?? undefined }}
          >
            {perfume.code}
          </span>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 font-serif text-sm sm:grid-cols-3">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      {PYRAMID.some(({ key }) => perfume[key].length > 0) && (
        <section aria-labelledby="notes-heading">
          <h2 id="notes-heading" className="text-lg font-bold">
            Fragrance notes
          </h2>
          <dl className="mt-3 space-y-3 font-serif">
            {PYRAMID.filter(({ key }) => perfume[key].length > 0).map(
              ({ key, label }) => (
                <div key={key} className="grid grid-cols-[4rem_1fr] items-start gap-3">
                  <dt className="pt-1 text-sm text-muted-foreground">{label}</dt>
                  <dd className="flex flex-wrap gap-2">
                    {perfume[key].map((note) => (
                      <span
                        key={note}
                        className="rounded-full border border-border bg-card px-3 py-1 text-sm"
                      >
                        {note}
                      </span>
                    ))}
                  </dd>
                </div>
              ),
            )}
          </dl>
        </section>
      )}

      {perfume.inspiration && (
        <p className="font-serif text-sm text-muted-foreground">
          Inspired by {perfume.inspiration.brand} {perfume.inspiration.name}
        </p>
      )}
    </div>
  );
}
