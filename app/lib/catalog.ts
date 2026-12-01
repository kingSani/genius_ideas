import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/app/db";
import { productsTable, type DbProduct } from "@/app/db/schema";
import { formatNgn, type Product, type ProductCategory } from "./utilities";

export const PRODUCTS_TAG = "products";
export const STORE_PAGE_SIZE = 12;
export const HOME_LIMIT = 8;

export function toProduct(row: DbProduct): Product {
  return {
    id: String(row.id),
    name: row.name,
    tier: row.tier as Product["tier"],
    price: formatNgn(row.priceNgn),
    priceNgn: row.priceNgn,
    category: row.category as Product["category"],
    tag: row.tag ?? undefined,
    image: row.image,
    description: row.description ?? undefined,
    inStock: row.inStock !== false,
  };
}

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function getProducts(opts: {
  category?: ProductCategory;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ products: Product[]; total: number }> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);

  const pageSize = opts.pageSize ?? STORE_PAGE_SIZE;
  const page = Math.max(1, opts.page ?? 1);
  const q = opts.q?.trim();

  const where = and(
    opts.category ? eq(productsTable.category, opts.category) : undefined,
    q
      ? or(
          ilike(productsTable.name, `%${escapeLike(q)}%`),
          ilike(productsTable.category, `%${escapeLike(q)}%`),
        )
      : undefined,
  );

  const [rows, [{ count }]] = await Promise.all([
    db
      .select()
      .from(productsTable)
      .where(where)
      .orderBy(asc(productsTable.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ count: sql<number>`count(*)::int` }).from(productsTable).where(where),
  ]);

  return { products: rows.map(toProduct), total: count };
}

export async function getProduct(id: number): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);

  const [row] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, id))
    .limit(1);
  return row ? toProduct(row) : null;
}

export async function getRelatedProducts(
  category: ProductCategory,
  excludeId: number,
): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PRODUCTS_TAG);

  const rows = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.category, category))
    .orderBy(desc(productsTable.id))
    .limit(5);
  return rows
    .filter((r) => r.id !== excludeId)
    .slice(0, 4)
    .map(toProduct);
}
