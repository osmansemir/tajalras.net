export type Product = {
  name: string;
  id: number;
  desc: string;
  short_desc: string | null;
  img: string;
  category: string;
  subCategory: string;
};

export type Category = {
  category: string;
  subCategories: string[];
};

export type RawCategory = {
  category: string;
  subCategory: string;
};

export type CategoryMap = Record<string, Category>;
