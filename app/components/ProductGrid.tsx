import Image from "next/image";
import Link from "next/link";
import { productHref, type Product } from "../lib/utilities";
import AddToBagButton from "./AddToBagButton";

export default function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="border border-neutral-200 py-20 text-center">
        <p className="text-sm font-bold uppercase tracking-wider">
          Nothing here yet
        </p>
        <p className="text-xs text-neutral-500 mt-2">
          Try another category or check back soon.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {products.map((product) => (
        <div
          key={product.id}
          className="group border border-transparent hover:border-black transition-colors bg-white flex flex-col"
        >
          {/* Image Container */}
          <Link
            href={productHref(product)}
            className="relative block aspect-4/5 bg-[#F4F6F6] overflow-hidden"
          >
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
            />
            {product.tag && (
              <span className="absolute top-3 left-3 bg-white text-black text-[10px] font-black tracking-[0.15em] uppercase px-2.5 py-1">
                {product.tag}
              </span>
            )}
            {/* Price Tag Anchored Bottom-Left (Classic Adidas UI detail) */}
            <div className="absolute bottom-0 left-0 bg-white px-3 py-1.5 text-xs font-extrabold tracking-wide group-hover:-translate-y-1 transition-transform">
              {product.price}
            </div>
          </Link>

          {/* Product Details */}
          <div className="p-3.5 flex-1 flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                {product.category} &bull; {product.tier}
              </p>
              <Link href={productHref(product)}>
                <h3 className="text-sm font-bold text-black mt-1 leading-snug hover:underline">
                  {product.name}
                </h3>
              </Link>
            </div>

            <AddToBagButton product={product} />
          </div>
        </div>
      ))}
    </div>
  );
}
