"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register, type AuthState } from "@/app/actions/auth";
import { btnPrimary, errorClass, inputClass, labelClass } from "../lib/ui";

export default function AuthForm({
  mode,
  next,
}: {
  mode: "login" | "register";
  next: string;
}) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    mode === "login" ? login : register,
    {},
  );
  const f = state.fields ?? {};
  const isLogin = mode === "login";

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {!isLogin && (
        <div>
          <label className={labelClass} htmlFor="name">Full name</label>
          <input id="name" name="name" required defaultValue={f.name} className={inputClass} autoComplete="name" />
        </div>
      )}
      <div>
        <label className={labelClass} htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required defaultValue={f.email} className={inputClass} autoComplete="email" />
      </div>
      <div>
        <label className={labelClass} htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength={isLogin ? undefined : 8} className={inputClass} autoComplete={isLogin ? "current-password" : "new-password"} />
      </div>
      {!isLogin && (
        <div>
          <label className={labelClass} htmlFor="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" required className={inputClass} autoComplete="new-password" />
        </div>
      )}
      {state.error && <p className={errorClass}>{state.error}</p>}
      <button type="submit" disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Please wait…" : isLogin ? "Sign In" : "Create Account"}
      </button>
      <p className="text-xs text-neutral-600 text-center">
        {isLogin ? (
          <>
            New here?{" "}
            <Link href={`/register?next=${encodeURIComponent(next)}`} className="underline font-bold">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href={`/login?next=${encodeURIComponent(next)}`} className="underline font-bold">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
