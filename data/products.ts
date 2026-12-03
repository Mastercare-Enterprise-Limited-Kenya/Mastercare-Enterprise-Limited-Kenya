export type ProductCategory =
  | "Herbicides"
  | "Insecticides"
  | "Fungicides"
  | "Fertilizers & Foliar Feeds"
  | "Certified Seeds"
  | "Spraying Equipment"
  | "Other Products";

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

export const categories: ProductCategory[] = [
  "Herbicides",
  "Insecticides",
  "Fungicides",
  "Fertilizers & Foliar Feeds",
  "Certified Seeds",
  "Spraying Equipment",
  "Other Products"
];

export const cropTypes: string[] = [];

const confirmBeforeOrder = "Contact Mastercare to confirm current availability, exact product details and price before ordering.";
const labelNotice = "Follow only the instructions on the original product label supplied with the product. Do not rely on online catalogue text for application rates.";
const safetyNotice = "Follow the manufacturer's safety directions and use the protective equipment specified on the product label.";
const complianceNotice = "Verify the current Kenyan registration and approved product label where applicable before purchase or use.";

export const products: FarmProduct[] = [
  {
    id: "e0ae8273-e0ad-4f74-bd13-acbfc30f2557",
    slug: "septozyme-sewage-treatment-250g",
    name: "Septozyme Sewage Treatment 250g",
    brand: "Septozyme",
    category: "Other Products",
    activeIngredient: "Biological sewage and septic treatment product · 250g",
    crops: [],
    targets: ["Septic tanks", "Sewage treatment"],
    packSizes: [{ label: "250g", price: 4999, originalPrice: 4999 }],
    stock: "Enquire",
    rating: 0,
    reviews: 0,
    description: "Septozyme sewage treatment product in a 250g pack. " + confirmBeforeOrder,
    dosage: labelNotice,
    safety: safetyNotice,
    compliance: complianceNotice,
    icon: "🧫",
    imageUrl: "https://imaginecare.co.ke/wp-content/uploads/2023/05/Septozyme-BFB-250g-222x300.png"
  },
  {
    id: "2ef17fc4-97df-445c-a8f6-e8a2791e5403",
    slug: "doom-insecticide-spray-100ml",
    name: "Doom Insecticide Spray 100ml",
    brand: "Doom",
    category: "Insecticides",
    activeIngredient: "Household insecticide aerosol · 100ml",
    crops: [],
    targets: ["Household insect pests"],
    packSizes: [{ label: "100ml", price: 1000, originalPrice: 1000 }],
    stock: "Enquire",
    rating: 0,
    reviews: 0,
    description: "Doom insecticide spray in a 100ml pack. " + confirmBeforeOrder,
    dosage: labelNotice,
    safety: safetyNotice,
    compliance: complianceNotice,
    icon: "🪰",
    imageUrl: "https://healthhub.ke/image/cache/catalog/hh_products/First%20Aid/MORTEIN%20DOOM%20100ML-1000x1000.jpg"
  },
  {
    id: "3c6b5d07-5498-47e3-bff9-60c81f981752",
    slug: "gold-chance-fertilizer-1l",
    name: "Gold Chance Fertilizer 1L",
    brand: "Gold Chance",
    category: "Fertilizers & Foliar Feeds",
    activeIngredient: "Liquid flower and fruit fertilizer · 1L",
    crops: [],
    targets: ["Plant nutrition"],
    packSizes: [{ label: "1L", price: 2000, originalPrice: 2000 }],
    stock: "Enquire",
    rating: 0,
    reviews: 0,
    description: "Gold Chance liquid fertilizer in a 1 litre pack. " + confirmBeforeOrder,
    dosage: labelNotice,
    safety: safetyNotice,
    compliance: complianceNotice,
    icon: "🌿",
    imageUrl: "https://dashboard.cendco.co.ke/assets/images/products/1776076151_4ab41a52e9694c2d.jpg"
  },
  {
    id: "26a2a528-27d9-4324-a6d2-652c82ecd410",
    slug: "kmax-italy-20l-manual-knapsack-sprayer",
    name: "KMAX Italy 20L Manual Knapsack Sprayer",
    brand: "KMAX Italy",
    category: "Spraying Equipment",
    activeIngredient: "Manual knapsack sprayer · 20L",
    crops: [],
    targets: ["Spraying equipment"],
    packSizes: [{ label: "20L", price: 2699, originalPrice: 2699 }],
    stock: "Enquire",
    rating: 0,
    reviews: 0,
    description: "KMAX Italy manual knapsack sprayer with 20 litre capacity. " + confirmBeforeOrder,
    dosage: "Follow the equipment manufacturer's assembly, operation and cleaning instructions.",
    safety: "Wear suitable protective equipment when handling spray mixtures and follow the product label.",
    compliance: "Confirm model, accessories, warranty and availability with Mastercare before ordering.",
    icon: "🧴",
    imageUrl: "https://ke.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/09/8709923/1.jpg?6067="
  },
  {
    id: "f88def75-ee83-40a0-b309-727b5bd3ddb0",
    slug: "emerald-200-sc-insecticide-100ml",
    name: "Emerald 200 SC Insecticide 100ml",
    brand: "Emerald",
    category: "Insecticides",
    activeIngredient: "Insecticide suspension concentrate · 100ml",
    crops: [],
    targets: [],
    packSizes: [{ label: "100ml", price: 850, originalPrice: 850 }],
    stock: "Enquire",
    rating: 0,
    reviews: 0,
    description: "Emerald 200 SC insecticide in a 100ml pack. Confirm the exact formulation and label with Mastercare before ordering.",
    dosage: labelNotice,
    safety: safetyNotice,
    compliance: complianceNotice,
    icon: "🐛"
  }
];

export const formatKES = (amount: number) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(amount);
