import * as p from "drizzle-orm/pg-core";

export const productsTable = p.pgTable("products", {
  id: p.serial("id").primaryKey(),
  publicId: p.text("public_id").notNull().unique(),
  name: p.text("name").notNull(),
  tier: p.text("tier").notNull(),
  priceNgn: p.integer("price_ngn").notNull(),
  category: p.text("category").notNull(),
  tag: p.text("tag"),
  image: p.text("image").notNull(),
  inStock: p.boolean("in_stock").default(true),
  createdAt: p.timestamp("created_at", { withTimezone: true }).defaultNow(),
});
