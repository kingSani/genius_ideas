import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import ClearCartOnMount from "@/app/components/ClearCartOnMount";
import { db } from "@/app/db";
import { ordersTable } from "@/app/db/schema";
import { confirmPayment, type PaymentOutcome } from "@/app/lib/orders";
import { btnOutline, btnPrimary } from "@/app/lib/ui";
import { formatNgn } from "@/app/lib/utilities";

export const metadata: Metadata = { title: "Payment | Genius Ideas" };

type SearchParams = Promise<{ reference?: string; trxref?: string }>;

export default function VerifyPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <section className="max-w-3xl mx-auto px-4 md:px-12 py-16">
      <Suspense
        fallback={
          <p className="text-sm font-bold uppercase tracking-wider animate-pulse">
            Confirming your payment…
          </p>
        }
      >
        <Result searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Result({ searchParams }: { searchParams: SearchParams }) {
  const { reference, trxref } = await searchParams;
  const ref = reference ?? trxref;

  if (!ref) {
    return (
      <Panel icon="fail" title="No payment found" body="This page needs a payment reference.">
        <Link href="/cart" className={btnOutline}>Back to bag</Link>
      </Panel>
    );
  }

  let outcome: PaymentOutcome;
  try {
    outcome = await confirmPayment(ref);
  } catch (err) {
    console.error("[paystack] verify failed", err);
    outcome = { state: "pending" };
  }

  if (outcome.state === "paid") {
    const [order] = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.reference, ref))
      .limit(1);
    return (
      <>
        <ClearCartOnMount />
        <Panel
          icon="ok"
          title="Payment received"
          body={`Thank you${order ? `, ${order.customerName.split(" ")[0]}` : ""}. We've got your order and will start preparing it.`}
        >
          <dl className="text-sm space-y-1 bg-[#F4F6F6] p-4 w-full">
            <div className="flex justify-between"><dt className="text-neutral-600">Order reference</dt><dd className="font-mono font-bold">{ref}</dd></div>
            {order && (
              <div className="flex justify-between"><dt className="text-neutral-600">Total paid</dt><dd className="font-bold">{formatNgn(order.totalNgn)}</dd></div>
            )}
          </dl>
          <div className="flex gap-3 flex-wrap">
            <Link href="/account" className={btnPrimary}>View my orders</Link>
            <Link href="/products" className={btnOutline}>Keep shopping</Link>
          </div>
        </Panel>
      </>
    );
  }

  if (outcome.state === "pending") {
    return (
      <Panel
        icon="wait"
        title="Payment not completed"
        body="We haven't received a confirmation yet. If you were charged, it will update shortly — otherwise you can try again. Your bag is still saved."
      >
        <p className="font-mono text-xs text-neutral-500">Reference: {ref}</p>
        <Link href="/checkout" className={btnPrimary}>Try again</Link>
      </Panel>
    );
  }

  if (outcome.state === "mismatch") {
    return (
      <Panel
        icon="wait"
        title="We're checking your payment"
        body="The amount received didn't match your order, so we've held it for review. Please contact us with the reference below."
      >
        <p className="font-mono text-xs text-neutral-500">Reference: {ref}</p>
      </Panel>
    );
  }

  return (
    <Panel
      icon="fail"
      title="Payment failed"
      body="Your payment didn't go through and you haven't been charged. Your bag is still saved."
    >
      <Link href="/checkout" className={btnPrimary}>Try again</Link>
    </Panel>
  );
}

function Panel({
  icon,
  title,
  body,
  children,
}: {
  icon: "ok" | "wait" | "fail";
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  const Icon = icon === "ok" ? CheckCircle2 : icon === "wait" ? Clock : XCircle;
  const color = icon === "ok" ? "text-[#0D8A8A]" : icon === "wait" ? "text-neutral-700" : "text-red-700";
  return (
    <div className="flex flex-col items-start gap-5">
      <Icon size={40} className={color} />
      <h1 className="text-3xl md:text-4xl font-custom font-black uppercase tracking-tight">{title}</h1>
      <p className="text-sm text-neutral-600 leading-relaxed max-w-xl">{body}</p>
      {children}
    </div>
  );
}
