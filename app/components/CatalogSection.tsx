import type { ReactNode } from "react";
import type { Category } from "../lib/utilities";
import CategoryPills from "./CategoryPills";

export default function CatalogSection({
  active,
  title = "THE MERCHANDISE LINEUP",
  children,
}: {
  active: Category;
  title?: string;
  children: ReactNode;
}) {
  return (
    <section id="catalog" className="max-w-360 mx-auto px-4 md:px-12 py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="text-3xl font-custom md:text-4xl font-black uppercase tracking-tight">
            {title}
          </h2>
        </div>
        <CategoryPills active={active} />
      </div>
      {children}
    </section>
  );
}
