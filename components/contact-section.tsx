import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import WhatsappIcon from "@/components/whatsapp-icon";
import { quoteMailtoLink, quoteWhatsappLink } from "@/lib/site";

export default function ContactSection() {
  return (
    <section id="contact" className="mx-auto w-full max-w-5xl px-5">
      <div className="rounded-xl border bg-accent/40 px-6 py-10 md:px-10 text-center">
        <h2 className="font-sans text-2xl md:text-3xl text-balance">
          Looking for a dependable supplier?
        </h2>
        <p className="mt-3 text-muted-foreground">
          Tell us what you need and we&apos;ll get back to you with prices and
          availability.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            asChild
            className="bg-[#1f7a4d] text-white hover:bg-[#19663f] dark:text-white"
          >
            <a
              href={quoteWhatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
            >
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
      </div>
    </section>
  );
}
