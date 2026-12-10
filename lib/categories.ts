import { generateSlug } from "@/lib/utils";

type CategoryGroup = { category: string; subCategories: string[] };

// The top-level category a ?category slug belongs to: the category itself,
// or the parent of a sub-category. Null when nothing matches.
export function selectedCategory(
  slug: string | null,
  categories: CategoryGroup[],
): string | null {
  if (!slug) return null;
  for (const { category, subCategories } of categories) {
    if (generateSlug(category) === slug) return category;
    if (subCategories.some((sub) => generateSlug(sub) === slug)) return category;
  }
  return null;
}
