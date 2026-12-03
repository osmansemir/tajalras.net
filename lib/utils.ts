import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

export const generateRandomWidth = () => {
  const num = Math.floor(Math.random() * 40) + 50;
  return `${num}%`;
};

// Ask Cloudinary for a resized, auto-format (WebP/AVIF) and auto-quality
// version of an image. Non-Cloudinary URLs (such as local /images/... paths)
// are returned unchanged.
// TRANSITION: product images are moving to local files in /public. Once the
// migration supabase/migrations/20261203000000_products_local_images.sql is
// applied, no Cloudinary URLs remain and this helper can be removed.
export const cloudinaryUrl = (src: string, width: number) => {
  if (!src.includes("res.cloudinary.com") || !src.includes("/image/upload/")) {
    return src;
  }
  return src.replace(
    "/image/upload/",
    `/image/upload/f_auto,q_auto,w_${width}/`,
  );
};

// Short joining words stay lowercase unless they start the text.
const SMALL_WORDS = /(\s)(And|Or|Of|The|For|In|On|With|A|An|To)(?=\s|$)/g;

// "construction steel" -> "Construction Steel",
// "detergents and soaps" -> "Detergents and Soaps".
export const titleCase = (str: string) =>
  str
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .replace(SMALL_WORDS, (_, space: string, word: string) =>
      space + word.toLowerCase(),
    );

// Product URLs look like /products/9-construction-steel. The leading id is
// what's looked up; the name part is for readability and SEO.
export const productSlug = (product: { id: number; name: string }) =>
  `${product.id}-${generateSlug(product.name)}`;

export const productHref = (product: { id: number; name: string }) =>
  `/products/${productSlug(product)}`;

// Card text: the hand-written short_desc, or for products without one, the
// first sentence of the full description cut to ~90 characters.
export const shortDescription = (product: {
  desc: string;
  short_desc: string | null;
}) => {
  if (product.short_desc?.trim()) return product.short_desc.trim();
  const firstSentence = product.desc.split(/(?<=[.;!?])\s|\n/)[0].trim();
  return firstSentence.length > 90
    ? `${firstSentence.slice(0, 87).trimEnd()}...`
    : firstSentence;
};
