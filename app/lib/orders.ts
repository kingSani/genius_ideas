import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/app/db";
import { ordersTable } from "@/app/db/schema";
import { verifyTransaction, type PaystackTransaction } from "./paystack";

export function generateReference() {
  return `GI-${Date.now().toString(36).toUpperCase()}-${randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;
}

export type PaymentOutcome =
  | { state: "paid" }
  | { state: "pending" }
  | { state: "failed" }
  | { state: "not_found" }
  | { state: "mismatch" };

/**
 * Applies a Paystack transaction to its order. Safe to call repeatedly (the
 * webhook and the return page can both fire): only a pending/failed order is
 * ever moved to "paid", and only if Paystack confirms the exact amount.
 */
export async function applyTransaction(
  tx: PaystackTransaction,
): Promise<PaymentOutcome> {
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.reference, tx.reference))
    .limit(1);
  if (!order) return { state: "not_found" };

  if (order.status !== "pending" && order.status !== "failed") {
    // Already paid / fulfilled / cancelled — nothing to change.
    return order.status === "cancelled" ? { state: "failed" } : { state: "paid" };
  }

  if (tx.status === "success") {
    if (tx.currency !== "NGN" || tx.amount !== order.totalNgn * 100) {
      console.error(
        `[paystack] amount/currency mismatch for ${tx.reference}: got ${tx.amount} ${tx.currency}, expected ${order.totalNgn * 100} NGN`,
      );
      return { state: "mismatch" };
    }
    await db
      .update(ordersTable)
      .set({
        status: "paid",
        paidAt: tx.paid_at ? new Date(tx.paid_at) : new Date(),
        paystackTransactionId: String(tx.id),
        paymentChannel: tx.channel ?? null,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(ordersTable.id, order.id),
          inArray(ordersTable.status, ["pending", "failed"]),
        ),
      );
    return { state: "paid" };
  }

  if (tx.status === "failed" || tx.status === "reversed") {
    await db
      .update(ordersTable)
      .set({ status: "failed", updatedAt: new Date() })
      .where(and(eq(ordersTable.id, order.id), eq(ordersTable.status, "pending")));
    return { state: "failed" };
  }

  return { state: "pending" }; // abandoned / ongoing
}

/** Asks Paystack for the truth about a reference, then applies it. */
export async function confirmPayment(reference: string): Promise<PaymentOutcome> {
  const tx = await verifyTransaction(reference);
  return applyTransaction(tx);
}
