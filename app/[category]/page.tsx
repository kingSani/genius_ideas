import { asc, eq } from "drizzle-orm";
import Header from "../components/Header";
import ProductGrid from "../components/ProductGrid";
import { db } from "../db";
import { productsTable } from "../db/schema";
import { Product, Category } from "../lib/utilities";

const SLUG_TO_CATEGORY: Record<string, Exclude<Category, "ALL">> = {
  "t-shirts": "T-SHIRTS",
  hoodies: "HOODIES",
  caps: "CAPS",
  cases: "CASES",
  "wall-art": "WALL ART",
};

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const dbCategory = SLUG_TO_CATEGORY[slug.toLowerCase()];

  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.category, dbCategory))
    .orderBy(asc(productsTable.id))
    .limit(12);

  const formattedProducts: Product[] = products.map((item) => ({
    id: String(item.id),
    name: item.name,
    tier: item.tier as Product["tier"],
    price: `₦${Number(item.priceNgn).toLocaleString()}`,
    category: item.category as Product["category"],
    tag: item.tag ?? undefined,
    image: item.image,
  }));
  return (
    <>
      <Header />
      <ProductGrid products={formattedProducts} />
    </>
  );
}
