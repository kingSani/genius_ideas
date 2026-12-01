import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/app/db";
import { orderItemsTable, ordersTable } from "@/app/db/schema";
import { reverifyOrder, updateOrderStatus } from "@/app/admin/actions";
import { PageHeader, smallBtn } from "@/app/components/admin/AdminUI";
import StatusBadge from "@/app/components/StatusBadge";
import { btnPrimary, inputClass } from "@/app/lib/ui";
import { FULFILMENT_STATUSES, formatDate, formatNgn } from "@/app/lib/utilities";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id)).limit(1);
  if (!order) notFound();
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, id));

  const unpaid = order.status === "pending" || order.status === "failed";
  const statusOptions = unpaid ? (["cancelled"] as const) : FULFILMENT_STATUSES;

  return (
    <>
      <Link href="/admin/orders" className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 hover:text-black">
        ← All orders
      </Link>
      <div className="mt-4">
        <PageHeader
          title={order.reference}
          action={<StatusBadge status={order.status} />}
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
            {items.map((i) => (
              <li key={i.id} className="py-4 flex gap-4">
                <div className="relative w-16 h-20 shrink-0 bg-[#F4F6F6]">
                  <Image src={i.image} alt={i.name} fill sizes="64px" className="object-cover" />
                </div>
                <div className="flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    {i.category}{i.size ? ` • Size ${i.size}` : ""}
                  </p>
                  <p className="text-sm font-bold">{i.name}</p>
                  <p className="text-xs text-neutral-600 mt-1">{i.quantity} × {formatNgn(i.unitPriceNgn)}</p>
                </div>
                <p className="text-sm font-extrabold">{formatNgn(i.quantity * i.unitPriceNgn)}</p>
              </li>
            ))}
          </ul>

          <dl className="bg-[#F4F6F6] p-5 max-w-sm ml-auto space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-neutral-600">Subtotal</dt><dd className="font-bold">{formatNgn(order.subtotalNgn)}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-600">Delivery</dt><dd className="font-bold">{order.shippingNgn === 0 ? "Free" : formatNgn(order.shippingNgn)}</dd></div>
            <div className="flex justify-between border-t border-neutral-300 pt-2"><dt className="font-black uppercase text-xs self-center tracking-wider">Total</dt><dd className="font-black">{formatNgn(order.totalNgn)}</dd></div>
          </dl>
        </div>

        <aside className="lg:col-span-4 space-y-8 text-sm">
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.15em] mb-3">Update status</h2>
            <form action={updateOrderStatus.bind(null, order.id)} className="flex gap-2">
              <select name="status" defaultValue={statusOptions.includes(order.status as never) ? order.status : statusOptions[0]} className={inputClass}>
                {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <button className={btnPrimary}>Save</button>
            </form>
            {unpaid && (
              <p className="text-xs text-neutral-500 mt-2">
                This order isn&apos;t paid. It becomes &ldquo;paid&rdquo; only when Paystack confirms the payment.
              </p>
            )}
          </section>

          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.15em] mb-3">Payment</h2>
            <dl className="space-y-1.5">
              <Row label="Reference" value={<span className="font-mono">{order.reference}</span>} />
              <Row label="Transaction ID" value={order.paystackTransactionId ?? "—"} />
              <Row label="Channel" value={order.paymentChannel ?? "—"} />
              <Row label="Paid at" value={formatDate(order.paidAt)} />
              <Row label="Created" value={formatDate(order.createdAt)} />
            </dl>
            {unpaid && (
              <form action={reverifyOrder.bind(null, order.id)} className="mt-3">
                <button className={smallBtn}>Re-check with Paystack</button>
              </form>
            )}
          </section>

          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.15em] mb-3">Customer</h2>
            <p className="leading-relaxed">
              <span className="font-bold">{order.customerName}</span><br />
              <a href={`mailto:${order.email}`} className="underline">{order.email}</a><br />
              {order.phone}
            </p>
            {order.userId ? (
              <p className="text-xs text-neutral-500 mt-1">Registered customer</p>
            ) : (
              <p className="text-xs text-neutral-500 mt-1">Guest checkout</p>
            )}
          </section>

          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.15em] mb-3">Deliver to</h2>
            <p className="leading-relaxed">
              {order.addressLine}<br />
              {order.city}, {order.state}
            </p>
            {order.notes && (
              <p className="mt-3 bg-[#F4F6F6] p-3 text-xs"><span className="font-bold">Note:</span> {order.notes}</p>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-neutral-600">{label}</dt>
      <dd className="font-bold text-right">{value}</dd>
    </div>
  );
}
