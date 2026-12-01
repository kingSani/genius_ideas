import "server-only";
import { inArray } from "drizzle-orm";
import { db } from "@/app/db";
import { productsTable } from "@/app/db/schema";
import { freeShippingThresholdNgn, shippingFeeNgn } from "./env";
import { APPAREL_SIZES, needsSize } from "./utilities";

export type CartInput = {
  productId: number;
  size?: string | null;
  quantity: number;
};

export type PricedLine = {
  key: string;
  productId: number;
  name: string;
  image: string;
  category: string;
  size: string | null;
  quantity: number;
  unitPriceNgn: number;
  lineTotalNgn: number;
  issue: string | null;
};

export type Quote = {
  lines: PricedLine[];
  subtotalNgn: number;
  shippingNgn: number;
  totalNgn: number;
  hasIssues: boolean;
};

export const MAX_LINE_QTY = 20;
export const MAX_CART_LINES = 30;

export function lineKey(productId: number, size?: string | null) {
  return `${productId}:${size ?? "-"}`;
}

export function computeShipping(subtotalNgn: number) {
  if (subtotalNgn <= 0) return 0;
  const threshold = freeShippingThresholdNgn();
  if (threshold > 0 && subtotalNgn >= threshold) return 0;
  return shippingFeeNgn();
}

/**
 * Prices a cart from the database. Client-supplied prices are never trusted:
 * only product ids, sizes and quantities come from the browser.
 */
export async function priceCart(inputs: CartInput[]): Promise<Quote> {
  const capped = inputs.slice(0, MAX_CART_LINES);
  const ids = [...new Set(capped.map((i) => i.productId))];
  const rows = ids.length
    ? await db.select().from(productsTable).where(inArray(productsTable.id, ids))
    : [];
  const byId = new Map(rows.map((r) => [r.id, r]));

  const lines: PricedLine[] = capped.map((input) => {
    const product = byId.get(input.productId);
    const quantity = Math.min(
      MAX_LINE_QTY,
      Math.max(1, Math.floor(Number(input.quantity) || 1)),
    );

    if (!product) {
      return {
        key: lineKey(input.productId, input.size),
        productId: input.productId,
        name: "Unavailable product",
        image: "",
        category: "",
        size: input.size ?? null,
        quantity,
        unitPriceNgn: 0,
        lineTotalNgn: 0,
        issue: "This product is no longer available.",
      };
    }

    let size: string | null = null;
    let issue: string | null = null;
    if (needsSize(product.category)) {
      if (input.size && (APPAREL_SIZES as readonly string[]).includes(input.size)) {
        size = input.size;
      } else {
        issue = "Choose a size for this item.";
      }
    }
    if (product.inStock === false) issue = "This item is sold out.";

    return {
      key: lineKey(product.id, size),
      productId: product.id,
      name: product.name,
      image: product.image,
      category: product.category,
      size,
      quantity,
      unitPriceNgn: product.priceNgn,
      lineTotalNgn: issue ? 0 : product.priceNgn * quantity,
      issue,
    };
  });

  const subtotalNgn = lines.reduce((sum, l) => sum + l.lineTotalNgn, 0);
  const shippingNgn = computeShipping(subtotalNgn);
  return {
    lines,
    subtotalNgn,
    shippingNgn,
    totalNgn: subtotalNgn + shippingNgn,
    hasIssues: lines.some((l) => l.issue !== null),
  };
}
