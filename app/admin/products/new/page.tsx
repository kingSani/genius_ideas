import { PageHeader } from "@/app/components/admin/AdminUI";
import ProductForm from "@/app/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="Add Product" />
      <ProductForm />
    </>
  );
}
