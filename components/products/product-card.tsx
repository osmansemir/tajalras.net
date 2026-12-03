import Image from "next/image";
import Link from "next/link";
import WhatsappIcon from "@/components/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { productInquiryLink } from "@/lib/site";
import {
  cn,
  labelCase,
  productHref,
  shortDescription,
  titleCase,
} from "@/lib/utils";
import { Product } from "@/types";

// Matches the products listing grid (1 to 6 columns depending on width).
const DEFAULT_SIZES =
  "(max-width: 480px) 100vw, (max-width: 767px) 50vw, (max-width: 1279px) 33vw, (max-width: 1800px) 25vw, 16vw";

export default function ProductCard({
  product,
  sizes = DEFAULT_SIZES,
}: {
  product: Product;
  sizes?: string;
}) {
  const name = titleCase(product.name);
  const label = labelCase(product.subCategory || product.category);

  return (
    // The title link is stretched over the whole card (after:inset-0), so the
    // card is clickable without nesting the Enquire button inside a link.
    <div
      className={cn(
        "relative h-full flex flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground font-serif",
        "transition-colors hover:border-primary/60",
        "motion-safe:transition motion-safe:duration-150 motion-safe:hover:-translate-y-0.5",
        "has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary has-[a:focus-visible]:ring-offset-2",
      )}
    >
      {/* Warm off-white panel in both themes. The photos have white
          backgrounds; mix-blend-multiply blends that white into the panel.
          object-contain never crops the pack. */}
      <div className="relative m-2 aspect-[4/3] rounded-md bg-[#f3ede4] dark:bg-[#efe8de]">
        <div className="absolute inset-4">
          <Image
            alt={name}
            src={product.img}
            fill
            className="object-contain mix-blend-multiply"
            sizes={sizes}
            loading="lazy"
          />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 px-4 pb-4 pt-2">
        {label && <p className="text-xs text-primary">{label}</p>}
        <h3 className="font-sans text-lg font-bold leading-snug line-clamp-2">
          <Link
            href={productHref(product)}
            className="outline-none after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
          {shortDescription(product)}
        </p>
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
          <span className="text-sm text-primary whitespace-nowrap">View details →</span>
          <Button
            size="sm"
            className="relative z-10 bg-[#1f7a4d] text-white hover:bg-[#19663f] dark:text-white"
            asChild
          >
            <a
              href={productInquiryLink(product)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enquire about ${name} on WhatsApp`}
            >
              <WhatsappIcon />
              Enquire
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
