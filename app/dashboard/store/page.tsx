import { Suspense } from "react";

import type { Metadata } from "next";

import { connection } from "next/server";

import StoreEditor from "../../../components/store/StoreEditor";

import type { StoreProduct } from "../../../components/store/StorePreview";

import { createClient } from "../../../lib/supabase/server";

import { getBusinessContext } from "../../../lib/dashboard/getBusinessContext";

import { getCompanyImageUrls } from "../../../lib/storage/companyImages";

// ============================================================
// PAGE METADATA
// ============================================================

export const metadata: Metadata = {
  title: "My Store",
};

// ============================================================
// PRODUCT TYPES
// ============================================================

type ProductRow = {
  id: string;
  name: string;
  description: string;
  price: number | string | null;
  currency: string;
  pricing_type: string;
};

type ProductImageRow = {
  product_id: string;
  storage_path: string;
  position: number;
};

// ============================================================
// LOADING
// ============================================================

function StoreLoading() {
  return (
    <div
      role="status"
      aria-label="Loading store"
      className="mx-auto max-w-[1250px] space-y-6"
    >
      <div className="animate-pulse space-y-3">
        <div className="h-9 w-44 rounded-xl bg-white/[0.06]" />

        <div className="h-4 w-72 max-w-full rounded-lg bg-white/[0.035]" />
      </div>

      <div className="h-12 w-64 max-w-full animate-pulse rounded-2xl bg-white/[0.04]" />

      <div className="h-[480px] animate-pulse rounded-[22px] border border-white/[0.06] bg-[#10131F]" />

      <div className="h-[280px] animate-pulse rounded-[22px] border border-white/[0.06] bg-[#10131F]" />

      <span className="sr-only">
        Loading your store information...
      </span>
    </div>
  );
}

// ============================================================
// STORE DATA
// ============================================================

async function StoreContent() {
  await connection();

  const business = await getBusinessContext();

  const supabase = await createClient();

  const company = business.company;

  // Load branding and published products.

  const [images, productResult] =
    await Promise.all([
      getCompanyImageUrls(
        supabase,
        company.id,
        company.logo_url,
        company.cover_url
      ),

      supabase
        .from("products")
        .select(`
          id,
          name,
          description,
          price,
          currency,
          pricing_type
        `)
        .eq("company_id", company.id)
        .eq("status", "published")
        .order("is_featured", {
          ascending: false,
        })
        .order("sort_order", {
          ascending: true,
        })
        .order("created_at", {
          ascending: false,
        })
        .limit(24),
    ]);

  if (productResult.error) {
    console.error(
      "OrderPilot store products error:",
      productResult.error.message
    );

    throw new Error(
      "Unable to load the store catalog."
    );
  }

  const products =
    (productResult.data ?? []) as ProductRow[];

  const productIds = products.map(
    (product) => product.id
  );

  // Load product images.

  let productImages: ProductImageRow[] = [];

  if (productIds.length > 0) {
    const { data, error } = await supabase
      .from("product_images")
      .select(`
        product_id,
        storage_path,
        position
      `)
      .eq("company_id", company.id)
      .in("product_id", productIds)
      .order("position", {
        ascending: true,
      });

    if (error) {
      console.error(
        "OrderPilot product images error:",
        error.message
      );

      throw new Error(
        "Unable to load product images."
      );
    }

    productImages =
      (data ?? []) as ProductImageRow[];
  }

  // Create temporary image URLs for store preview.

  const previewProducts: StoreProduct[] =
    await Promise.all(
      products.map(async (product) => {
        const firstImage = productImages.find(
          (image) =>
            image.product_id === product.id
        );

        let imageUrl: string | null = null;

        if (
          firstImage &&
          firstImage.storage_path.startsWith(
            `${company.id}/${product.id}/`
          )
        ) {
          const { data, error } =
            await supabase.storage
              .from("product-images")
              .createSignedUrl(
                firstImage.storage_path,
                3600
              );

          if (!error && data) {
            imageUrl = data.signedUrl;
          }
        }

        return {
          id: product.id,

          name: product.name,

          description: product.description,

          price:
            product.price === null
              ? null
              : Number(product.price),

          currency: product.currency,

          pricing_type: product.pricing_type,

          imageUrl,
        };
      })
    );

  return (
    <StoreEditor
      key={company.id}
      company={company}
      initialLogoUrl={images.logoUrl}
      initialCoverUrl={images.coverUrl}
      products={previewProducts}
    />
  );
}

// ============================================================
// STORE PAGE
// ============================================================

export default function StorePage() {
  return (
    <Suspense fallback={<StoreLoading />}>
      <StoreContent />
    </Suspense>
  );
}