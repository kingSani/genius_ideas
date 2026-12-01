import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import ProductGrid from "@/app/components/ProductGrid";
import ProductPurchase from "@/app/components/ProductPurchase";
import { getProduct, getRelatedProducts } from "@/app/lib/catalog";
import { categoryToSlug, productHref } from "@/app/lib/utilities";

type Props = { params: Promise<{ category: string; id: string }> };

export default function ProductPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <section className="max-w-360 mx-auto px-4 md:px-12 py-16 grid lg:grid-cols-2 gap-10 animate-pulse">
          <div className="aspect-4/5 bg-[#F4F6F6]" />
          <div className="space-y-4">
            <div className="h-3 w-32 bg-neutral-200" />
            <div className="h-8 w-3/4 bg-neutral-300" />
            <div className="h-5 w-24 bg-neutral-200" />
          </div>
        </section>
      }
    >
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({ params }: Props) {
  const { category: slug, id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) notFound();

  const product = await getProduct(numericId);
  if (!product) notFound();
  if (categoryToSlug(product.category) !== slug) redirect(productHref(product));

  const related = await getRelatedProducts(product.category, numericId);

  return (
    <>
      <title>{`${product.name} | Genius Ideas`}</title>
      <section className="max-w-360 mx-auto px-4 md:px-12 py-12">
        <nav className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-8">
          <Link href="/products" className="hover:text-black">
            All Products
          </Link>{" "}
          /{" "}
          <Link href={`/products/${slug}`} className="hover:text-black">
            {product.category}
          </Link>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          <div className="relative aspect-4/5 bg-[#F4F6F6] overflow-hidden">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-center"
            />
            {product.tag && (
              <span className="absolute top-3 left-3 bg-white text-black text-[10px] font-black tracking-[0.15em] uppercase px-2.5 py-1">
                {product.tag}
              </span>
            )}
          </div>

          <div className="space-y-6 lg:pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              {product.category} &bull; {product.tier}
            </p>
            <h1 className="text-3xl md:text-4xl font-custom font-black uppercase tracking-tight leading-[1.02]">
              {product.name}
            </h1>
            <p className="text-xl font-extrabold tracking-wide">{product.price}</p>
            {product.description && (
              <p className="text-sm text-neutral-600 leading-relaxed max-w-xl">
                {product.description}
              </p>
            )}
            <ProductPurchase product={product} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="max-w-360 mx-auto px-4 md:px-12 pb-16">
          <h2 className="text-2xl font-custom font-black uppercase tracking-tight mb-6">
            YOU MAY ALSO LIKE
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
