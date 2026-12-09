import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import WhatsappIcon from "@/components/whatsapp-icon";
import MapEmbed from "@/components/map-embed";
import { CONTACT, quoteMailtoLink, quoteWhatsappLink } from "@/lib/site";

const INTRO =
  "Wholesale supplier in Dubai since 2003. Tell us what you need and we'll reply with prices and availability.";

export const metadata: Metadata = {
  title: "Contact Us",
  description: INTRO,
};

const FAQS = [
  {
    q: "Is there a minimum order quantity?",
    a: "Minimum quantities depend on the product. Message us on WhatsApp or email us with what you need and we'll confirm the details.",
  },
  {
    q: "Which areas do you deliver to?",
    a: "Delivery depends on your location and order. Get in touch with your delivery location and we'll let you know the options.",
  },
  {
    q: "How quickly do you reply?",
    a: "We reply during our business hours, Monday to Saturday. For the quickest answer, message us on WhatsApp.",
  },
];

function ContactCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="h-full flex flex-col gap-3 rounded-lg border bg-card text-card-foreground p-5">
      <div className="text-primary">{icon}</div>
      <h2 className="font-semibold">{title}</h2>
      <div className="text-muted-foreground text-sm min-w-0">{children}</div>
    </div>
  );
}

export default function Contact() {
  const whatsappHref = quoteWhatsappLink();

  return (
    <main role="main" className="flex justify-center flex-1 pt-10 pb-16 px-5">
      <div className="w-full max-w-5xl space-y-10 md:space-y-14">
        {/* 1. Header band */}
        <section className="rounded-xl border bg-card text-card-foreground px-6 py-10 md:px-10">
          <h1 className="font-sans text-3xl md:text-4xl">Let&apos;s talk supply</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{INTRO}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              asChild
              className="bg-[#1f7a4d] text-white hover:bg-[#19663f] dark:text-white"
            >
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                <WhatsappIcon />
                Chat on WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={quoteMailtoLink()}>
                <Mail />
                Email us
              </a>
            </Button>
          </div>
        </section>

        {/* 2. Contact cards */}
        <section
          aria-label="Contact details"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <ContactCard
            icon={<MessageCircle className="size-6" />}
            title="WhatsApp"
          >
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary"
            >
              {CONTACT.whatsappDisplay}
            </a>
          </ContactCard>
          <ContactCard icon={<Mail className="size-6" />} title="Email">
            <a
              href={`mailto:${CONTACT.email}`}
              className="underline hover:text-primary break-all"
            >
              {CONTACT.email}
            </a>
          </ContactCard>
          <ContactCard icon={<MapPin className="size-6" />} title="Address">
            <address className="not-italic">{CONTACT.address}</address>
          </ContactCard>
          <ContactCard icon={<Clock className="size-6" />} title="Business hours">
            {CONTACT.hours}
          </ContactCard>
        </section>

        {/* 3. Enquiry tips + map */}
        <section className="grid gap-4 md:grid-cols-2 items-stretch">
          <div className="h-full rounded-lg border bg-card text-card-foreground p-6">
            <h2 className="font-sans text-xl">What to include in your message</h2>
            <ul className="mt-4 list-disc pl-5 space-y-2 text-muted-foreground">
              <li>The products you need (names or links from our catalogue)</li>
              <li>Quantities and how often you need them</li>
              <li>Your delivery location</li>
              <li>Your company name and contact person</li>
            </ul>
            <p className="mt-4 text-muted-foreground">
              Not sure what you need?{" "}
              <Link href="/products" className="underline hover:text-primary">
                Browse our products
              </Link>{" "}
              or just send us a message.
            </p>
          </div>

          <div className="h-full flex flex-col gap-3 rounded-lg border bg-card p-3">
            <div className="flex-1">
              <MapEmbed src={CONTACT.mapEmbedUrl || undefined} />
            </div>
            {CONTACT.mapsUrl && (
              <a
                href={CONTACT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start px-2 pb-1 text-sm underline hover:text-primary"
              >
                Get directions
              </a>
            )}
          </div>
        </section>

        {/* 4. FAQ */}
        <section>
          <h2 className="font-sans text-2xl">Frequently asked questions</h2>
          <div className="mt-4 divide-y rounded-lg border bg-card text-card-foreground">
            {FAQS.map(({ q, a }) => (
              <details key={q} className="group px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {q}
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-4 text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
