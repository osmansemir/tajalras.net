import Link from "next/link";
import { Button } from "./ui/button";
import WhatsappIcon from "./whatsapp-icon";
import { CONTACT, whatsappLink } from "@/lib/site";

export default function ContactSection() {
  return (
    <section
      id="contact"
      className="w-full flex justify-center flex-col gap-5  border-t px-5 bg-accent mt-5 py-10  "
    >
      <div className="w-full mx-auto prose-h2:font-normal prose dark:prose-invert dark:text-foreground">
        <h2 className="text-lg text-pretty max-md:text-center">CONTACT US</h2>
        <p>Let’s Build Something Reliable Together</p>

        <p>
          Whether you’re looking for dependable supply, long-term partnership,
          or simply want to learn more about how we work, Taj Alras is here to
          connect. Our team is ready to support your business with trusted
          products and responsive service—locally and globally.
        </p>

        <p>
          Get in touch with us today and let’s start a conversation built on
          trust.
        </p>
        <p>
          <strong>Email: </strong>
          <Link href={`mailto:${CONTACT.email}`} className="underline">
            {CONTACT.email}
          </Link>
        </p>
        <p>
          <strong>Whatsapp: </strong> {CONTACT.whatsappDisplay}
        </p>
      </div>
      <div className="flex flex-col sm:flex-row sm:justify-center gap-3">
        <Button
          className="bg-green-600 hover:bg-green-500 duration-75 dark:text-white ease-in-out"
          asChild
        >
          <Link href={whatsappLink()}>
            <WhatsappIcon />
            Whatsapp
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/contact">More contact options</Link>
        </Button>
      </div>
    </section>
  );
}
