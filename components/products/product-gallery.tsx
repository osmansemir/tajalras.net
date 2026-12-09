"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ProductImage } from "@/types";

// Product photos: one large image, with thumbnails to switch when there is
// more than one. The catalogue photos have white backgrounds, so the frame
// stays white in dark mode too.
export default function ProductGallery({
  images,
  name,
}: {
  images: ProductImage[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];
  if (!current) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-4/3 w-full overflow-hidden rounded-sm border bg-white">
        <Image
          key={current.src}
          alt={current.alt ?? name}
          src={current.src}
          fill
          preload={active === 0}
          className="object-contain p-2"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>

      {images.length > 1 && (
        <div className="flex gap-3">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              aria-label={`Show photo ${index + 1}`}
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={cn(
                "relative aspect-4/3 w-24 overflow-hidden rounded-sm border bg-white transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                index === active
                  ? "border-primary ring-1 ring-primary"
                  : "border-border opacity-70 hover:opacity-100",
              )}
            >
              <Image
                alt=""
                src={image.src}
                fill
                className="object-contain p-1"
                sizes="96px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
