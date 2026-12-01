import type { ReactNode } from "react";

export function PageHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
      <h1 className="text-2xl md:text-3xl font-custom font-black uppercase tracking-tight">
        {title}
      </h1>
      {action}
    </div>
  );
}

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="border border-neutral-200 overflow-x-auto">
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

export const th =
  "text-left px-4 py-3 bg-[#F4F6F6] text-[11px] font-bold uppercase tracking-wider text-neutral-600 whitespace-nowrap";
export const td = "px-4 py-3 align-middle";

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="border border-neutral-200 py-14 text-center text-sm font-bold uppercase tracking-wider text-neutral-500">
      {children}
    </div>
  );
}

export const smallBtn =
  "px-3 py-1.5 border border-black text-[11px] font-black uppercase tracking-[0.1em] hover:bg-black hover:text-white transition-colors";
export const dangerBtn =
  "px-3 py-1.5 border border-red-700 text-red-700 text-[11px] font-black uppercase tracking-[0.1em] hover:bg-red-700 hover:text-white transition-colors";
