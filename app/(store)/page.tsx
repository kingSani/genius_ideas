import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import BSection from "@/app/components/BSection";
import CatalogSection from "@/app/components/CatalogSection";
import Hero from "@/app/components/Hero";
import Pricing from "@/app/components/Pricing";
import ProductGrid from "@/app/components/ProductGrid";
import ProductGridSkeleton from "@/app/components/ProductGridSkeleton";
import Story from "@/app/components/Story";
import { HOME_LIMIT, getProducts } from "@/app/lib/catalog";
import { btnOutline } from "@/app/lib/ui";

export default function GeniusIdeasLandingPage() {
  return (
    <>
      {/* FULL-BLEED ADIDAS-STYLE HERO SECTION */}
      <Hero />

      {/* CATEGORY FILTER PILLS & PRODUCT GRID */}
      <CatalogSection active="ALL">
        <Suspense fallback={<ProductGridSkeleton count={HOME_LIMIT} />}>
          <HomeProducts />
        </Suspense>
        <div className="mt-10 flex justify-center">
          <Link href="/products" className={btnOutline}>
            View All Products
            <ArrowRight size={16} />
          </Link>
        </div>
      </CatalogSection>

      {/* RETAIL PRICING ARCHITECTURE (3-Tier Breakdown) */}
      <Pricing />

      {/* B2B & DEPARTMENTAL BULK MERCH AGENCY BANNER */}
      <BSection />

      {/* BRAND STORY / MANIFESTO SECTION (Adidas Editorial Strip) */}
      <Story />
    </>
  );
}

async function HomeProducts() {
  await connection(); // read the catalog at request time, not at build time
  const { products } = await getProducts({ pageSize: HOME_LIMIT });
  return <ProductGrid products={products} />;
}
