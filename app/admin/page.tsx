import Link from "next/link";
import { count, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/app/db";
import { enquiriesTable, ordersTable, productsTable, usersTable } from "@/app/db/schema";
import { PageHeader, TableWrap, td, th } from "@/app/components/admin/AdminUI";
import StatusBadge from "@/app/components/StatusBadge";
import { REVENUE_STATUSES, formatDate, formatNgn } from "@/app/lib/utilities";

export default async function AdminDashboard() {
  const [[rev], [pending], [products], [customers], [newEnquiries], recent] =
    await Promise.all([
      db
        .select({
          revenue: sql<number>`coalesce(sum(${ordersTable.totalNgn}), 0)::int`,
          orders: count(),
        })
        .from(ordersTable)
        .where(inArray(ordersTable.status, REVENUE_STATUSES)),
      db.select({ n: count() }).from(ordersTable).where(eq(ordersTable.status, "pending")),
      db.select({ n: count() }).from(productsTable),
      db.select({ n: count() }).from(usersTable).where(eq(usersTable.role, "customer")),
      db.select({ n: count() }).from(enquiriesTable).where(eq(enquiriesTable.status, "new")),
      db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(8),
    ]);

  const stats = [
    { label: "Revenue", value: formatNgn(rev.revenue), href: "/admin/orders" },
    { label: "Paid orders", value: rev.orders, href: "/admin/orders?status=paid" },
    { label: "Awaiting payment", value: pending.n, href: "/admin/orders?status=pending" },
    { label: "Products", value: products.n, href: "/admin/products" },
    { label: "Customers", value: customers.n, href: "/admin/users" },
    { label: "New bulk enquiries", value: newEnquiries.n, href: "/admin/enquiries" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-12">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="border border-neutral-200 hover:border-black transition-colors p-5 bg-white"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">{s.label}</p>
            <p className="text-2xl font-black mt-2">{s.value}</p>
          </Link>
        ))}
      </div>

      <h2 className="text-xs font-black uppercase tracking-[0.15em] mb-4">Recent Orders</h2>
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
          {recent.length === 0 && (
            <tr><td colSpan={5} className={`${td} text-center text-neutral-500`}>No orders yet.</td></tr>
          )}
          {recent.map((o) => (
            <tr key={o.id}>
              <td className={td}>
                <Link href={`/admin/orders/${o.id}`} className="font-mono font-bold underline">{o.reference}</Link>
              </td>
              <td className={td}>{o.customerName}</td>
              <td className={`${td} text-neutral-600`}>{formatDate(o.createdAt)}</td>
              <td className={td}><StatusBadge status={o.status} /></td>
              <td className={`${td} text-right font-bold`}>{formatNgn(o.totalNgn)}</td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </>
  );
}
