import type { Quote } from "../lib/pricing";
import { formatNgn } from "../lib/utilities";

export default function OrderSummary({
  quote,
  loading,
}: {
  quote: Quote | null;
  loading: boolean;
}) {
  return (
    <div className="bg-[#F4F6F6] p-5 space-y-3">
      <h2 className="text-xs font-black uppercase tracking-[0.15em]">Order Summary</h2>
      {loading || !quote ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-3 w-full bg-neutral-200" />
          <div className="h-3 w-full bg-neutral-200" />
          <div className="h-4 w-full bg-neutral-300" />
        </div>
      ) : (
        <dl className="text-sm space-y-2">
          <div className="flex justify-between">
            <dt className="text-neutral-600">Subtotal</dt>
            <dd className="font-bold">{formatNgn(quote.subtotalNgn)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-600">Delivery</dt>
            <dd className="font-bold">
              {quote.shippingNgn === 0 ? "Free" : formatNgn(quote.shippingNgn)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-neutral-300 pt-3 text-base">
            <dt className="font-black uppercase tracking-wider text-xs self-center">Total</dt>
            <dd className="font-black">{formatNgn(quote.totalNgn)}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
