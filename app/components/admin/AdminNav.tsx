"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/enquiries", label: "Bulk Enquiries" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="max-w-360 mx-auto px-4 md:px-8 flex gap-7 overflow-x-auto border-t border-white/15 text-xs font-custom tracking-[0.08em] uppercase">
      {ITEMS.map((item) => {
        const active =
          item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`py-3.5 border-b-2 whitespace-nowrap transition-colors ${
              active ? "border-[#0D8A8A] text-white" : "border-transparent text-neutral-400 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
