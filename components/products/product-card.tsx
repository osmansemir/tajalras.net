import Image from "next/image";
import Link from "next/link";
import WhatsappIcon from "@/components/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { productInquiryLink } from "@/lib/site";
import {
  cn,
  perfumeLabel,
  productHref,
  shortDescription,
  titleCase,
} from "@/lib/utils";
import { PerfumeInfo, Product } from "@/types";

// Matches the products listing grid (2 to 6 columns depending on width).
const DEFAULT_SIZES =
  "(max-width: 767px) 50vw, (max-width: 1279px) 33vw, (max-width: 1800px) 25vw, 16vw";

export default function ProductCard({
  product,
  perfume = null,
  sizes = DEFAULT_SIZES,
  preload = false,
  portrait = false,
  compact = false,
}: {
  product: Product;
  // Perfume details: adds the code badge, size line and top notes.
  perfume?: PerfumeInfo | null;
  sizes?: string;
  // For images in the first visible row.
  preload?: boolean;
  // 4:5 image frame, for grids that only hold perfume box photos.
  portrait?: boolean;
  // Small teaser tile (home page): square image, label and title only.
  compact?: boolean;
}) {
  const name = titleCase(product.name);
  const label = titleCase(product.subCategory || product.category);
  // Brand products (Ségôr boxes) are real photos, not cut-out pack shots:
  // they fill the frame instead of sitting on the off-white panel.
  const isPhoto = Boolean(perfume || product.brand_id);

  return (
    // The title link is stretched over the whole card (after:inset-0), so the
    // card is clickable without nesting the Enquire button inside a link.
    <div
      className={cn(
        "@container/card relative h-full flex flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground font-serif",
        "transition-colors hover:border-primary/60",
        "motion-safe:transition motion-safe:duration-150 motion-safe:hover:-translate-y-0.5",
        "has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary has-[a:focus-visible]:ring-offset-2",
      )}
    >
      {perfume?.accentColor && (
        // Thin strip in the colour of the box's label.
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 z-10 h-1"
          style={{ backgroundColor: perfume.accentColor }}
        />
      )}
      {isPhoto ? (
        <div
          className={cn(
            "relative m-2 overflow-hidden rounded-md bg-muted",
            compact
              ? "aspect-square"
              : portrait
                ? "aspect-[4/5]"
                : "aspect-[4/3]",
          )}
        >
          <Image
            alt={name}
            src={product.img}
            fill
            className="object-cover"
            sizes={sizes}
            preload={preload}
            loading={preload ? undefined : "lazy"}
          />
          {perfume?.code && (
            <span
              className="absolute left-2 top-2 rounded-sm border-l-4 bg-card/95 px-2 py-0.5 font-sans text-sm font-bold text-card-foreground shadow-sm"
              style={{ borderLeftColor: perfume.accentColor ?? undefined }}
            >
              {perfume.code}
            </span>
          )}
        </div>
      ) : (
        // Warm off-white panel in both themes. The pack shots have white
        // backgrounds; mix-blend-multiply blends that white into the panel.
        // object-contain never crops the pack.
        <div
          className={cn(
            "relative m-2 rounded-md bg-[#f3ede4] dark:bg-[#efe8de]",
            compact ? "aspect-square" : "aspect-[4/3]",
          )}
        >
          <div className={cn("absolute", compact ? "inset-3" : "inset-4")}>
            <Image
              alt={name}
              src={product.img}
              fill
              className="object-contain mix-blend-multiply"
              sizes={sizes}
              preload={preload}
              loading={preload ? undefined : "lazy"}
            />
          </div>
        </div>
      )}
      <div
        className={cn(
          "flex flex-1 flex-col gap-1",
          compact
            ? "px-3 pb-3 pt-1"
            : "px-3 pb-3 pt-2 @min-[13rem]/card:px-4 @min-[13rem]/card:pb-4",
        )}
      >
        {label && <p className="text-xs text-primary">{label}</p>}
        <h3
          className={cn(
            "font-sans font-bold leading-snug",
            // Narrow cards get a third line so model names aren't cut off.
            compact
              ? "text-base line-clamp-2"
              : "text-base line-clamp-3 @min-[13rem]/card:text-lg @min-[13rem]/card:line-clamp-2",
          )}
        >
          <Link
            href={productHref(product)}
            className="outline-none after:absolute after:inset-0"
          >
            {name}
          </Link>
        </h3>
        {compact ? null : perfume ? (
          <>
            <p className="text-xs text-muted-foreground">
              {perfumeLabel(perfume)}
            </p>
            {perfume.topNotes.length > 0 && (
              <p className="text-sm line-clamp-1">
                <span className="text-muted-foreground">Top: </span>
                {perfume.topNotes.join(", ")}
              </p>
            )}
            <p className="text-sm text-muted-foreground line-clamp-2">
              {shortDescription(product)}
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {shortDescription(product)}
          </p>
        )}
        {!compact && (
          // mt-auto keeps the footer at the bottom of a stretched card. The
          // description must not grow instead: line-clamp only adds the
          // ellipsis, so a taller box shows the hidden lines cut off.
          <div className="mt-auto pt-3">
            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
              {/* Narrow cards (two per row on phones) drop this: the whole
                  card is already a link, and Enquire takes the full width. */}
              <span className="hidden text-sm text-primary whitespace-nowrap @min-[13rem]/card:inline">
                View details →
              </span>
              <Button
                size="sm"
                className="relative z-10 w-full @min-[13rem]/card:w-auto bg-[#1f7a4d] text-white hover:bg-[#19663f] dark:text-white"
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
        )}
      </div>
    </div>
  );
}
