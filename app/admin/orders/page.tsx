import Link from "next/link";
import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/app/db";
import { ordersTable } from "@/app/db/schema";
import { Empty, PageHeader, TableWrap, smallBtn, td, th } from "@/app/components/admin/AdminUI";
import Pagination from "@/app/components/Pagination";
import StatusBadge from "@/app/components/StatusBadge";
import { inputClass } from "@/app/lib/ui";
import { ORDER_STATUSES, formatDate, formatNgn } from "@/app/lib/utilities";

const PAGE_SIZE = 20;

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const { q, status, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const term = q?.trim();
  const like = term ? `%${term.replace(/[\\%_]/g, "\\$&")}%` : null;

  const where = and(
    status && (ORDER_STATUSES as readonly string[]).includes(status)
      ? eq(ordersTable.status, status)
      : undefined,
    like
      ? or(
          ilike(ordersTable.reference, like),
          ilike(ordersTable.email, like),
          ilike(ordersTable.customerName, like),
        )
      : undefined,
  );

  const [rows, [{ n }]] = await Promise.all([
    db.select().from(ordersTable).where(where).orderBy(desc(ordersTable.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(ordersTable).where(where),
  ]);

  return (
    <>
      <PageHeader title={`Orders (${n})`} />

      <form className="flex flex-wrap gap-3 mb-6">
        <input name="q" defaultValue={q} placeholder="Reference, name or email" className={`${inputClass} max-w-xs`} />
        <select name="status" defaultValue={status ?? ""} className={`${inputClass} max-w-48`}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className={smallBtn}>Filter</button>
      </form>

      {rows.length === 0 ? (
        <Empty>No orders match.</Empty>
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={th}>Reference</th>
              <th className={th}>Customer</th>
              <th className={th}>Date</th>
              <th className={th}>Status</th>
              <th className={`${th} text-right`}>Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {rows.map((o) => (
              <tr key={o.id}>
                <td className={td}>
                  <Link href={`/admin/orders/${o.id}`} className="font-mono font-bold underline">{o.reference}</Link>
                </td>
                <td className={td}>
                  <p className="font-bold">{o.customerName}</p>
                  <p className="text-xs text-neutral-500">{o.email}</p>
                </td>
                <td className={`${td} text-neutral-600`}>{formatDate(o.createdAt)}</td>
                <td className={td}><StatusBadge status={o.status} /></td>
                <td className={`${td} text-right font-bold`}>{formatNgn(o.totalNgn)}</td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
      <Pagination page={page} totalPages={Math.ceil(n / PAGE_SIZE)} basePath="/admin/orders" params={{ q, status }} />
    </>
  );
}
