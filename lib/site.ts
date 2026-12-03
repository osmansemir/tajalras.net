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

// Contact details shown on /contact and the home page contact section.
// Bracketed values are placeholders until the real details are provided.
export const CONTACT = {
  email: "saeed@tajalras.net",
  whatsappDisplay: "+971 58 642 5868",
  address: "[Street address, Area], Dubai, UAE", // TODO: real address
  hours: "[Mon–Sat, 9:00–18:00]", // TODO: real opening hours
  mapEmbedUrl: "", // TODO: Google Maps embed URL (the iframe's src)
  mapsUrl: "", // TODO: Google Maps share link, used for "Get directions"
};

// WhatsApp chat pre-filled with a quote request.
export const quoteWhatsappLink = () =>
  whatsappLink("Hi Taj Alras, I'd like a quote for: ");

export const quoteMailtoLink = () =>
  `mailto:${CONTACT.email}?subject=Quote%20request`;
