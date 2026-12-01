/** Shared Tailwind class strings so forms/buttons match the storefront theme. */
export const labelClass =
  "block text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-1.5";

export const inputClass =
  "w-full bg-[#F4F6F6] border border-transparent focus:border-black outline-none px-3 py-2.5 text-sm transition-colors placeholder:text-neutral-500";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 bg-black text-white px-6 py-3 text-xs font-black tracking-[0.15em] uppercase hover:bg-[#0D8A8A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

export const btnTeal =
  "inline-flex items-center justify-center gap-2 bg-[#0D8A8A] text-white px-6 py-3 text-xs font-black tracking-[0.15em] uppercase hover:bg-[#0b7575] transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

export const btnOutline =
  "inline-flex items-center justify-center gap-2 border border-black text-black px-6 py-3 text-xs font-black tracking-[0.12em] uppercase hover:bg-black hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

export const pillClass = (selected: boolean) =>
  `px-4 py-2 text-xs font-extrabold tracking-[0.12em] uppercase border transition-colors ${
    selected
      ? "bg-black text-white border-black"
      : "bg-white text-black border-neutral-300 hover:border-black"
  }`;

export const errorClass =
  "border border-red-600 bg-red-50 text-red-700 text-xs font-bold px-3 py-2.5";

export const successClass =
  "border border-[#0D8A8A] bg-[#F4F6F6] text-[#0D8A8A] text-xs font-bold px-3 py-2.5";
