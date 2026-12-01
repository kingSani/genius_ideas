"use client";

import { useEffect, useMemo, useState } from "react";
import { quoteCart } from "@/app/actions/checkout";
import type { Quote } from "./pricing";
import { useCart } from "./cart";

/** Re-prices the local bag against the database whenever it changes. */
export function useCartQuote() {
  const { items, count } = useCart();
  const [result, setResult] = useState<{ key: string; quote: Quote | null }>({
    key: "",
    quote: null,
  });

  const inputs = useMemo(
    () =>
      items.map((i) => ({ productId: i.productId, size: i.size, quantity: i.quantity })),
    [items],
  );
  const key = JSON.stringify(inputs);

  useEffect(() => {
    if (inputs.length === 0) return;
    let cancelled = false;
    quoteCart(inputs)
      .then((quote) => {
        if (!cancelled) setResult({ key, quote });
      })
      .catch(() => {
        if (!cancelled) setResult({ key, quote: null });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loading = inputs.length > 0 && result.key !== key;
  const quote = inputs.length > 0 && result.key === key ? result.quote : null;
  return { items, count, quote, loading, inputs };
}
