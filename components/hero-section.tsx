import Link from "next/link";
import LazyGlobe from "@/components/lazy-globe";
import WhatsappIcon from "@/components/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { quoteWhatsappLink } from "@/lib/site";

export const HERO_TEXT =
  "Food, household and personal care, construction materials and more — sourced through a trusted global supplier network and delivered reliably.";

export default function HeroSection() {
  return (
    <section className="mx-auto w-full max-w-5xl px-5 grid gap-10 md:grid-cols-2 md:items-center">
      <div>
        <p className="text-sm text-primary">
          Taj Alras Goods Wholesalers L.L.C.
        </p>
        <h1 className="mt-3 font-sans text-4xl md:text-5xl text-balance">
          Wholesale supply for UAE businesses since 2003
        </h1>
        <p className="mt-4 text-muted-foreground">{HERO_TEXT}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/products">Browse products</Link>
          </Button>
          <Button asChild variant="outline">
            <a
              href={quoteWhatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsappIcon />
              Get a quote on WhatsApp
            </a>
          </Button>
        </div>
      </div>
      <div className="flex flex-col items-center gap-3">
        {/* Reserves a square for the globe so nothing shifts while it loads. */}
        <div className="relative w-full max-w-[400px] aspect-square">
          <LazyGlobe />
        </div>
        <p className="text-sm text-center text-muted-foreground">
          Connecting you to trusted suppliers across the globe
        </p>
      </div>
    </section>
  );
}
