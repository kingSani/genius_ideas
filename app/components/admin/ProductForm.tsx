"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveProduct, type ProductFormState } from "@/app/admin/actions";
import type { DbProduct } from "@/app/db/schema";
import { PRODUCT_CATEGORIES, PRODUCT_TIERS } from "@/app/lib/utilities";
import { btnPrimary, errorClass, inputClass, labelClass } from "@/app/lib/ui";

export default function ProductForm({ product }: { product?: DbProduct }) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(
    saveProduct.bind(null, product?.id ?? null),
    {},
  );

  return (
    <form action={action} className="max-w-2xl space-y-5">
      <div>
        <label className={labelClass} htmlFor="name">Name</label>
        <input id="name" name="name" required defaultValue={product?.name} className={inputClass} />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label className={labelClass} htmlFor="category">Category</label>
          <select id="category" name="category" defaultValue={product?.category ?? PRODUCT_CATEGORIES[0]} className={inputClass}>
            {PRODUCT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="tier">Tier</label>
          <select id="tier" name="tier" defaultValue={product?.tier ?? "STANDARD"} className={inputClass}>
            {PRODUCT_TIERS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="priceNgn">Price (₦)</label>
          <input id="priceNgn" name="priceNgn" type="number" min={100} step={1} required defaultValue={product?.priceNgn} className={inputClass} />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="tag">Badge (optional)</label>
        <input id="tag" name="tag" maxLength={30} defaultValue={product?.tag ?? ""} placeholder="e.g. BESTSELLER" className={inputClass} />
      </div>

      <div>
        <label className={labelClass} htmlFor="description">Description (optional)</label>
        <textarea id="description" name="description" rows={4} defaultValue={product?.description ?? ""} className={inputClass} />
      </div>

      <fieldset className="space-y-3 border border-neutral-200 p-4">
        <legend className="px-2 text-[11px] font-bold uppercase tracking-wider text-neutral-600">Image</legend>
        <div>
          <label className={labelClass} htmlFor="imageFile">Upload (replaces current image)</label>
          <input id="imageFile" name="imageFile" type="file" accept="image/*" className="text-xs" />
        </div>
        <div>
          <label className={labelClass} htmlFor="imageUrl">…or image URL (Cloudinary / Unsplash)</label>
          <input id="imageUrl" name="imageUrl" type="url" defaultValue={product?.image} className={inputClass} />
        </div>
      </fieldset>

      <label className="flex items-center gap-2 text-sm font-bold">
        <input type="checkbox" name="inStock" defaultChecked={product ? product.inStock !== false : true} className="accent-[#0D8A8A] w-4 h-4" />
        In stock
      </label>

      {state.error && <p className={errorClass}>{state.error}</p>}

      <div className="flex gap-3">
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? "Saving…" : product ? "Save Changes" : "Create Product"}
        </button>
        <Link href="/admin/products" className="px-6 py-3 text-xs font-black uppercase tracking-[0.15em] underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
