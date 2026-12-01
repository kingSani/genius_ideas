"use client";

import Link from "next/link";
import { useActionState } from "react";
import { startCheckout, type CheckoutState } from "@/app/actions/checkout";
import { useCartQuote } from "../lib/use-quote";
import { NIGERIAN_STATES } from "../lib/utilities";
import { btnTeal, errorClass, inputClass, labelClass } from "../lib/ui";
import OrderSummary from "./OrderSummary";

type Defaults = { name: string; email: string };

export default function CheckoutForm({ defaults }: { defaults: Defaults }) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(
    startCheckout,
    {},
  );
  const { items, quote, loading, inputs } = useCartQuote();
  const f = state.fields ?? {};

  if (items.length === 0) {
    return (
      <div className="border border-neutral-200 py-20 text-center space-y-4">
        <p className="text-sm font-bold uppercase tracking-wider">Your bag is empty</p>
        <Link href="/products" className="underline text-xs">
          Browse products
        </Link>
      </div>
    );
  }

  const blocked = loading || !quote || quote.hasIssues;

  return (
    <form action={action} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      <input type="hidden" name="cart" value={JSON.stringify(inputs)} />

      <div className="lg:col-span-7 space-y-5">
        <h2 className="text-xs font-black uppercase tracking-[0.15em]">Delivery Details</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="name">Full name</label>
            <input id="name" name="name" required defaultValue={f.name ?? defaults.name} className={inputClass} autoComplete="name" />
          </div>
          <div>
            <label className={labelClass} htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required defaultValue={f.email ?? defaults.email} className={inputClass} autoComplete="email" />
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor="phone">Phone</label>
          <input id="phone" name="phone" type="tel" required defaultValue={f.phone} className={inputClass} autoComplete="tel" placeholder="0801 234 5678" />
        </div>
        <div>
          <label className={labelClass} htmlFor="address">Delivery address</label>
          <input id="address" name="address" required defaultValue={f.address} className={inputClass} autoComplete="street-address" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass} htmlFor="city">City</label>
            <input id="city" name="city" required defaultValue={f.city} className={inputClass} autoComplete="address-level2" />
          </div>
          <div>
            <label className={labelClass} htmlFor="state">State</label>
            <select id="state" name="state" required defaultValue={f.state ?? ""} className={inputClass}>
              <option value="" disabled>Select state</option>
              {NIGERIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={labelClass} htmlFor="notes">Order notes (optional)</label>
          <textarea id="notes" name="notes" rows={3} defaultValue={f.notes} className={inputClass} />
        </div>
      </div>

      <aside className="lg:col-span-5 space-y-5">
        <OrderSummary quote={quote} loading={loading} />
        <ul className="text-xs text-neutral-600 space-y-1">
          {items.map((i) => (
            <li key={`${i.productId}:${i.size}`}>
              {i.quantity} × {i.name}
              {i.size ? ` (${i.size})` : ""}
            </li>
          ))}
        </ul>
        {quote?.hasIssues && (
          <p className={errorClass}>
            Some items are unavailable.{" "}
            <Link href="/cart" className="underline">Review your bag</Link>
          </p>
        )}
        {state.error && <p className={errorClass}>{state.error}</p>}
        <button type="submit" disabled={pending || blocked} className={`${btnTeal} w-full`}>
          {pending ? "Redirecting to Paystack…" : "Pay with Paystack"}
        </button>
        <p className="text-[11px] text-neutral-500 text-center">
          Payments are processed securely by Paystack. We never see your card details.
        </p>
      </aside>
    </form>
  );
}
