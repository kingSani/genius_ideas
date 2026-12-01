"use server";

import { z } from "zod";
import { db } from "@/app/db";
import { enquiriesTable } from "@/app/db/schema";

export type EnquiryState = {
  error?: string;
  success?: boolean;
  fields?: Record<string, string>;
};

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.email("Enter a valid email address."),
  phone: z.string().trim().max(30).optional(),
  organisation: z.string().trim().max(120).optional(),
  quantity: z.string().trim().max(60).optional(),
  details: z.string().trim().min(10, "Tell us a little about what you need."),
});

export async function submitEnquiry(
  _: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  // Honeypot: real people never fill this hidden field.
  if (raw.website) return { success: true };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message, fields: raw };

  const d = parsed.data;
  await db.insert(enquiriesTable).values({
    name: d.name,
    email: d.email.toLowerCase(),
    phone: d.phone || null,
    organisation: d.organisation || null,
    quantity: d.quantity || null,
    details: d.details,
  });
  return { success: true };
}
