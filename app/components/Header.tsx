"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ShoppingBag, Menu, X, User } from "lucide-react";
import { useRouter } from "next/navigation";

import GeniusIdeasLogo from "./GeniusIdeasLogo";
import { useCart } from "../lib/cart";

const CATEGORY_LINKS = [
  { label: "T-Shirts", href: "/products/t-shirts" },
  { label: "Hoodies & Sweatshirts", href: "/products/hoodies" },
  { label: "Caps", href: "/products/caps" },
  { label: "Wall Art", href: "/products/wall-art" },
  { label: "Cases", href: "/products/cases" },
];

export default function Header() {
  const { count: cartCount } = useCart();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-neutral-200">
      {/* Utility Sub-bar */}
      <div className="hidden md:flex justify-end items-center gap-6 px-8 py-1.5 text-[11px] text-neutral-600 tracking-wider uppercase border-b border-neutral-100">
        <Link href="/#agency" className="hover:underline">
          B2B &amp; Departmental Orders
        </Link>

        <Link href="/#pricing" className="hover:underline">
          Pricing Tiers
        </Link>
      </div>

      {/* Main Navigation */}
      <div className="max-w-360 mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        {/* Left: Mobile Menu + Logo */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="lg:hidden p-1 text-black"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <Link
            href="/"
            className="flex items-center gap-2.5 group"
            onClick={closeMobileMenu}
          >
            <GeniusIdeasLogo className="w-18 h-19 transition-transform duration-200 group-hover:scale-105" />
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-xs font-custom tracking-[0.08em] uppercase">
          {CATEGORY_LINKS.map((category) => (
            <Link
              key={category.href}
              href={category.href}
              className="py-5 border-b-2 border-transparent hover:border-black transition-colors"
            >
              {category.label}
            </Link>
          ))}

          <Link
            href="/bulk-quote"
            className="py-5 border-b-2 border-transparent hover:border-[#0D8A8A] text-[#0D8A8A] transition-colors"
          >
            Custom Bulk Merch
          </Link>
        </nav>

        {/* Right: Search + Shopping Bag */}
        <div className="flex items-center gap-4">
          <form
            onSubmit={handleSearch}
            className="hidden sm:flex items-center bg-[#F4F6F6] px-3 py-1.5 border border-transparent focus-within:border-black transition-colors"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="bg-transparent text-xs outline-none w-32 md:w-44 placeholder:text-neutral-500"
              aria-label="Search products"
            />
            <button type="submit" aria-label="Search">
              <Search size={16} className="text-black" />
            </button>
          </form>

          <Link
            href="/account"
            className="p-2 hover:bg-neutral-100 transition-colors"
            aria-label="Account"
          >
            <User size={20} />
          </Link>

          <Link
            href="/cart"
            className="relative p-2 hover:bg-neutral-100 transition-colors"
            aria-label="Shopping Bag"
          >
            <ShoppingBag size={20} />

            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-[#0D8A8A] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className="lg:hidden bg-white border-t border-neutral-200 px-6 py-6 space-y-4">
          <Link
            href="/products"
            onClick={closeMobileMenu}
            className="block text-sm font-custom tracking-wider uppercase py-1 border-b border-neutral-100"
          >
            All Products
          </Link>

          {CATEGORY_LINKS.map((category) => (
            <Link
              key={category.href}
              href={category.href}
              onClick={closeMobileMenu}
              className="block text-sm font-custom tracking-wider uppercase py-1 border-b border-neutral-100"
            >
              {category.label}
            </Link>
          ))}

          <Link
            href="/bulk-quote"
            onClick={closeMobileMenu}
            className="block text-sm font-custom tracking-wider uppercase text-[#0D8A8A] pt-2"
          >
            B2B BULK MERCH PIPELINE &rarr;
          </Link>
        </nav>
      )}
    </header>
  );
}
