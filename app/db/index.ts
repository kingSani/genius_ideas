import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { Product, ProductTier, Category } from "../lib/utilities";

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle({ client: sql });

export async function getProducts(): Promise<Product[]> {
  const rows = await sql`
    SELECT id, name, tier, price_ngn, category, tag, image
    FROM products
    WHERE in_stock = TRUE
    ORDER BY id ASC;
  `;

  return rows.map((row) => ({
    id: String(row.id),
    name: row.name as string,
    tier: row.tier as ProductTier,
    price: `₦${Number(row.price_ngn).toLocaleString()}`,
    category: row.category as Exclude<Category, "ALL">,
    tag: (row.tag as string | null) ?? undefined,
    image: row.image as string,
  }));
}
