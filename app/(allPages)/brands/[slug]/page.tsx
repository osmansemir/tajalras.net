import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Crown, Mail, ShieldCheck, Truck } from "lucide-react";
import BrandLogo from "@/components/brands/brand-logo";
import GenderFilter, {
  BrandProductGrid,
} from "@/components/brands/gender-filter";
import WhatsappIcon from "@/components/whatsapp-icon";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { getBrandBySlug, getBrandProducts, getBrands } from "@/lib/data";
import { CONTACT, brandHref, brandInquiryLink } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

const TRUST = [
  { icon: ShieldCheck, label: "Quality you can trust" },
  { icon: Truck, label: "Wholesale supply" },
  { icon: Crown, label: "By Taj Alras, since 2003" },
];

// Only brands that exist at build time get a page; any other slug is a real
// 404. A brand added to the database appears after the next deploy.
export const dynamicParams = false;

export async function generateStaticParams() {
  const brands = await getBrands();
  return brands.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = await getBrandBySlug((await params).slug);
  if (!brand) return {};
  const title = `${brand.name} Fragrance | Taj Alras`;
  const description = brand.description ?? brand.tagline ?? undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: brandHref(brand) },
    // The image comes from opengraph-image.tsx next to this page.
    openGraph: { title, description, url: brandHref(brand) },
  };
}

export default async function BrandPage({ params }: Props) {
  const brand = await getBrandBySlug((await params).slug);
  if (!brand) notFound();
  const products = await getBrandProducts(brand.id);

  return (
    <main role="main" className="flex-1 pt-6 pb-16 space-y-10 md:space-y-14">
      <div className="mx-auto w-full max-w-5xl px-5">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            {/* No /brands index page yet, so this crumb isn't a link. */}
            <BreadcrumbItem>Brands</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{brand.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Cream in both themes: the logo is black and must never sit on brown. */}
      <section className="w-full bg-[#f4efe8] text-[#2b2118]">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-5 py-10 text-center md:py-14">
          <h1 className="w-full max-w-md">
            <BrandLogo brand={brand} preload sizes="(max-width: 768px) 90vw, 448px" />
          </h1>
          {brand.tagline && (
            <p className="mt-2 font-sans text-xl md:text-2xl">{brand.tagline}</p>
          )}
          {brand.description && (
            <p className="mt-4 max-w-2xl text-[#5c4a3a]">{brand.description}</p>
          )}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-5">
        <h2 className="font-sans text-2xl md:text-3xl">The collection</h2>
        <div className="mt-6">
          {/* Static HTML shows every product; the filter applies ?gender=
              once the page is running in the browser. */}
          <Suspense fallback={<BrandProductGrid products={products} />}>
            <GenderFilter products={products} />
          </Suspense>
        </div>
      </section>

      <section aria-label={`Why ${brand.name}`} className="w-full border-y bg-card">
        <ul className="mx-auto grid max-w-5xl gap-5 px-5 py-6 sm:grid-cols-3">
          {TRUST.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 text-sm">
              <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto w-full max-w-5xl px-5">
        <div className="rounded-xl border bg-accent/40 px-6 py-10 text-center md:px-10">
          <h2 className="font-sans text-2xl md:text-3xl text-balance">
            Stock {brand.name} in your store
          </h2>
          <p className="mt-3 text-muted-foreground">
            Wholesale orders only. Tell us which fragrances and quantities you
            need and we&apos;ll reply with availability.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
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
                Chat on WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline">
              <a
                href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(`${brand.name} wholesale enquiry`)}`}
              >
                <Mail />
                {CONTACT.email}
              </a>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
