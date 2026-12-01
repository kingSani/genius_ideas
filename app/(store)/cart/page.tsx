import type { Metadata } from "next";
import CartView from "@/app/components/CartView";

export const metadata: Metadata = { title: "Your Bag | Genius Ideas" };

export default function CartPage() {
  return (
    <section className="max-w-360 mx-auto px-4 md:px-12 py-12">
      <h1 className="text-3xl md:text-4xl font-custom font-black uppercase tracking-tight mb-8">
        YOUR BAG
      </h1>
      <CartView />
    </section>
  );
}
