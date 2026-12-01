import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/app/db";
import { productsTable } from "@/app/db/schema";
import { PageHeader } from "@/app/components/admin/AdminUI";
import ProductForm from "@/app/components/admin/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) notFound();

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, numericId))
    .limit(1);
  if (!product) notFound();

  return (
    <>
      <PageHeader title="Edit Product" />
      <ProductForm product={product} />
    </>
  );
}
