import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { logout } from "@/app/actions/auth";
import StatusBadge from "@/app/components/StatusBadge";
import { db } from "@/app/db";
import { ordersTable } from "@/app/db/schema";
import { requireUser } from "@/app/lib/auth/session";
import { btnOutline } from "@/app/lib/ui";
import { formatDate, formatNgn } from "@/app/lib/utilities";

export const metadata: Metadata = { title: "My Account | Genius Ideas" };

export default function AccountPage() {
  return (
    <section className="max-w-5xl mx-auto px-4 md:px-12 py-12">
      <Suspense fallback={<div className="h-64 bg-[#F4F6F6] animate-pulse" />}>
        <AccountContent />
      </Suspense>
    </section>
  );
}

async function AccountContent() {
  const user = await requireUser("/account");
  const orders = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.userId, user.id))
    .orderBy(desc(ordersTable.createdAt));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-custom font-black uppercase tracking-tight">
            MY ACCOUNT
          </h1>
          <p className="text-sm text-neutral-600 mt-2">
            {user.name} &bull; {user.email}
          </p>
        </div>
        <div className="flex gap-3">
          {user.role === "admin" && (
            <Link href="/admin" className={btnOutline}>Admin Panel</Link>
          )}
          <form action={logout}>
            <button className={btnOutline}>Sign Out</button>
          </form>
        </div>
      </div>

      <h2 className="text-xs font-black uppercase tracking-[0.15em] mb-4">Order History</h2>
      {orders.length === 0 ? (
        <div className="border border-neutral-200 py-14 text-center space-y-4">
          <p className="text-sm font-bold uppercase tracking-wider">No orders yet</p>
          <Link href="/products" className={btnOutline}>Shop Originals</Link>
        </div>
      ) : (
        <div className="border border-neutral-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F6F6] text-[11px] uppercase tracking-wider text-neutral-600">
              <tr>
                <th className="text-left px-4 py-3">Reference</th>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <Link href={`/account/orders/${o.reference}`} className="font-mono font-bold underline">
                      {o.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3 text-right font-bold">{formatNgn(o.totalNgn)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
