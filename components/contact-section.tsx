import Link from "next/link";
import { Button } from "./ui/button";
import WhatsappIcon from "./whatsapp-icon";
import { whatsappLink } from "@/lib/site";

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
          <Link href="mailto:saeed@tajalras.net" className="underline">
            saeed@tajalras.net
          </Link>
        </p>
        <p>
          <strong>Whatsapp: </strong> +971 58 642 5868
        </p>
      </div>
      <Button
        className="sm:mx-auto bg-green-600 hover:bg-green-500 duration-75 dark:text-white ease-in-out"
        asChild
      >
        <Link href={whatsappLink()}>
          <WhatsappIcon />
          Whatsapp
        </Link>
      </Button>
    </section>
  );
}
