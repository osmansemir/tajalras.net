import { productHref, titleCase } from "@/lib/utils";

export const SITE_URL = "https://tajalras.net";

export const WHATSAPP_NUMBER = "971586425868";

export const whatsappLink = (text?: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}` +
  (text ? `?text=${encodeURIComponent(text)}` : "");

// WhatsApp chat pre-filled with an enquiry about one product.
export const productInquiryLink = (product: { id: number; name: string }) =>
  whatsappLink(
    `Hi, I'm interested in ${titleCase(product.name)} (${SITE_URL}${productHref(product)}).`,
  );

// WhatsApp chat pre-filled with a quote request for one model of a machine.
export const modelQuoteLink = (
  product: { id: number; name: string },
  code: string,
) =>
  whatsappLink(
    `Hi, I'd like a quote for the ${titleCase(product.name)}, model ${code} (${SITE_URL}${productHref(product)}).`,
  );

// Contact details shown on /contact and the home page contact section.
// Bracketed values are placeholders until the real details are provided.
export const CONTACT = {
  email: "saeed@tajalras.net",
  whatsappDisplay: "+971 58 642 5868",
  address: "[Street address, Area], Dubai, UAE", // TODO: real address
  hours: "[Mon–Sat, 9:00–18:00]", // TODO: real opening hours
  mapEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d1173.607328455186!2d55.3049490616334!3d25.2677633191771!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sae!4v1796291531643!5m2!1sen!2sae",
  // Directions to the same point as the embed above.
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=25.2677633,55.3049491",
};

// WhatsApp chat pre-filled with a quote request.
export const quoteWhatsappLink = () =>
  whatsappLink("Hi Taj Alras, I'd like a quote for: ");

export const quoteMailtoLink = () =>
  `mailto:${CONTACT.email}?subject=Quote%20request`;

export const brandHref = (brand: { slug: string }) => `/brands/${brand.slug}`;

// WhatsApp chat pre-filled with a wholesale enquiry about a brand.
export const brandInquiryLink = (brand: { name: string }) =>
  whatsappLink(
    `Hi Taj Alras, I'd like a wholesale quote for ${brand.name} fragrances.`,
  );

// Taj Alras's own fragrance brand, featured on the home page and in the nav.
export const OWN_BRAND_SLUG = "segor";
