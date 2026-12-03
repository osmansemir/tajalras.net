import Link from "next/link";
import TajAlrasLogo from "@/components/taj-alras-logo";
import { CONTACT, whatsappLink } from "@/lib/site";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Footer() {
  return (
    <footer role="contentinfo" className="shrink-0 border-t bg-card">
      <div className="mx-auto w-full max-w-5xl px-5 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <TajAlrasLogo className="size-9 text-yellow-500" />
            <span className="font-sans text-xl font-bold">Taj Alras</span>
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">
            Trusted partners. Global reach. Reliable supply.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="font-semibold text-sm">Links</h2>
          <ul className="mt-2 text-sm text-muted-foreground">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="inline-block py-1 hover:text-primary hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-semibold text-sm">Contact</h2>
          <ul className="mt-2 text-sm text-muted-foreground">
            <li>
              <a
                href={`mailto:${CONTACT.email}`}
                className="inline-block break-all py-1 hover:text-primary hover:underline"
              >
                {CONTACT.email}
              </a>
            </li>
            <li>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block py-1 hover:text-primary hover:underline"
              >
                {CONTACT.whatsappDisplay}
              </a>
            </li>
            <li>
              <address className="py-1 not-italic">{CONTACT.address}</address>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-5xl px-5 py-4 text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Taj Alras Goods Wholesalers L.L.C.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
}
