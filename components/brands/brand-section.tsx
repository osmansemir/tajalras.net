import Image from "next/image";
import Link from "next/link";
import BrandLogo from "@/components/brands/brand-logo";
import WhatsappIcon from "@/components/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { getBrandBySlug, getBrandProducts } from "@/lib/data";
import {
  OWN_BRAND_SLUG,
  brandHref,
  brandInquiryLink,
} from "@/lib/site";
import { perfumeLabel, productHref, titleCase } from "@/lib/utils";

// Home page "Our brand" section. Shows the brand intro even when the brand has
// no products yet, and nothing at all if the brand row is missing.
export default async function BrandSection() {
  const brand = await getBrandBySlug(OWN_BRAND_SLUG);
  if (!brand) return null;
  const products = (await getBrandProducts(brand.id)).slice(0, 3);

  return (
    // Full-width band so the house brand stands apart from the sections around it.
    <section className="w-full border-y border-border bg-card/60 py-12">
      <div
        className={
          products.length > 0
            ? "mx-auto grid w-full max-w-5xl gap-8 px-5 md:grid-cols-[2fr_3fr] md:items-center"
            : "mx-auto w-full max-w-5xl px-5"
        }
      >
        <div className={products.length > 0 ? undefined : "max-w-xl"}>
          <p className="text-sm uppercase tracking-wider text-primary">
            Our brand
          </p>
          <h2 className="sr-only">{brand.name}</h2>
          <BrandLogo brand={brand} className="mt-3" />
          {brand.description && (
            <p className="mt-4 text-muted-foreground">{brand.description}</p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href={brandHref(brand)}>Explore {brand.name} →</Link>
            </Button>
            <Button
              asChild
              className="bg-[#1f7a4d] text-white hover:bg-[#19663f] dark:text-white"
            >
              <a
                href={brandInquiryLink(brand)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsappIcon />
                Wholesale enquiry
              </a>
            </Button>
          </div>
        </div>

        {products.length > 0 && (
          // Scrolls sideways on small screens, three across from md.
          <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
            {products.map((product) => {
              const name = titleCase(product.name);
              return (
                <li
                  key={product.id}
                  className="w-[60%] shrink-0 snap-start sm:w-[40%] md:w-auto"
                >
                  <Link
                    href={productHref(product)}
                    className="group block h-full overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/60"
                  >
                    <div className="relative aspect-[4/5] bg-muted">
                      <Image
                        src={product.img}
                        alt={name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 60vw, (max-width: 768px) 40vw, 200px"
                      />
                    </div>
                    <div className="p-3">
                      <h3 className="font-sans font-bold group-hover:text-primary">
                        {name}
                      </h3>
                      {product.perfume && (
                        <p className="text-xs text-muted-foreground">
                          {perfumeLabel(product.perfume)}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
