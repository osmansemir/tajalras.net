import Image from "next/image";
import Link from "next/link";
import WhatsappIcon from "@/components/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { productInquiryLink } from "@/lib/site";
import { cn, productHref, shortDescription, titleCase } from "@/lib/utils";
import { Product } from "@/types";

export default function ProductCard({ product }: { product: Product }) {
  return (
    // The title link is stretched over the whole card (after:inset-0), so the
    // card is clickable without nesting the Enquire button inside a link.
    <div
      className={cn(
        "relative flex flex-col",
        "border border-secondary dark:border-primary",
        "hover:ease-in-out duration-150 hover:scale-102",
        "shadow-md/20 dark:shadow-3xl dark:shadow-cyan-600",
        "has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-primary has-[a:focus-visible]:ring-offset-2",
      )}
    >
      <div className="relative w-full aspect-3/2">
        <Image
          alt={`${product.name}-image`}
          src={product.img}
          fill
          className="z-0 object-cover"
          sizes="(max-width: 480px) 100vw, (max-width: 767px) 50vw, (max-width: 1279px) 33vw, (max-width: 1800px) 25vw, 16vw"
          loading="lazy"
        />
      </div>
      <div className="w-full flex flex-col flex-1 p-3 gap-1">
        <h4 className="text-xl font-bold">
          <Link
            href={productHref(product)}
            className="outline-none after:absolute after:inset-0"
          >
            {titleCase(product.name)}
          </Link>
        </h4>
        <p className="font-serif text-sm text-muted-foreground line-clamp-2 flex-1">
          {shortDescription(product)}
        </p>
        <div className="flex items-center justify-between gap-2 pt-2">
          <span className="text-sm text-primary">View details →</span>
          <Button
            size="sm"
            className="relative z-10 bg-green-600 hover:bg-green-500 duration-75 text-white ease-in-out"
            asChild
          >
            <a
              href={productInquiryLink(product)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enquire about ${titleCase(product.name)} on WhatsApp`}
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
