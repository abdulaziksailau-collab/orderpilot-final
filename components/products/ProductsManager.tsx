"use client";

/* eslint-disable @next/next/no-img-element */

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Archive, Eye, EyeOff, Package, Pencil, Plus, RotateCcw, Tag, X } from "lucide-react";

import { createClient } from "../../lib/supabase/client";
import {
  AVAILABILITY_LABELS,
  PRODUCT_TYPE_LABELS,
  STATUS_LABELS,
  formatProductPrice,
  formatProductionTime,
  getErrorMessage,
  type CategoryRecord,
  type CurrencyCode,
  type ProductRecord,
  type ProductStatus,
} from "../../lib/products/productTypes";
import ProductForm from "./ProductForm";

type Props = {
  companyId: string;
  companyCurrency: CurrencyCode;
  categories: CategoryRecord[];
  products: ProductRecord[];
};

type Filter = "all" | ProductStatus;
type Notice = { type: "success" | "error"; text: string } | null;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "hidden", label: "Hidden" },
  { value: "archived", label: "Archived" },
];

const STATUS_STYLES: Record<ProductStatus, string> = {
  published: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  draft: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  hidden: "border-slate-400/30 bg-slate-400/10 text-slate-300",
  archived: "border-white/10 bg-white/5 text-slate-500",
};

const secondaryButton =
  "inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50";

