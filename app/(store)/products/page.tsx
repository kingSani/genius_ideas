import { Suspense } from "react";
import CatalogSection from "@/app/components/CatalogSection";
import Pagination from "@/app/components/Pagination";
import ProductGrid from "@/app/components/ProductGrid";
import ProductGridSkeleton from "@/app/components/ProductGridSkeleton";
import { STORE_PAGE_SIZE, getProducts } from "@/app/lib/catalog";

type SearchParams = Promise<{ page?: string; q?: string }>;

export default function AllProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <CatalogSection active="ALL" title="ALL PRODUCTS">
      <Suspense fallback={<ProductGridSkeleton count={STORE_PAGE_SIZE} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </CatalogSection>
  );
}

async function Results({ searchParams }: { searchParams: SearchParams }) {
  const { page: pageParam, q } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { products, total } = await getProducts({ q, page });

  return (
    <>
      {q && (
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-6">
          {total} result{total === 1 ? "" : "s"} for &ldquo;{q}&rdquo;
        </p>
      )}
      <ProductGrid products={products} />
      <Pagination
        page={page}
        totalPages={Math.ceil(total / STORE_PAGE_SIZE)}
        basePath="/products"
        params={{ q }}
      />
    </>
  );
}
