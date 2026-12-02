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
// version of an image. Non-Cloudinary URLs are returned unchanged.
export const cloudinaryUrl = (src: string, width: number) => {
  if (!src.includes("res.cloudinary.com") || !src.includes("/image/upload/")) {
    return src;
  }
  return src.replace(
    "/image/upload/",
    `/image/upload/f_auto,q_auto,w_${width}/`,
  );
};
