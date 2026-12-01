"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/app/db";
import { orderItemsTable, ordersTable } from "@/app/db/schema";
import { getCurrentUser } from "@/app/lib/auth/session";
import { siteUrl } from "@/app/lib/env";
import { generateReference } from "@/app/lib/orders";
import { initializeTransaction } from "@/app/lib/paystack";
import { priceCart, type CartInput, type Quote } from "@/app/lib/pricing";
import { NIGERIAN_STATES } from "@/app/lib/utilities";

const cartSchema = z
  .array(
    z.object({
      productId: z.number().int().positive(),
      size: z.string().max(10).nullable().optional(),
      quantity: z.number().int().min(1).max(99),
    }),
  )
  .max(50);

/** Re-prices a cart from the DB so the UI never shows stale/forged prices. */
export async function quoteCart(inputs: CartInput[]): Promise<Quote> {
  const parsed = cartSchema.safeParse(inputs);
  return priceCart(parsed.success ? parsed.data : []);
}

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.email("Enter a valid email address.").transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{6,19}$/, "Enter a valid phone number."),
  address: z.string().trim().min(5, "Enter your delivery address."),
  city: z.string().trim().min(2, "Enter your city."),
  state: z.enum(NIGERIAN_STATES, { error: "Choose a delivery state." }),
  notes: z.string().trim().max(500).optional(),
});

export type CheckoutState = { error?: string; fields?: Record<string, string> };

export async function startCheckout(
  _: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const fields = { ...raw };
  delete fields.cart;

  const form = checkoutSchema.safeParse(raw);
  if (!form.success) return { error: form.error.issues[0].message, fields };

  let cartInput: CartInput[];
  try {
    const parsedCart = cartSchema.parse(JSON.parse(raw.cart ?? "[]"));
    cartInput = parsedCart;
  } catch {
    return { error: "Your bag could not be read. Refresh and try again.", fields };
  }

  const quote = await priceCart(cartInput);
  if (quote.lines.length === 0) return { error: "Your bag is empty.", fields };
  if (quote.hasIssues) {
    return {
      error: "Some items in your bag are unavailable. Review your bag and try again.",
      fields,
    };
  }

  const user = await getCurrentUser();
  const reference = generateReference();
  const orderId = crypto.randomUUID();
  const d = form.data;

  await db.batch([
    db.insert(ordersTable).values({
      id: orderId,
      reference,
      userId: user?.id ?? null,
      customerName: d.name,
      email: d.email,
      phone: d.phone,
      addressLine: d.address,
      city: d.city,
      state: d.state,
      notes: d.notes || null,
      subtotalNgn: quote.subtotalNgn,
      shippingNgn: quote.shippingNgn,
      totalNgn: quote.totalNgn,
      status: "pending",
    }),
    db.insert(orderItemsTable).values(
      quote.lines.map((l) => ({
        orderId,
        productId: l.productId,
        name: l.name,
        image: l.image,
        category: l.category,
        size: l.size,
        unitPriceNgn: l.unitPriceNgn,
        quantity: l.quantity,
      })),
    ),
  ]);

  let authorizationUrl: string;
  try {
    const tx = await initializeTransaction({
      email: d.email,
      amountNgn: quote.totalNgn,
      reference,
      callbackUrl: `${siteUrl()}/checkout/verify`,
      metadata: { orderId, customer: d.name },
    });
    authorizationUrl = tx.authorization_url;
  } catch (err) {
    console.error("[paystack] initialize failed", err);
    await db
      .update(ordersTable)
      .set({ status: "failed", updatedAt: new Date() })
      .where(eq(ordersTable.id, orderId));
    return {
      error: "We couldn't start the payment. Please try again in a moment.",
      fields,
    };
  }

  redirect(authorizationUrl);
}
