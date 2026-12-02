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
