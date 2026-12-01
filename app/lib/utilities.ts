export type Category =
  | "ALL"
  | "T-SHIRTS"
  | "HOODIES"
  | "CAPS"
  | "CASES"
  | "WALL ART";

export const CATEGORIES: Category[] = [
  "ALL",
  "T-SHIRTS",
  "HOODIES",
  "CAPS",
  "CASES",
  "WALL ART",
];

export type ProductTier = "BASIC" | "STANDARD" | "PREMIUM" | "EDITION";

export interface Product {
  id: string;
  name: string;
  tier: ProductTier;
  price: string;
  priceNgn: number;
  category: Exclude<Category, "ALL">;
  tag?: string;
  image: string;
  description?: string;
  inStock: boolean;
}

export const TEE_TIERS: Array<{
  tier: Exclude<ProductTier, "EDITION">;
  price_ngn: number;
  price: string;
}> = [
  { tier: "BASIC", price_ngn: 10000, price: "₦10,000" },
  { tier: "STANDARD", price_ngn: 20000, price: "₦20,000" },
  { tier: "PREMIUM", price_ngn: 30000, price: "₦30,000" },
];

/* ------------------------------------------------------------------ */
/* Store helpers                                                       */
/* ------------------------------------------------------------------ */

export type ProductCategory = Exclude<Category, "ALL">;

export const PRODUCT_CATEGORIES = CATEGORIES.filter(
  (c): c is ProductCategory => c !== "ALL",
);

export const PRODUCT_TIERS: ProductTier[] = [
  "BASIC",
  "STANDARD",
  "PREMIUM",
  "EDITION",
];

/** URL slug <-> category (matches the header navigation links). */
export const CATEGORY_SLUGS: Record<ProductCategory, string> = {
  "T-SHIRTS": "t-shirts",
  HOODIES: "hoodies",
  CAPS: "caps",
  CASES: "cases",
  "WALL ART": "wall-art",
};

export function categoryToSlug(category: ProductCategory): string {
  return CATEGORY_SLUGS[category];
}

export function slugToCategory(slug: string): ProductCategory | null {
  const entry = Object.entries(CATEGORY_SLUGS).find(([, s]) => s === slug);
  return entry ? (entry[0] as ProductCategory) : null;
}

export function categoryHref(category: Category): string {
  return category === "ALL"
    ? "/products"
    : `/products/${CATEGORY_SLUGS[category]}`;
}

export function productHref(product: {
  id: string | number;
  category: ProductCategory;
}): string {
  return `/products/${CATEGORY_SLUGS[product.category]}/${product.id}`;
}

/** Categories that need a size picked before they can go in the bag. */
export const SIZED_CATEGORIES: ProductCategory[] = ["T-SHIRTS", "HOODIES"];
export const APPAREL_SIZES = ["S", "M", "L", "XL", "XXL"] as const;

export function needsSize(category: string): boolean {
  return SIZED_CATEGORIES.includes(category as ProductCategory);
}

export function formatNgn(amount: number): string {
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  });
}

export const ORDER_STATUSES = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "failed",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Statuses an admin can move a paid order between. */
export const FULFILMENT_STATUSES: OrderStatus[] = [
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

/** Statuses that count as revenue. */
export const REVENUE_STATUSES: OrderStatus[] = [
  "paid",
  "processing",
  "shipped",
  "delivered",
];

export const NIGERIAN_STATES = [
  "Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno",
  "Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT (Abuja)","Gombe",
  "Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos",
  "Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto",
  "Taraba","Yobe","Zamfara",
] as const;

/** Only allow images from hosts configured in next.config.ts. */
export const ALLOWED_IMAGE_HOSTS = ["res.cloudinary.com", "images.unsplash.com"];
