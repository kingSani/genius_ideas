import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import GeniusIdeasLogo from "@/app/components/GeniusIdeasLogo";
import AdminNav from "@/app/components/admin/AdminNav";
import { requireAdmin } from "@/app/lib/auth/session";

export const metadata: Metadata = { title: "Admin | Genius Ideas" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 bg-white text-black font-sans antialiased selection:bg-[#0D8A8A] selection:text-white">
      <Suspense fallback={<div className="min-h-screen bg-[#F4F6F6]" />}>
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </div>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-black text-white">
        <div className="max-w-360 mx-auto px-4 md:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <GeniusIdeasLogo className="w-12 h-12" />
            <span className="text-[11px] font-black uppercase tracking-[0.2em]">
              Admin Console
            </span>
          </div>
          <div className="flex items-center gap-5 text-[11px] font-bold uppercase tracking-wider">
            <Link href="/" className="hover:underline">View Store</Link>
            <span className="hidden sm:inline text-neutral-400">{admin.email}</span>
            <form action={logout}>
              <button className="hover:underline uppercase">Sign Out</button>
            </form>
          </div>
        </div>
        <AdminNav />
      </div>
      <main className="flex-1 max-w-360 w-full mx-auto px-4 md:px-8 py-10">{children}</main>
    </div>
  );
}