export default function ProductsManager({
  companyId,
  companyCurrency,
  categories,
  products,
}: Props) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<ProductRecord | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [categoryName, setCategoryName] = useState("");

  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  );

  const counts = useMemo(() => {
    const result: Record<Filter, number> = {
      all: 0,
      published: 0,
      draft: 0,
      hidden: 0,
      archived: 0,
    };
    for (const product of products) {
      result[product.status] += 1;
      if (product.status !== "archived") result.all += 1;
    }
    return result;
  }, [products]);

  const visibleProducts = products.filter((product) =>
    filter === "all" ? product.status !== "archived" : product.status === filter,
  );

  function showError(error: unknown) {
    setNotice({ type: "error", text: getErrorMessage(error) });
  }

  function showSuccess(text: string) {
    setNotice({ type: "success", text });
  }

  function handleSaved(message: string) {
    setEditing(null);
    showSuccess(message);
    router.refresh();
  }

  async function changeStatus(product: ProductRecord, status: ProductStatus) {
    if (
      status === "published" &&
      product.images.length === 0 &&
      !window.confirm("This product has no photos. Publish it anyway?")
    ) {
      return;
    }

    if (
      status === "archived" &&
      !window.confirm(`Archive "${product.name}"? It will be removed from your store. You can restore it later.`)
    ) {
      return;
    }

    setBusy(true);
    setNotice(null);

    const { error } = await supabase
      .from("products")
      .update({ status })
      .eq("id", product.id)
      .eq("company_id", companyId);

    setBusy(false);

    if (error) {
      showError(error);
      return;
    }

    showSuccess(`"${product.name}" is now ${STATUS_LABELS[status].toLowerCase()}.`);
    router.refresh();
  }

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = categoryName.trim();
    if (name.length < 2 || name.length > 80) {
      setNotice({ type: "error", text: "Category name must be 2–80 characters." });
      return;
    }

    setBusy(true);
    setNotice(null);

    const { error } = await supabase.from("product_categories").insert({
      company_id: companyId,
      name,
    });

    setBusy(false);

    if (error) {
      setNotice({
        type: "error",
        text: error.code === "23505" ? "This category already exists." : error.message,
      });
      return;
    }

    setCategoryName("");
    showSuccess(`Category "${name}" added.`);
    router.refresh();
  }

  async function deleteCategory(category: CategoryRecord) {
    if (
      !window.confirm(
        `Delete category "${category.name}"? Its products will stay in the catalog without a category.`,
      )
    ) {
      return;
    }

    setBusy(true);
    setNotice(null);

    const { error: clearError } = await supabase
      .from("products")
      .update({ category_id: null })
      .eq("company_id", companyId)
      .eq("category_id", category.id);

    if (clearError) {
      setBusy(false);
      showError(clearError);
      return;
    }

    const { error } = await supabase
      .from("product_categories")
      .delete()
      .eq("id", category.id)
      .eq("company_id", companyId);

    setBusy(false);

    if (error) {
      showError(error);
      return;
    }

    showSuccess(`Category "${category.name}" deleted.`);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
            Business management
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Products</h1>
          <p className="mt-2 text-sm text-slate-400">
            Add products and services with photos, prices and production times. Published items appear in My Store.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNotice(null);
            setEditing("new");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          disabled={editing !== null}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add product
        </button>
      </header>

      {notice && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
              : "border-red-400/30 bg-red-400/10 text-red-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      {editing !== null && (
        <ProductForm
          key={editing === "new" ? "new-product" : editing.id}
          companyId={companyId}
          companyCurrency={companyCurrency}
          categories={categories}
          product={editing === "new" ? null : editing}
          onSaved={handleSaved}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              filter === item.value
                ? "border-violet-400/50 bg-violet-500/20 text-white"
                : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
            }`}
          >
            {item.label}
            <span className="ml-2 text-xs opacity-70">{counts[item.value]}</span>
          </button>
        ))}
      </div>

      {visibleProducts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
          <Package className="mx-auto h-10 w-10 text-violet-300" />
          <h2 className="mt-4 text-lg font-semibold text-white">No products here yet</h2>
          <p className="mt-2 text-sm text-slate-400">
            Create your first product with photos, a description and a price.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((product) => {
            const cover = product.images[0]?.url ?? null;
            const categoryName = product.category_id
              ? categoryNames.get(product.category_id) ?? "No category"
              : "No category";

            return (
              <article
                key={product.id}
                className="overflow-hidden rounded-3xl border border-white/10 bg-[#10131F]"
              >
                <div className="relative aspect-[4/3] bg-[#171B2A]">
                  {cover ? (
                    <img src={cover} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-slate-600">
                      <Package className="h-10 w-10" />
                    </div>
                  )}

                  <span
                    className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-xs font-medium ${STATUS_STYLES[product.status]}`}
                  >
                    {STATUS_LABELS[product.status]}
                  </span>

                  {product.is_featured && (
                    <span className="absolute right-3 top-3 rounded-full bg-violet-600/90 px-3 py-1 text-xs font-medium text-white">
                      Featured
                    </span>
                  )}
                </div>

                <div className="space-y-3 p-5">
                  <div>
                    <h2 className="truncate text-lg font-semibold text-white">{product.name}</h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {categoryName} · {PRODUCT_TYPE_LABELS[product.type]} · {product.images.length} photo
                      {product.images.length === 1 ? "" : "s"}
                    </p>
                  </div>

                  <p className="text-base font-semibold text-violet-200">{formatProductPrice(product)}</p>

                  <p className="text-xs text-slate-400">
                    {AVAILABILITY_LABELS[product.availability]} · {formatProductionTime(product)}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      disabled={busy || editing !== null}
                      onClick={() => {
                        setNotice(null);
                        setEditing(product);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className={secondaryButton}
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>

                    {product.status === "archived" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => changeStatus(product, "draft")}
                        className={secondaryButton}
                      >
                        <RotateCcw className="h-4 w-4" />
                        Restore
                      </button>
                    ) : (
                      <>
                        {product.status === "published" ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => changeStatus(product, "hidden")}
                            className={secondaryButton}
                          >
                            <EyeOff className="h-4 w-4" />
                            Hide
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => changeStatus(product, "published")}
                            className={secondaryButton}
                          >
                            <Eye className="h-4 w-4" />
                            Publish
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => changeStatus(product, "archived")}
                          className={secondaryButton}
                        >
                          <Archive className="h-4 w-4" />
                          Archive
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="rounded-3xl border border-white/10 bg-[#10131F] p-6">
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5 text-violet-300" />
          <h2 className="text-lg font-semibold text-white">Categories</h2>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Group products, for example Wardrobes, Kitchens or Desserts.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {categories.length === 0 && <span className="text-sm text-slate-500">No categories yet.</span>}

          {categories.map((category) => (
            <span
              key={category.id}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-4 pr-2 text-sm text-slate-200"
            >
              {category.name}
              <button
                type="button"
                disabled={busy}
                onClick={() => deleteCategory(category)}
                aria-label={`Delete ${category.name}`}
                className="rounded-full p-1 text-slate-500 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>

        <form onSubmit={addCategory} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            maxLength={80}
            placeholder="New category, e.g. Wardrobes"
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0C0F19] px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-violet-400/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || !categoryName.trim()}
            className="rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15 disabled:opacity-50"
          >
            Add category
          </button>
        </form>
      </section>
    </div>
  );
}