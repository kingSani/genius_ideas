import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex-1 bg-white text-black flex flex-col items-center justify-center gap-5 px-4 py-32 text-center">
      <h1 className="text-5xl md:text-6xl font-custom font-black uppercase tracking-tight">404</h1>
      <p className="text-sm text-neutral-600">We couldn&apos;t find that page.</p>
      <Link
        href="/products"
        className="inline-flex items-center justify-center border border-black px-6 py-3 text-xs font-black tracking-[0.12em] uppercase hover:bg-black hover:text-white transition-colors"
      >
        Shop Originals
      </Link>
    </div>
  );
}
