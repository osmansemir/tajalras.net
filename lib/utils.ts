import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// "Ségôr 7.01" -> "segor-7-01": accents are stripped and dots become
// dashes before anything else that isn't a letter, digit or dash is dropped.
export const generateSlug = (title: string) => {
  return title
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\./g, "-")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

export const generateRandomWidth = () => {
  const num = Math.floor(Math.random() * 40) + 50;
  return `${num}%`;
};

// Short joining words stay lowercase unless they start the text.
const SMALL_WORDS = /(\s)(And|Or|Of|The|For|In|On|With|A|An|To)(?=\s|$)/g;

// "construction steel" -> "Construction Steel",
// "detergents and soaps" -> "Detergents and Soaps".
// Capitalises the first letter of each word. Words are split on anything
// that isn't a letter, digit or apostrophe, so accented letters inside a word
// stay lowercase ("ségôr" -> "Ségôr", not "SéGôR").
export const titleCase = (str: string) =>
  str
    .replace(
      /(^|[^\p{L}\p{N}'’])(\p{L})/gu,
      (_, before: string, char: string) => before + char.toUpperCase(),
    )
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

// "Eau de Parfum · 50 ml"
export const perfumeLabel = (perfume: {
  concentration: string;
  sizeMl: number | null;
}) =>
  [perfume.concentration, perfume.sizeMl ? `${perfume.sizeMl} ml` : null]
    .filter(Boolean)
    .join(" · ");
