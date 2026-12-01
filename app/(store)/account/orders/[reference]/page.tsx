import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { and, eq } from "drizzle-orm";
import StatusBadge from "@/app/components/StatusBadge";
import { db } from "@/app/db";
import { orderItemsTable, ordersTable } from "@/app/db/schema";
import { requireUser } from "@/app/lib/auth/session";
import { formatDate, formatNgn } from "@/app/lib/utilities";

export const metadata: Metadata = { title: "Order | Genius Ideas" };

type Props = { params: Promise<{ reference: string }> };

export default function OrderPage({ params }: Props) {
  return (
    <section className="max-w-5xl mx-auto px-4 md:px-12 py-12">
      <Suspense fallback={<div className="h-64 bg-[#F4F6F6] animate-pulse" />}>
        <OrderContent params={params} />
      </Suspense>
    </section>
  );
}

async function OrderContent({ params }: Props) {
  const { reference } = await params;
  const user = await requireUser(`/account/orders/${reference}`);

  // Scoped to the signed-in user: you can only ever load your own orders.
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(and(eq(ordersTable.reference, reference), eq(ordersTable.userId, user.id)))
    .limit(1);
  if (!order) notFound();

  const items = await db
    .select()
    .from(orderItemsTable)
    .where(eq(orderItemsTable.orderId, order.id));

  return (
    <>
      <Link href="/account" className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 hover:text-black">
        ← All orders
      </Link>
      <div className="flex flex-wrap items-center gap-4 mt-4 mb-8">
        <h1 className="text-2xl md:text-3xl font-custom font-black uppercase tracking-tight font-mono">
          {order.reference}
        </h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-xs text-neutral-500 mb-8">Placed {formatDate(order.createdAt)}</p>

      <div className="grid md:grid-cols-12 gap-10">
        <ul className="md:col-span-8 divide-y divide-neutral-200 border-y border-neutral-200">
          {items.map((i) => (
            <li key={i.id} className="py-4 flex gap-4">
              <div className="relative w-20 h-25 shrink-0 bg-[#F4F6F6]">
                <Image src={i.image} alt={i.name} fill sizes="80px" className="object-cover" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  {i.category}{i.size ? ` • Size ${i.size}` : ""}
                </p>
                <p className="text-sm font-bold">{i.name}</p>
                <p className="text-xs text-neutral-600 mt-1">
                  {i.quantity} × {formatNgn(i.unitPriceNgn)}
                </p>
              </div>
              <p className="text-sm font-extrabold">{formatNgn(i.quantity * i.unitPriceNgn)}</p>
            </li>
          ))}
        </ul>

        <aside className="md:col-span-4 space-y-6 text-sm">
          <dl className="bg-[#F4F6F6] p-5 space-y-2">
            <div className="flex justify-between"><dt className="text-neutral-600">Subtotal</dt><dd className="font-bold">{formatNgn(order.subtotalNgn)}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-600">Delivery</dt><dd className="font-bold">{order.shippingNgn === 0 ? "Free" : formatNgn(order.shippingNgn)}</dd></div>
            <div className="flex justify-between border-t border-neutral-300 pt-2"><dt className="font-black uppercase text-xs self-center tracking-wider">Total</dt><dd className="font-black">{formatNgn(order.totalNgn)}</dd></div>
          </dl>
          <div>
            <h2 className="text-xs font-black uppercase tracking-[0.15em] mb-2">Delivering to</h2>
            <p className="text-neutral-700 leading-relaxed">
              {order.customerName}<br />
              {order.addressLine}<br />
              {order.city}, {order.state}<br />
              {order.phone}
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
