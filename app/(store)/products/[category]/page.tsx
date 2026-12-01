import { notFound } from "next/navigation";
import { Suspense } from "react";
import CatalogSection from "@/app/components/CatalogSection";
import Pagination from "@/app/components/Pagination";
import ProductGrid from "@/app/components/ProductGrid";
import ProductGridSkeleton from "@/app/components/ProductGridSkeleton";
import { STORE_PAGE_SIZE, getProducts } from "@/app/lib/catalog";
import { CATEGORY_SLUGS, slugToCategory } from "@/app/lib/utilities";

type Props = {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string }>;
};

export function generateStaticParams() {
  return Object.values(CATEGORY_SLUGS).map((category) => ({ category }));
}

export default function CategoryPage({ params, searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <section className="max-w-360 mx-auto px-4 md:px-12 py-16">
          <ProductGridSkeleton count={STORE_PAGE_SIZE} />
        </section>
      }
    >
      <CategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryContent({ params, searchParams }: Props) {
  const { category: slug } = await params;
  const category = slugToCategory(slug);
  if (!category) notFound();

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { products, total } = await getProducts({ category, page });

  return (
    <CatalogSection active={category} title={category}>
      <ProductGrid products={products} />
      <Pagination
        page={page}
        totalPages={Math.ceil(total / STORE_PAGE_SIZE)}
        basePath={`/products/${slug}`}
      />
    </CatalogSection>
  );
}
