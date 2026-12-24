import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getBusinessContext } from "@/lib/dashboard/getBusinessContext";
import { createClient } from "@/lib/supabase/server";
import ProductsManager from "@/components/products/ProductsManager";
import {
  PRODUCT_IMAGE_BUCKET,
  isCurrency,
  type CategoryRecord,
  type CurrencyCode,
  type ProductImageView,
  type ProductRecord,
} from "@/lib/products/productTypes";

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsContent />
    </Suspense>
  );
}

function ProductsLoading() {
  return <div className="p-6 text-sm text-slate-400">Loading products...</div>;
}

async function ProductsContent() {
  await connection();

  const context = await getBusinessContext();
  const company = context.company;
  if (!company) {
    redirect("/onboarding");
  }

  const companyId: string = company.id;
  const supabase = await createClient();

  const { data: companyData, error: companyError } = await supabase
    .from("companies")
    .select("currency")
    .eq("id", companyId)
    .maybeSingle();
  if (companyError) throw new Error(companyError.message);

  const rawCurrency: string = (companyData as { currency?: string } | null)?.currency ?? "KZT";
  const companyCurrency: CurrencyCode = isCurrency(rawCurrency) ? rawCurrency : "KZT";

  const { data: categoryData, error: categoryError } = await supabase
    .from("product_categories")
    .select("*")
    .eq("company_id", companyId)
    .order("name", { ascending: true });
  if (categoryError) throw new Error(categoryError.message);
  const categories = (categoryData ?? []) as CategoryRecord[];

  const { data: productData, error: productError } = await supabase
    .from("products")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });
  if (productError) throw new Error(productError.message);
  const rawProducts = (productData ?? []) as Array<Omit<ProductRecord, "images">>;

  const productIds = rawProducts.map((product) => product.id);
  let imageRows: Array<Omit<ProductImageView, "url">> = [];

  if (productIds.length > 0) {
    const { data: imageData, error: imageError } = await supabase
      .from("product_images")
      .select("*")
      .in("product_id", productIds)
      .order("position", { ascending: true });
    if (imageError) throw new Error(imageError.message);
    imageRows = (imageData ?? []) as Array<Omit<ProductImageView, "url">>;
  }

  const images: ProductImageView[] = await Promise.all(
    imageRows.map(async (row) => {
      const { data } = await supabase.storage
        .from(PRODUCT_IMAGE_BUCKET)
        .createSignedUrl(row.storage_path, 3600);
      return { ...row, url: data?.signedUrl ?? null };
    }),
  );

  const products: ProductRecord[] = rawProducts.map((product) => ({
    ...product,
    images: images.filter((image) => image.product_id === product.id),
  }));

  return (
    <ProductsManager
      companyId={companyId}
      companyCurrency={companyCurrency}
      categories={categories}
      products={products}
    />
  );
}