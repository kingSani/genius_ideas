import Link from "next/link";
import { pillClass } from "../lib/ui";

export default function Pagination({
  page,
  totalPages,
  basePath,
  params = {},
}: {
  page: number;
  totalPages: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const href = (n: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (n > 1) sp.set("page", String(n));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between mt-10 border-t border-neutral-200 pt-6"
    >
      {page > 1 ? (
        <Link href={href(page - 1)} className={pillClass(false)}>
          Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={href(page + 1)} className={pillClass(false)}>
          Next
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
