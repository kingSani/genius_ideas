import { asc, eq } from "drizzle-orm";
import { Suspense } from "react";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import ProductGrid from "./components/ProductGrid";
import BSection from "./components/BSection";
import Pricing from "./components/Pricing";
import Story from "./components/Story";
import { db } from "./db";
import { Product, Category, CATEGORIES } from "./lib/utilities";
import { productsTable } from "./db/schema";

// Brand Color Palette extracted from Genius Ideas Logo:
// Primary Black: #000000
// Deep Brand Teal: #0D8A8A
// Dark Monoline Ink: #071919
// Stark White: #FFFFFF
// Light Neutral Surface: #F4F6F6
export const GRID_LIMIT = 8;
export default async function GeniusIdeasLandingPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <div className="min-h-screen bg-white text-black font-sans antialiased selection:bg-[#0D8A8A] selection:text-white">
      {/* 1. TOP ANNOUNCEMENT BAR (Adidas Style) */}
      <div className="bg-black text-white text-[11px] font-bold tracking-[0.15em] uppercase py-2.5 px-4 text-center border-b border-white/15">
        PREMIUM MERCHANDISE AGENCY &bull; RETAIL ORIGINALS &amp; B2B BULK
        PRODUCTION
      </div>

      {/* 2. STICKY MAIN HEADER */}
      <Header />

      {/* 3. FULL-BLEED ADIDAS-STYLE HERO SECTION */}
      <Hero />

      {/* 4. CATEGORY FILTER PILLS & PRODUCT GRID (Adidas Carousel/Grid Style) */}

      <Suspense fallback={<div className="min-h-100" />}>
        <ProductSection searchParams={searchParams} />
      </Suspense>

      {/* 5. RETAIL PRICING ARCHITECTURE (3-Tier Breakdown) */}
      <Pricing />

      {/* 6. B2B & DEPARTMENTAL BULK MERCH AGENCY BANNER */}
      <BSection />

      {/* 7. BRAND STORY / MANIFESTO SECTION (Adidas Editorial Strip) */}
      <Story />
    </div>
  );
}

async function ProductSection({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  const activeCategory: Category =
    category && CATEGORIES.includes(category as Category)
      ? (category as Category)
      : "ALL";

  const products =
    activeCategory === "ALL"
      ? await db
          .select()
          .from(productsTable)
          .orderBy(asc(productsTable.id))
          .limit(GRID_LIMIT)
      : await db
          .select()
          .from(productsTable)
          .where(eq(productsTable.category, activeCategory))
          .orderBy(asc(productsTable.id))
          .limit(GRID_LIMIT);

  const formattedProducts: Product[] = products.map((item) => ({
    id: String(item.id),
    name: item.name,
    tier: item.tier as Product["tier"],
    price: `₦${Number(item.priceNgn).toLocaleString()}`,
    priceNgn: item.priceNgn,
    category: item.category as Product["category"],
    tag: item.tag ?? undefined,
    image: item.image,
    inStock: Boolean(item.inStock),
  }));

  return <ProductGrid products={formattedProducts} />;
}
