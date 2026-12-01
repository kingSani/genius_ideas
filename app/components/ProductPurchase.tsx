"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart } from "../lib/cart";
import { APPAREL_SIZES, needsSize, type Product } from "../lib/utilities";
import { btnOutline, btnPrimary, pillClass } from "../lib/ui";

export default function ProductPurchase({ product }: { product: Product }) {
  const sized = needsSize(product.category);
  const [size, setSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  const handleAdd = () => {
    if (sized && !size) {
      setError("Choose a size first.");
      return;
    }
    setError("");
    addToCart(
      {
        productId: Number(product.id),
        size: sized ? size : null,
        name: product.name,
        image: product.image,
        category: product.category,
        unitPriceNgn: product.priceNgn,
      },
      quantity,
    );
    setAdded(true);
  };

  if (!product.inStock) {
    return (
      <p className="text-xs font-black uppercase tracking-[0.15em] text-neutral-500 border border-neutral-300 px-4 py-3 inline-block">
        Sold Out
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {sized && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-2">
            Size
          </p>
          <div className="flex flex-wrap gap-2">
            {APPAREL_SIZES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSize(s);
                  setError("");
                }}
                aria-pressed={size === s}
                className={pillClass(size === s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-2">
          Quantity
        </p>
        <div className="inline-flex items-center border border-neutral-300">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="w-10 h-10 text-lg hover:bg-neutral-100"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="w-10 text-center text-sm font-bold">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            className="w-10 h-10 text-lg hover:bg-neutral-100"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      {error && <p className="text-xs font-bold text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleAdd} className={btnPrimary}>
          {added ? "Added to Bag" : "Add to Bag"}
        </button>
        {added && (
          <Link href="/cart" className={btnOutline}>
            View Bag
          </Link>
        )}
      </div>
    </div>
  );
}
