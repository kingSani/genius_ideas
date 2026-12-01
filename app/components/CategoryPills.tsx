import Link from "next/link";
import { CATEGORIES, categoryHref, type Category } from "../lib/utilities";
import { pillClass } from "../lib/ui";

/** Sharp rectangular filter buttons — real links, so the URL is the state. */
export default function CategoryPills({ active }: { active: Category }) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((category) => (
        <Link
          key={category}
          href={categoryHref(category)}
          scroll={false}
          aria-current={active === category ? "page" : undefined}
          className={pillClass(active === category)}
        >
          {category}
        </Link>
      ))}
    </div>
  );
}
