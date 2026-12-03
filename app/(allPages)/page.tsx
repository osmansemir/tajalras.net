import type { Metadata } from "next";
import { Suspense } from "react";
import BrandSection from "@/components/brands/brand-section";
import CategorySection from "@/components/category-section";
import ContactSection from "@/components/contact-section";
import FeaturedSection from "@/components/featured-section";
import HeroSection, { HERO_TEXT } from "@/components/hero-section";
import ProductSkeleton from "@/components/skeletons/products-skeleton";
import Story from "@/components/story-section";
import TrustStrip from "@/components/trust-strip";

export const metadata: Metadata = {
  // absolute: skip the "%s | Taj Alras" template from the root layout.
  title: {
    absolute:
      "Taj Alras Goods Wholesalers | Wholesale supply in Dubai since 2003",
  },
  description: HERO_TEXT,
};

export default function Home() {
  return (
    <main role="main" className="flex-1 pt-10 pb-16 space-y-14">
      <HeroSection />
      <TrustStrip />
      <CategorySection />
      <Suspense fallback={null}>
        <BrandSection />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-5xl">
            <ProductSkeleton numberOfItems={4} />
          </div>
        }
      >
        <FeaturedSection />
      </Suspense>
      <Story />
      <ContactSection />
    </main>
  );
}
