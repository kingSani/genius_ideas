"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/app/db";
import { usersTable } from "@/app/db/schema";
import { hashPassword, verifyPassword } from "@/app/lib/auth/password";
import { createSession, destroySession, safeNext } from "@/app/lib/auth/session";

export type AuthState = { error?: string; fields?: Record<string, string> };

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name."),
    email: z.email("Enter a valid email address.").transform((v) => v.toLowerCase()),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Passwords do not match.",
    path: ["confirm"],
  });

export async function register(_: AuthState, formData: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = registerSchema.safeParse(raw);
  const fields = { name: raw.name ?? "", email: raw.email ?? "" };
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, fields };
  }
  const { name, email, password } = parsed.data;

  const [existing] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);
  if (existing) {
    return { error: "An account with this email already exists. Sign in instead.", fields };
  }

  const [user] = await db
    .insert(usersTable)
    .values({ name, email, passwordHash: await hashPassword(password) })
    .returning({ id: usersTable.id, role: usersTable.role });

  await createSession({ userId: user.id, role: "customer" });
  redirect(safeNext(raw.next));
}

export async function login(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");
  const fields = { email };

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);

  // Same message for unknown email / wrong password / disabled account.
  const invalid: AuthState = { error: "Invalid email or password.", fields };
  if (!user) return invalid;
  if (!(await verifyPassword(password, user.passwordHash))) return invalid;
  if (!user.isActive) {
    return { error: "This account has been disabled. Contact support.", fields };
  }

  await db
    .update(usersTable)
    .set({ lastLoginAt: new Date() })
    .where(eq(usersTable.id, user.id));

  const role = user.role === "admin" ? "admin" : "customer";
  await createSession({ userId: user.id, role });
  redirect(safeNext(next, role === "admin" ? "/admin" : "/account"));
}

export async function logout() {
  await destroySession();
  redirect("/");
}
