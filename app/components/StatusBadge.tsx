const styles: Record<string, string> = {
  pending: "bg-neutral-200 text-neutral-800",
  paid: "bg-[#0D8A8A] text-white",
  processing: "bg-[#071919] text-white",
  shipped: "bg-black text-white",
  delivered: "bg-white text-black border border-black",
  cancelled: "bg-white text-neutral-500 border border-neutral-300",
  failed: "bg-red-700 text-white",
  new: "bg-[#0D8A8A] text-white",
  contacted: "bg-black text-white",
  closed: "bg-white text-neutral-500 border border-neutral-300",
  admin: "bg-black text-white",
  customer: "bg-neutral-200 text-neutral-800",
  active: "bg-white text-[#0D8A8A] border border-[#0D8A8A]",
  disabled: "bg-red-700 text-white",
  "in stock": "bg-white text-[#0D8A8A] border border-[#0D8A8A]",
  "sold out": "bg-neutral-200 text-neutral-600",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.12em] ${
        styles[status] ?? "bg-neutral-200 text-neutral-800"
      }`}
    >
      {status}
    </span>
  );
}
