import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import WhatsappIcon from "@/components/whatsapp-icon";
import { getProductWithPerfume, getProducts } from "@/lib/data";
import { productInquiryLink } from "@/lib/site";
import {
  generateSlug,
  productHref,
  productSlug,
  titleCase,
} from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

// Prebuild a page for every product; new products render on first visit.
export async function generateStaticParams() {
  const products = await getProducts("", "");
  return products.map((product) => ({ slug: productSlug(product) }));
}

async function getProductFromSlug(slug: string) {
  const id = Number.parseInt(slug, 10);
  if (!Number.isInteger(id) || id <= 0) return null;
  return getProductWithPerfume(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductFromSlug((await params).slug);
  if (!product) return {};

  const description =
    product.desc.length > 155
      ? `${product.desc.slice(0, 152).trimEnd()}...`
      : product.desc;

  return {
    title: titleCase(product.name),
    description,
    alternates: { canonical: productHref(product) },
    openGraph: {
      title: titleCase(product.name),
      description,
      // Relative path; metadataBase in the root layout makes it absolute.
      images: [product.img],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductFromSlug(slug);
  if (!product) notFound();

  // Old or mistyped name in the URL: send to the canonical address.
  if (slug !== productSlug(product)) permanentRedirect(productHref(product));

  const name = titleCase(product.name);
  const subCategoryHref = `/products?category=${generateSlug(product.subCategory)}`;
  const inquiry = productInquiryLink(product);

  return (
    <main role="main" className="flex-1 w-full font-sans px-4 md:px-10 py-6">
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/products">Products</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={subCategoryHref}>
                {titleCase(product.subCategory)}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-8 md:grid-cols-2 max-w-6xl mx-auto">
        <div className="relative w-full aspect-4/3 bg-card border">
          <Image
            alt={name}
            src={product.img}
            fill
            preload
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>

        <div className="flex flex-col gap-5">
          <h1 className="text-3xl md:text-4xl font-bold">{name}</h1>
          <Link
            href={subCategoryHref}
            className="w-fit border px-3 py-1 text-sm text-muted-foreground hover:text-primary hover:border-primary"
          >
            {titleCase(product.category)} · {titleCase(product.subCategory)}
          </Link>
          <p className="font-serif whitespace-pre-line leading-relaxed">
            {product.desc}
          </p>
          <Button
            className="w-full sm:w-fit bg-green-600 hover:bg-green-500 duration-75 dark:text-white ease-in-out"
            asChild
          >
            <a href={inquiry} target="_blank" rel="noopener noreferrer">
              <WhatsappIcon />
              Inquire on WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </main>
  );
}
