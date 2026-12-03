import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  Handshake,
  Store,
  Truck,
  Warehouse,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const INTRO =
  "Taj Alras is a Dubai-based wholesale supplier giving retailers, distributors and commercial clients consistent access to quality goods at competitive prices.";

export const metadata: Metadata = {
  title: "About Us",
  description: INTRO,
};

// Replace with our own photo when available.
const HERO_IMAGE = {
  src: "https://images.pexels.com/photos/380769/pexels-photo-380769.jpeg",
  alt: "Open-plan office with wooden desks and computers, one person working in the background",
};

const TODO = "[TODO]";

const STATS = [
  { value: "2003", label: "Founded" },
  { value: "20+", label: "Years in wholesale" },
  { value: TODO, label: "Product categories" },
  { value: TODO, label: "Business clients" },
];

const TIMELINE = [
  {
    when: "2003",
    text: "Founded as Fly General Trading, a small trading company.",
  },
  {
    when: "[YEAR TODO]",
    text: "Renamed Taj Alras to reflect a renewed vision, a wider product range and more efficient logistics.",
  },
  {
    when: "Today",
    text: "A dependable wholesale partner backed by a strong supplier network and reliable delivery.",
  },
];

const VALUES = [
  {
    icon: Truck,
    title: "Reliable supply",
    text: "A strong global supplier network and dependable delivery, order after order.",
  },
  {
    icon: BadgeCheck,
    title: "Quality at fair prices",
    text: "High-quality goods at competitive wholesale prices.",
  },
  {
    icon: Handshake,
    title: "Long-term partnership",
    text: "Trust, transparency and a customer-first approach.",
  },
];

const AUDIENCES = [
  { icon: Store, label: "Retailers" },
  { icon: Warehouse, label: "Distributors" },
  { icon: Building2, label: "Commercial clients" },
];

export default function About() {
  // Hide unfilled stats on the live site; show them in development.
  const stats =
    process.env.NODE_ENV === "production"
      ? STATS.filter((s) => s.value !== TODO)
      : STATS;

  return (
    <main role="main" className="flex justify-center flex-1 pt-10 pb-16 px-5">
      <div className="w-full max-w-5xl space-y-10 md:space-y-14">
        {/* 1. Hero */}
        <section className="grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm uppercase tracking-wider text-primary">
              About us
            </p>
            <h1 className="mt-2 font-sans text-3xl md:text-4xl text-balance">
              Supplying businesses since 2003
            </h1>
            <p className="mt-4 text-muted-foreground">{INTRO}</p>
          </div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border">
            <Image
              src={HERO_IMAGE.src}
              alt={HERO_IMAGE.alt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 90vw, 512px"
              preload
            />
          </div>
        </section>

        {/* 2. Stats */}
        <section
          aria-label="Taj Alras in numbers"
          className="grid grid-cols-2 gap-4 md:grid-cols-4"
        >
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="h-full rounded-lg border bg-card p-5 text-center"
            >
              <p className="font-sans text-3xl md:text-4xl text-primary">
                {value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </section>

        {/* 3. Our story */}
        <section>
          <h2 className="font-sans text-2xl">Our story</h2>
          <ol className="mt-6 relative border-l-2 border-border ml-2 space-y-8">
            {TIMELINE.map(({ when, text }) => (
              <li key={when} className="relative pl-6">
                <span
                  aria-hidden="true"
                  className="absolute -left-[9px] top-1.5 size-4 rounded-full bg-primary ring-4 ring-background"
                />
                <p className="font-sans text-lg text-primary">{when}</p>
                <p className="mt-1 text-muted-foreground max-w-2xl">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 4. What we stand for */}
        <section>
          <h2 className="font-sans text-2xl">What we stand for</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="h-full flex flex-col gap-3 rounded-lg border bg-card text-card-foreground p-6"
              >
                <Icon className="size-6 text-primary" aria-hidden="true" />
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Who we serve */}
        <section>
          <h2 className="font-sans text-2xl">Who we serve</h2>
          <ul className="mt-6 flex flex-wrap gap-3">
            {AUDIENCES.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm"
              >
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </section>

        {/* 6. CTA */}
        <section className="rounded-xl border bg-accent/40 px-6 py-10 md:px-10 text-center">
          <h2 className="font-sans text-2xl md:text-3xl text-balance">
            Looking for a dependable supplier?
          </h2>
          <p className="mt-3 text-muted-foreground">
            Tell us what you need and we&apos;ll get back to you with prices and
            availability.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/contact">Contact us</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/products">Browse products</Link>
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
