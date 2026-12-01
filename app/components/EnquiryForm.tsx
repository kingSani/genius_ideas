"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { btnPrimary, errorClass, inputClass, labelClass, successClass } from "../lib/ui";

export default function EnquiryForm() {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, {});
  const f = state.fields ?? {};

  if (state.success) {
    return (
      <div className="space-y-5">
        <p className={successClass}>
          Thanks — your bulk quote request is in. We&apos;ll reply by email with mockups and pricing.
        </p>
        <Link href="/products" className="underline text-xs">Browse the catalog meanwhile</Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {/* Honeypot — hidden from people, tempting to bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass} htmlFor="name">Your name</label>
          <input id="name" name="name" required defaultValue={f.name} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required defaultValue={f.email} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="phone">Phone (optional)</label>
          <input id="phone" name="phone" type="tel" defaultValue={f.phone} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="organisation">Department / organisation</label>
          <input id="organisation" name="organisation" defaultValue={f.organisation} className={inputClass} />
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="quantity">Approx. quantity</label>
        <input id="quantity" name="quantity" defaultValue={f.quantity} placeholder="e.g. 80 tees + 80 caps" className={inputClass} />
      </div>
      <div>
        <label className={labelClass} htmlFor="details">What do you need?</label>
        <textarea id="details" name="details" required rows={5} defaultValue={f.details} className={inputClass} placeholder="Items, sizes, deadline, design ideas…" />
      </div>
      {state.error && <p className={errorClass}>{state.error}</p>}
      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending ? "Sending…" : "Request Bulk Quote"}
      </button>
    </form>
  );
}
