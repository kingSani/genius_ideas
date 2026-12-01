"use server";

import { and, count, eq, ne } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/app/db";
import {
  enquiriesTable,
  ordersTable,
  productsTable,
  usersTable,
} from "@/app/db/schema";
import { requireAdmin } from "@/app/lib/auth/session";
import { PRODUCTS_TAG } from "@/app/lib/catalog";
import { MAX_UPLOAD_BYTES, uploadProductImage } from "@/app/lib/cloudinary";
import { confirmPayment } from "@/app/lib/orders";
import {
  ALLOWED_IMAGE_HOSTS,
  FULFILMENT_STATUSES,
  PRODUCT_CATEGORIES,
  PRODUCT_TIERS,
} from "@/app/lib/utilities";

/* ------------------------------ products ------------------------------ */

export type ProductFormState = { error?: string };

const productSchema = z.object({
  name: z.string().trim().min(2, "Enter a product name."),
  category: z.enum(PRODUCT_CATEGORIES as [string, ...string[]], {
    error: "Choose a category.",
  }),
  tier: z.enum(PRODUCT_TIERS as [string, ...string[]], { error: "Choose a tier." }),
  priceNgn: z.coerce
    .number({ error: "Enter a price in naira." })
    .int("Price must be a whole number of naira.")
    .min(100, "Price must be at least ₦100.")
    .max(10_000_000, "Price is too high."),
  tag: z.string().trim().max(30).optional(),
  description: z.string().trim().max(1500).optional(),
  imageUrl: z.string().trim().optional(),
});

function validImageUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && ALLOWED_IMAGE_HOSTS.includes(u.hostname);
  } catch {
    return false;
  }
}

export async function saveProduct(
  id: number | null,
  _: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  let image = d.imageUrl ?? "";
  const file = formData.get("imageFile");
  if (file instanceof File && file.size > 0) {
    if (!file.type.startsWith("image/")) return { error: "Upload must be an image." };
    if (file.size > MAX_UPLOAD_BYTES) return { error: "Image must be under 5 MB." };
    try {
      image = await uploadProductImage(file);
    } catch (err) {
      console.error("[cloudinary] upload failed", err);
      return { error: "Image upload failed. Check your Cloudinary settings." };
    }
  }

  if (!image) return { error: "Add a product image (upload a file or paste a URL)." };
  if (!validImageUrl(image)) {
    return {
      error: `Image URL must be https and hosted on: ${ALLOWED_IMAGE_HOSTS.join(", ")}.`,
    };
  }

  const values = {
    name: d.name,
    category: d.category,
    tier: d.tier,
    priceNgn: d.priceNgn,
    tag: d.tag || null,
    description: d.description || null,
    image,
    inStock: formData.get("inStock") === "on",
  };

  if (id === null) {
    await db.insert(productsTable).values({
      ...values,
      publicId: `manual__${Date.now().toString(36)}`,
    });
  } else {
    await db.update(productsTable).set(values).where(eq(productsTable.id, id));
  }

  updateTag(PRODUCTS_TAG);
  redirect("/admin/products");
}

export async function toggleStock(id: number) {
  await requireAdmin();
  const [p] = await db
    .select({ inStock: productsTable.inStock })
    .from(productsTable)
    .where(eq(productsTable.id, id))
    .limit(1);
  if (!p) return;
  await db
    .update(productsTable)
    .set({ inStock: p.inStock === false })
    .where(eq(productsTable.id, id));
  updateTag(PRODUCTS_TAG);
  revalidatePath("/admin/products");
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  // Past orders keep their snapshot (product_id is set null on delete).
  await db.delete(productsTable).where(eq(productsTable.id, id));
  updateTag(PRODUCTS_TAG);
  revalidatePath("/admin/products");
}

/* ------------------------------- orders ------------------------------- */

export async function updateOrderStatus(orderId: string, formData: FormData) {
  await requireAdmin();
  const next = String(formData.get("status") ?? "");
  if (!(FULFILMENT_STATUSES as string[]).includes(next)) return;

  const [order] = await db
    .select({ status: ordersTable.status })
    .from(ordersTable)
    .where(eq(ordersTable.id, orderId))
    .limit(1);
  if (!order) return;

  // Unpaid orders can only be cancelled — "paid" must come from Paystack.
  if ((order.status === "pending" || order.status === "failed") && next !== "cancelled") {
    return;
  }

  await db
    .update(ordersTable)
    .set({ status: next, updatedAt: new Date() })
    .where(eq(ordersTable.id, orderId));
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
}

/** Re-checks a pending order with Paystack (e.g. if a webhook was missed). */
export async function reverifyOrder(orderId: string) {
  await requireAdmin();
  const [order] = await db
    .select({ reference: ordersTable.reference })
    .from(ordersTable)
    .where(eq(ordersTable.id, orderId))
    .limit(1);
  if (!order) return;
  try {
    await confirmPayment(order.reference);
  } catch (err) {
    console.error("[paystack] admin re-verify failed", err);
  }
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
}

/* -------------------------------- users ------------------------------- */

async function activeAdminCountExcluding(userId: string) {
  const [{ n }] = await db
    .select({ n: count() })
    .from(usersTable)
    .where(
      and(
        eq(usersTable.role, "admin"),
        eq(usersTable.isActive, true),
        ne(usersTable.id, userId),
      ),
    );
  return n;
}

export async function setUserRole(userId: string, role: "customer" | "admin") {
  const me = await requireAdmin();
  if (userId === me.id) return; // never change your own role
  await db.update(usersTable).set({ role }).where(eq(usersTable.id, userId));
  revalidatePath("/admin/users");
}

export async function setUserActive(userId: string, isActive: boolean) {
  const me = await requireAdmin();
  if (userId === me.id) return; // never lock yourself out
  if (!isActive && (await activeAdminCountExcluding(userId)) === 0) {
    const [target] = await db
      .select({ role: usersTable.role })
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);
    if (target?.role === "admin") return; // keep at least one active admin
  }
  await db.update(usersTable).set({ isActive }).where(eq(usersTable.id, userId));
  revalidatePath("/admin/users");
}

/* ------------------------------ enquiries ----------------------------- */

export async function setEnquiryStatus(id: number, status: "new" | "contacted" | "closed") {
  await requireAdmin();
  await db.update(enquiriesTable).set({ status }).where(eq(enquiriesTable.id, id));
  revalidatePath("/admin/enquiries");
}

export async function deleteEnquiry(id: number) {
  await requireAdmin();
  await db.delete(enquiriesTable).where(eq(enquiriesTable.id, id));
  revalidatePath("/admin/enquiries");
}
