"use client";

import Image from "next/image";
import Link from "next/link";
import { removeFromCart, setQuantity } from "../lib/cart";
import { formatNgn } from "../lib/utilities";
import { useCartQuote } from "../lib/use-quote";
import { btnOutline, btnPrimary, errorClass } from "../lib/ui";
import OrderSummary from "./OrderSummary";

export default function CartView() {
  const { items, quote, loading } = useCartQuote();

  if (items.length === 0) {
    return (
      <div className="border border-neutral-200 py-20 text-center space-y-5">
        <p className="text-sm font-bold uppercase tracking-wider">Your bag is empty</p>
        <Link href="/products" className={btnOutline}>
          Shop Originals
        </Link>
      </div>
    );
  }

  const issueFor = (productId: number, size: string | null) =>
    quote?.lines.find((l) => l.productId === productId && l.size === size)?.issue;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      <ul className="lg:col-span-8 divide-y divide-neutral-200 border-y border-neutral-200">
        {items.map((item) => {
          const line = quote?.lines.find(
            (l) => l.productId === item.productId && l.size === item.size,
          );
          const unit = line && !line.issue ? line.unitPriceNgn : item.unitPriceNgn;
          const issue = issueFor(item.productId, item.size);
          return (
            <li key={`${item.productId}:${item.size}`} className="py-5 flex gap-4">
              <div className="relative w-24 h-30 shrink-0 bg-[#F4F6F6]">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  {item.category}
                  {item.size ? ` • Size ${item.size}` : ""}
                </p>
                <h3 className="text-sm font-bold leading-snug">{item.name}</h3>
                <p className="text-xs font-extrabold">{formatNgn(unit)}</p>
                {issue && <p className={errorClass}>{issue}</p>}
                <div className="flex items-center gap-4 pt-1">
                  <div className="inline-flex items-center border border-neutral-300">
                    <button
                      onClick={() => setQuantity(item.productId, item.size, item.quantity - 1)}
                      className="w-8 h-8 hover:bg-neutral-100"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      onClick={() => setQuantity(item.productId, item.size, item.quantity + 1)}
                      className="w-8 h-8 hover:bg-neutral-100"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.productId, item.size)}
                    className="text-[11px] font-bold uppercase tracking-wider underline text-neutral-600 hover:text-black"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className="text-sm font-extrabold shrink-0">
                {formatNgn(unit * item.quantity)}
              </p>
            </li>
          );
        })}
      </ul>

      <aside className="lg:col-span-4 space-y-5">
        <OrderSummary quote={quote} loading={loading} />
        {quote?.hasIssues ? (
          <p className="text-xs text-neutral-500">
            Remove unavailable items to continue to checkout.
          </p>
        ) : (
          <Link
            href="/checkout"
            aria-disabled={loading}
            className={`${btnPrimary} w-full ${loading ? "pointer-events-none opacity-50" : ""}`}
          >
            Checkout
          </Link>
        )}
        <Link href="/products" className="block text-center text-xs underline text-neutral-600">
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}
