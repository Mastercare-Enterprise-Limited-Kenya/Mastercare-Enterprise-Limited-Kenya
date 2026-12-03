export type ProductCategory =
  | "Herbicides"
  | "Insecticides"
  | "Fungicides"
  | "Fertilizers & Foliar Feeds"
  | "Certified Seeds"
  | "Spraying Equipment";

export type FarmProduct = {
  id: string;
  slug?: string;
  name: string;
  brand: string;
  category: ProductCategory;
  activeIngredient: string;
  crops: string[];
  targets: string[];
  packSizes: { label: string; price: number; originalPrice: number }[];
  stock: "In stock" | "Low stock" | "Enquire";
  rating: number;
  reviews: number;
  description: string;
  dosage: string;
  safety: string;
  compliance: string;
  badge?: string;
  icon: string;
  imageUrl?: string;
};

export const categories: ProductCategory[] = [];

export const cropTypes: string[] = [];

export const products: FarmProduct[] = [];

export const formatKES = (amount: number) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(amount);
