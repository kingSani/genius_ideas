interface ProductGridSkeletonProps {
  count?: number;
}

export default function ProductGridSkeleton({
  count = 8,
}: ProductGridSkeletonProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="border border-neutral-200 bg-white flex flex-col animate-pulse"
        >
          {/* Image Placeholder (Matches aspect-[4/5] card image) */}
          <div className="relative aspect-[4/5] bg-[#F4F6F6]">
            {/* Bottom-left Price Tag Placeholder */}
            <div className="absolute bottom-0 left-0 bg-white px-3 py-2">
              <div className="h-3 w-14 bg-neutral-200" />
            </div>
          </div>

          {/* Product Details Placeholder */}
          <div className="p-3.5 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              {/* Category & Tier label */}
              <div className="h-2.5 w-24 bg-neutral-200" />
              {/* Product Title */}
              <div className="h-4 w-4/5 bg-neutral-300" />
            </div>

            {/* Button Placeholder */}
            <div className="h-9 w-full border border-neutral-200 bg-neutral-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
