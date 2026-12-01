import type { Metadata } from "next";
import EnquiryForm from "@/app/components/EnquiryForm";

export const metadata: Metadata = { title: "Bulk Quote | Genius Ideas" };

export default function BulkQuotePage() {
  return (
    <section className="max-w-3xl mx-auto px-4 md:px-12 py-16">
      <h1 className="text-3xl md:text-4xl font-custom font-black uppercase tracking-tight">
        OUTFIT YOUR DEPARTMENT, CONVENTION, OR BRAND.
      </h1>
      <p className="text-sm text-neutral-600 leading-relaxed mt-4 mb-10 max-w-xl">
        Tell us what you need. Complimentary custom design is included on bulk
        orders, with logistics baked into your package.
      </p>
      <EnquiryForm />
    </section>
  );
}
