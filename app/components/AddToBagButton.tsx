"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart } from "../lib/cart";
import { needsSize, productHref, type Product } from "../lib/utilities";

const base =
  "mt-4 w-full py-2.5 border border-black text-xs font-black uppercase tracking-[0.12em] hover:bg-black hover:text-white transition-colors text-center";

export default function AddToBagButton({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);

  if (!product.inStock) {
    return (
      <button
        disabled
        className={`${base} opacity-40 cursor-not-allowed hover:bg-white hover:text-black`}
      >
        Sold Out
      </button>
    );
  }

  // Sized apparel: pick the size on the product page first.
  if (needsSize(product.category)) {
    return (
      <Link href={productHref(product)} className={`${base} block`}>
        Select Size
      </Link>
    );
  }

  return (
    <button
      onClick={() => {
        addToCart({
          productId: Number(product.id),
          size: null,
          name: product.name,
          image: product.image,
          category: product.category,
          unitPriceNgn: product.priceNgn,
        });
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
      className={base}
    >
      {added ? "Added" : "Add to Bag"}
    </button>
  );
}
