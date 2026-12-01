import { NextResponse } from "next/server";
import { applyTransaction } from "@/app/lib/orders";
import { isValidWebhookSignature, type PaystackTransaction } from "@/app/lib/paystack";

export async function POST(request: Request) {
  // Signature is computed over the *raw* body, so read it as text first.
  const raw = await request.text();
  if (!isValidWebhookSignature(raw, request.headers.get("x-paystack-signature"))) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: { event: string; data: PaystackTransaction };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  }

  try {
    if (event.event === "charge.success") {
      await applyTransaction(event.data);
    }
  } catch (err) {
    console.error("[paystack] webhook processing failed", err);
    // 500 makes Paystack retry the delivery.
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
