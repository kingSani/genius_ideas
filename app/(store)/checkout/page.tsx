import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutForm from "@/app/components/CheckoutForm";
import { getCurrentUser } from "@/app/lib/auth/session";

export const metadata: Metadata = { title: "Checkout | Genius Ideas" };

export default function CheckoutPage() {
  return (
    <section className="max-w-360 mx-auto px-4 md:px-12 py-12">
      <h1 className="text-3xl md:text-4xl font-custom font-black uppercase tracking-tight mb-8">
        CHECKOUT
      </h1>
      <Suspense fallback={<div className="min-h-100 animate-pulse bg-[#F4F6F6]" />}>
        <CheckoutContent />
      </Suspense>
    </section>
  );
}

// Guests can check out; signed-in customers just get their details pre-filled.
async function CheckoutContent() {
  const user = await getCurrentUser();
  return <CheckoutForm defaults={{ name: user?.name ?? "", email: user?.email ?? "" }} />;
}
