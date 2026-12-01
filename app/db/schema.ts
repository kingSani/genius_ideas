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
  description: p.text("description"),
  inStock: p.boolean("in_stock").default(true),
  createdAt: p.timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const usersTable = p.pgTable("users", {
  id: p.uuid("id").primaryKey().defaultRandom(),
  name: p.text("name").notNull(),
  email: p.text("email").notNull().unique(),
  passwordHash: p.text("password_hash").notNull(),
  /** "customer" | "admin" */
  role: p.text("role").notNull().default("customer"),
  isActive: p.boolean("is_active").notNull().default(true),
  createdAt: p.timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  lastLoginAt: p.timestamp("last_login_at", { withTimezone: true }),
});

export const ordersTable = p.pgTable(
  "orders",
  {
    id: p.uuid("id").primaryKey().defaultRandom(),
    /** Also used as the Paystack transaction reference. */
    reference: p.text("reference").notNull().unique(),
    userId: p.uuid("user_id").references(() => usersTable.id, { onDelete: "set null" }),
    customerName: p.text("customer_name").notNull(),
    email: p.text("email").notNull(),
    phone: p.text("phone").notNull(),
    addressLine: p.text("address_line").notNull(),
    city: p.text("city").notNull(),
    state: p.text("state").notNull(),
    notes: p.text("notes"),
    subtotalNgn: p.integer("subtotal_ngn").notNull(),
    shippingNgn: p.integer("shipping_ngn").notNull(),
    totalNgn: p.integer("total_ngn").notNull(),
    /** pending | paid | processing | shipped | delivered | cancelled | failed */
    status: p.text("status").notNull().default("pending"),
    paystackTransactionId: p.text("paystack_transaction_id"),
    paymentChannel: p.text("payment_channel"),
    paidAt: p.timestamp("paid_at", { withTimezone: true }),
    createdAt: p.timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: p.timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    p.index("orders_user_idx").on(t.userId),
    p.index("orders_status_idx").on(t.status),
    p.index("orders_created_idx").on(t.createdAt),
  ],
);

export const orderItemsTable = p.pgTable(
  "order_items",
  {
    id: p.serial("id").primaryKey(),
    orderId: p
      .uuid("order_id")
      .notNull()
      .references(() => ordersTable.id, { onDelete: "cascade" }),
    productId: p.integer("product_id").references(() => productsTable.id, {
      onDelete: "set null",
    }),
    // Snapshot of the product at purchase time
    name: p.text("name").notNull(),
    image: p.text("image").notNull(),
    category: p.text("category").notNull(),
    size: p.text("size"),
    unitPriceNgn: p.integer("unit_price_ngn").notNull(),
    quantity: p.integer("quantity").notNull(),
  },
  (t) => [p.index("order_items_order_idx").on(t.orderId)],
);

export const enquiriesTable = p.pgTable("enquiries", {
  id: p.serial("id").primaryKey(),
  name: p.text("name").notNull(),
  email: p.text("email").notNull(),
  phone: p.text("phone"),
  organisation: p.text("organisation"),
  quantity: p.text("quantity"),
  details: p.text("details").notNull(),
  /** new | contacted | closed */
  status: p.text("status").notNull().default("new"),
  createdAt: p.timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type DbProduct = typeof productsTable.$inferSelect;
export type DbUser = typeof usersTable.$inferSelect;
export type DbOrder = typeof ordersTable.$inferSelect;
export type DbOrderItem = typeof orderItemsTable.$inferSelect;
export type DbEnquiry = typeof enquiriesTable.$inferSelect;
