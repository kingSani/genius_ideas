import Image from "next/image";
import Link from "next/link";
import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/app/db";
import { productsTable } from "@/app/db/schema";
import { deleteProduct, toggleStock } from "@/app/admin/actions";
import { Empty, PageHeader, TableWrap, dangerBtn, smallBtn, td, th } from "@/app/components/admin/AdminUI";
import ConfirmButton from "@/app/components/admin/ConfirmButton";
import Pagination from "@/app/components/Pagination";
import StatusBadge from "@/app/components/StatusBadge";
import { btnPrimary, inputClass } from "@/app/lib/ui";
import { PRODUCT_CATEGORIES, formatNgn } from "@/app/lib/utilities";

const PAGE_SIZE = 20;

export default async function AdminProducts({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const { q, category, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const term = q?.trim();

  const where = and(
    category && PRODUCT_CATEGORIES.includes(category as never)
      ? eq(productsTable.category, category)
      : undefined,
    term ? or(ilike(productsTable.name, `%${term.replace(/[\\%_]/g, "\\$&")}%`)) : undefined,
  );

  const [rows, [{ n }]] = await Promise.all([
    db.select().from(productsTable).where(where).orderBy(desc(productsTable.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(productsTable).where(where),
  ]);

  return (
    <>
      <PageHeader
        title={`Products (${n})`}
        action={<Link href="/admin/products/new" className={btnPrimary}>Add Product</Link>}
      />

      <form className="flex flex-wrap gap-3 mb-6">
        <input name="q" defaultValue={q} placeholder="Search by name" className={`${inputClass} max-w-xs`} />
        <select name="category" defaultValue={category ?? ""} className={`${inputClass} max-w-48`}>
          <option value="">All categories</option>
          {PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className={smallBtn}>Filter</button>
      </form>

      {rows.length === 0 ? (
        <Empty>No products match.</Empty>
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={th}>Product</th>
              <th className={th}>Category</th>
              <th className={th}>Tier</th>
              <th className={`${th} text-right`}>Price</th>
              <th className={th}>Stock</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {rows.map((p) => (
              <tr key={p.id}>
                <td className={td}>
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-12.5 bg-[#F4F6F6] shrink-0">
                      <Image src={p.image} alt="" fill sizes="40px" className="object-cover" />
                    </div>
                    <Link href={`/admin/products/${p.id}`} className="font-bold hover:underline">{p.name}</Link>
                  </div>
                </td>
                <td className={td}>{p.category}</td>
                <td className={td}>{p.tier}</td>
                <td className={`${td} text-right font-bold`}>{formatNgn(p.priceNgn)}</td>
                <td className={td}>
                  <form action={toggleStock.bind(null, p.id)}>
                    <button title="Toggle stock">
                      <StatusBadge status={p.inStock === false ? "sold out" : "in stock"} />
                    </button>
                  </form>
                </td>
                <td className={`${td} text-right`}>
                  <div className="flex gap-2 justify-end">
                    <Link href={`/admin/products/${p.id}`} className={smallBtn}>Edit</Link>
                    <form action={deleteProduct.bind(null, p.id)}>
                      <ConfirmButton message={`Delete “${p.name}”? Past orders keep their details.`} className={dangerBtn}>
                        Delete
                      </ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
      <Pagination page={page} totalPages={Math.ceil(n / PAGE_SIZE)} basePath="/admin/products" params={{ q, category }} />
    </>
  );
}
