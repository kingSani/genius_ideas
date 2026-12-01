import type { Metadata } from "next";
import { Suspense } from "react";
import AuthForm from "@/app/components/AuthForm";
import { safeNext } from "@/app/lib/auth/session";

export const metadata: Metadata = { title: "CREATE ACCOUNT | Genius Ideas" };

type SearchParams = Promise<{ next?: string }>;

export default function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <section className="max-w-md mx-auto px-4 py-16">
      <h1 className="text-3xl md:text-4xl font-custom font-black uppercase tracking-tight mb-8">
        CREATE ACCOUNT
      </h1>
      <Suspense fallback={<div className="h-64 bg-[#F4F6F6] animate-pulse" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Form({ searchParams }: { searchParams: SearchParams }) {
  const { next } = await searchParams;
  return <AuthForm mode="register" next={safeNext(next)} />;
}
