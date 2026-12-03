import Image from "next/image";
import { cn } from "@/lib/utils";
import { Brand } from "@/types";

// The logo is a black wordmark on white, so it always sits on a cream panel
// that stays cream in light and dark mode. mix-blend-multiply turns the
// logo's white background into the panel colour, and the wide frame crops
// the empty space above and below the wordmark.
export default function BrandLogo({
  brand,
  className,
  preload = false,
  sizes = "(max-width: 768px) 90vw, 480px",
}: {
  brand: Pick<Brand, "name" | "logo_url">;
  className?: string;
  preload?: boolean;
  sizes?: string;
}) {
  // A <span> (display:block) so the logo can sit inside an <h1>.
  return (
    <span
      className={cn(
        "relative block aspect-[5/2] w-full overflow-hidden rounded-lg bg-[#f4efe8]",
        className,
      )}
    >
      {brand.logo_url ? (
        <Image
          src={brand.logo_url}
          alt={`${brand.name} Fragrance`}
          fill
          className="object-cover mix-blend-multiply"
          sizes={sizes}
          preload={preload}
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center font-sans text-4xl text-[#1c1c1c]">
          {brand.name}
        </span>
      )}
    </span>
  );
}
