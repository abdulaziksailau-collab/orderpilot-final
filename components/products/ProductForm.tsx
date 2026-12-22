"use client";

import { useMemo, useRef, useState, useEffect, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  AVAILABILITY_LABELS,
  AVAILABILITY_OPTIONS,
  CURRENCIES,
  MAX_PRODUCT_IMAGES,
  PRICING_LABELS,
  PRICING_TYPES,
  PRODUCT_IMAGE_ACCEPT,
  PRODUCT_IMAGE_BUCKET,
  PRODUCT_STATUSES,
  PRODUCT_TYPE_LABELS,
  PRODUCT_TYPES,
  PRODUCT_UNITS,
  STATUS_LABELS,
  UNIT_LABELS,
  getErrorMessage,
  imageExtension,
  validateProductImage,
  type Availability,
  type CategoryRecord,
  type CurrencyCode,
  type PricingType,
  type ProductImageView,
  type ProductRecord,
  type ProductStatus,
  type ProductType,
  type ProductUnit,
} from "@/lib/products/productTypes";

type Props = {
  companyId: string;
  companyCurrency: CurrencyCode;
  categories: CategoryRecord[];
  product: ProductRecord | null;
  onSaved: (message: string) => void;
  onCancel: () => void;
};

type FormState = {
  name: string;
  description: string;
  categoryId: string;
  type: ProductType;
  pricingType: PricingType;
  price: string;
  currency: CurrencyCode;
  unit: ProductUnit;
  productionMin: string;
  productionMax: string;
  availability: Availability;
  stockQuantity: string;
  isCustomizable: boolean;
  customizationDetails: string;
  minimumOrder: string;
  sku: string;
  status: ProductStatus;
  isFeatured: boolean;
};

type NewPhoto = {
  id: string;
  file: File;
  previewUrl: string;
};

const inputClass =
  "w-full rounded-2xl border border-white/10 bg-[#0C0F19] px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500 disabled:opacity-50";
const labelClass = "mb-2 block text-sm font-medium text-slate-300";

function createInitialState(product: ProductRecord | null, companyCurrency: CurrencyCode): FormState {
  if (!product) {
    return {
      name: "",
      description: "",
      categoryId: "",
      type: "product",
      pricingType: "fixed",
      price: "",
      currency: companyCurrency,
      unit: "piece",
      productionMin: "",
      productionMax: "",
      availability: "made_to_order",
      stockQuantity: "",
      isCustomizable: false,
      customizationDetails: "",
      minimumOrder: "",
      sku: "",
      status: "draft",
      isFeatured: false,
    };
  }

  return {
    name: product.name,
    description: product.description ?? "",
    categoryId: product.category_id ?? "",
    type: product.type,
    pricingType: product.pricing_type,
    price: product.price === null ? "" : String(product.price),
    currency: product.currency,
    unit: product.unit ?? "piece",
    productionMin: product.production_min_days === null ? "" : String(product.production_min_days),
    productionMax: product.production_max_days === null ? "" : String(product.production_max_days),
    availability: product.availability,
    stockQuantity: product.stock_quantity === null ? "" : String(product.stock_quantity),
    isCustomizable: product.is_customizable,
    customizationDetails: product.customization_details ?? "",
    minimumOrder: product.minimum_order === null ? "" : String(product.minimum_order),
    sku: product.sku ?? "",
    status: product.status,
    isFeatured: product.is_featured,
  };
}

function toOptionalNumber(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  return Number(trimmed.replace(",", "."));
}

function validateForm(form: FormState): string | null {
  const name = form.name.trim();
  if (name.length < 2) return "Product name must be at least 2 characters.";
  if (name.length > 120) return "Product name must be 120 characters or fewer.";

  const description = form.description.trim();
  if (description.length === 0) return "Please add a short description.";
  if (description.length > 1000) return "Description must be 1000 characters or fewer.";

  if (form.pricingType !== "on_request") {
    const price = toOptionalNumber(form.price);
    if (price === null || !Number.isFinite(price) || price <= 0) {
      return "Enter a price greater than 0, or choose Price on request.";
    }
  }

  const minDays = toOptionalNumber(form.productionMin);
  const maxDays = toOptionalNumber(form.productionMax);
  if (minDays !== null && (!Number.isInteger(minDays) || minDays < 0)) {
    return "Minimum production days must be a whole number, 0 or more.";
  }
  if (maxDays !== null && (!Number.isInteger(maxDays) || maxDays < 0)) {
    return "Maximum production days must be a whole number, 0 or more.";
  }
  if (minDays !== null && maxDays !== null && maxDays < minDays) {
    return "Maximum production days cannot be less than the minimum.";
  }

  const stock = toOptionalNumber(form.stockQuantity);
  if (stock !== null && (!Number.isInteger(stock) || stock < 0)) {
    return "Stock quantity must be a whole number, 0 or more.";
  }

  const minimumOrder = toOptionalNumber(form.minimumOrder);
  if (minimumOrder !== null && (!Number.isInteger(minimumOrder) || minimumOrder < 1)) {
    return "Minimum order must be a whole number, 1 or more.";
  }

  const sku = form.sku.trim();
  if (sku.length > 40) return "SKU must be 40 characters or fewer.";
  if (sku && !/^[A-Za-z0-9_-]+$/.test(sku)) {
    return "SKU can contain only letters, numbers, hyphens and underscores.";
  }

  if (form.customizationDetails.trim().length > 1000) {
    return "Customization details must be 1000 characters or fewer.";
  }

  return null;
}

function buildPayload(form: FormState) {
  const onRequest = form.pricingType === "on_request";
  return {
    name: form.name.trim(),
    description: form.description.trim(),
    category_id: form.categoryId || null,
    type: form.type,
    pricing_type: form.pricingType,
    price: onRequest ? null : toOptionalNumber(form.price),
    currency: form.currency,
    unit: form.unit,
    production_min_days: toOptionalNumber(form.productionMin),
    production_max_days: toOptionalNumber(form.productionMax),
    availability: form.availability,
    stock_quantity: toOptionalNumber(form.stockQuantity),
    is_customizable: form.isCustomizable,
    customization_details:
      form.isCustomizable && form.customizationDetails.trim() ? form.customizationDetails.trim() : null,
    minimum_order: toOptionalNumber(form.minimumOrder),
    sku: form.sku.trim() || null,
    status: form.status,
    is_featured: form.isFeatured,
  };
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-t border-white/10 pt-6 first:border-t-0 first:pt-0">
      <div>
        <h3 className="text-base font-semibold text-white">{title}</h3>
        {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <span className={labelClass}>{label}</span>
      {children}
    </div>
  );
}

export default function ProductForm({
  companyId,
  companyCurrency,
  categories,
  product,
  onSaved,
  onCancel,
}: Props) {
  const supabase = useMemo(() => createClient(), []);

  const [form, setForm] = useState<FormState>(() => createInitialState(product, companyCurrency));
  const [savedProductId, setSavedProductId] = useState<string | null>(product?.id ?? null);
  const [existingImages, setExistingImages] = useState<ProductImageView[]>(product?.images ?? []);
  const [pendingRemovalIds, setPendingRemovalIds] = useState<string[]>([]);
  const [newPhotos, setNewPhotos] = useState<NewPhoto[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewUrls = useRef<string[]>([]);

  useEffect(() => {
    const urls = previewUrls;
    return () => {
      urls.current.forEach((url) => URL.revokeObjectURL(url));
      urls.current = [];
    };
  }, []);

  const visibleImages = existingImages.filter((image) => !pendingRemovalIds.includes(image.id));
  const photoCount = visibleImages.length + newPhotos.length;
  const canAddMore = photoCount < MAX_PRODUCT_IMAGES;

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function togglePendingRemoval(imageId: string) {
    setPendingRemovalIds((prev) =>
      prev.includes(imageId) ? prev.filter((id) => id !== imageId) : [...prev, imageId],
    );
  }

  function removeNewPhoto(photo: NewPhoto) {
    URL.revokeObjectURL(photo.previewUrl);
    previewUrls.current = previewUrls.current.filter((url) => url !== photo.previewUrl);
    setNewPhotos((prev) => prev.filter((item) => item.id !== photo.id));
  }

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    setError(null);
    if (files.length === 0) return;

    const slotsLeft = MAX_PRODUCT_IMAGES - photoCount;
    if (files.length > slotsLeft) {
      setError(
        slotsLeft > 0
          ? `You can add ${slotsLeft} more photo${slotsLeft === 1 ? "" : "s"}. The limit is ${MAX_PRODUCT_IMAGES} per product.`
          : `This product already has ${MAX_PRODUCT_IMAGES} photos. Remove one to add another.`,
      );
      return;
    }

    for (const file of files) {
      const problem = validateProductImage(file);
      if (problem) {
        setError(problem);
        return;
      }
    }

    const additions: NewPhoto[] = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.push(previewUrl);
      return { id: crypto.randomUUID(), file, previewUrl };
    });

    setNewPhotos((prev) => [...prev, ...additions]);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const problem = validateForm(form);
    if (problem) {
      setError(problem);
      return;
    }

    setSaving(true);
    setError(null);
    let productWritten = savedProductId !== null;

    try {
      const payload = buildPayload(form);
      let targetId: string;

      if (savedProductId) {
        const { error: updateError } = await supabase
          .from("products")
          .update(payload)
          .eq("id", savedProductId)
          .eq("company_id", companyId);
        if (updateError) throw updateError;
        targetId = savedProductId;
      } else {
        const { data, error: insertError } = await supabase
          .from("products")
          .insert({ ...payload, company_id: companyId })
          .select("id")
          .single();
        if (insertError) throw insertError;
        targetId = data.id as string;
        setSavedProductId(targetId);
        productWritten = true;
      }

      // 1) Remove photos marked for removal: delete the row first, then the file.
      const removals = existingImages.filter((image) => pendingRemovalIds.includes(image.id));
      for (const image of removals) {
        const { error: rowError } = await supabase
          .from("product_images")
          .delete()
          .eq("id", image.id)
          .eq("product_id", targetId);
        if (rowError) throw rowError;

        const { error: fileError } = await supabase.storage
          .from(PRODUCT_IMAGE_BUCKET)
          .remove([image.storage_path]);
        if (fileError) throw fileError;

        setExistingImages((prev) => prev.filter((item) => item.id !== image.id));
        setPendingRemovalIds((prev) => prev.filter((id) => id !== image.id));
      }

      // 2) Upload new photos into the first free positions.
      const takenPositions = new Set(visibleImages.map((image) => image.position));
      const altText = form.name.trim();

      for (const photo of newPhotos) {
        let position = 1;
        while (takenPositions.has(position)) position += 1;
        if (position > MAX_PRODUCT_IMAGES) {
          throw new Error(`A product can have at most ${MAX_PRODUCT_IMAGES} photos.`);
        }

        const storagePath = `${companyId}/${targetId}/${crypto.randomUUID()}.${imageExtension(photo.file)}`;

        const { error: uploadError } = await supabase.storage
          .from(PRODUCT_IMAGE_BUCKET)
          .upload(storagePath, photo.file, { contentType: photo.file.type, upsert: false });
        if (uploadError) throw uploadError;

        const { data: imageRow, error: imageError } = await supabase
          .from("product_images")
          .insert({
            product_id: targetId,
            company_id: companyId,
            storage_path: storagePath,
            position,
            alt_text: altText,
          })
          .select("id")
          .single();

        if (imageError) {
          await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([storagePath]);
          throw imageError;
        }

        const { data: signed } = await supabase.storage
          .from(PRODUCT_IMAGE_BUCKET)
          .createSignedUrl(storagePath, 3600);

        takenPositions.add(position);
        setExistingImages((prev) => [
          ...prev,
          {
            id: imageRow.id as string,
            product_id: targetId,
            storage_path: storagePath,
            position,
            alt_text: altText,
            url: signed?.signedUrl ?? null,
          },
        ]);
        removeNewPhoto(photo);
      }

      setSaving(false);
      onSaved(product ? "Product updated." : "Product created.");
    } catch (caught) {
      const message = getErrorMessage(caught);
      setError(
        productWritten
          ? `The product was saved, but a step failed: ${message}. Fix the issue and press Save again.`
          : message,
      );
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 rounded-3xl border border-white/10 bg-[#111421] p-5 shadow-2xl sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">{product ? "Edit product" : "Add product"}</h2>
          <p className="mt-1 text-sm text-slate-400">Only published products appear in your public store.</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
        >
          Close
        </button>
      </div>

      <Section title="Basic information">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name *">
            <input
              value={form.name}
              onChange={(event) => updateField("name", event.target.value)}
              maxLength={120}
              placeholder="e.g. Sliding wardrobe, 3 doors"
              className={inputClass}
              disabled={saving}
            />
          </Field>
          <Field label="Type">
            <select
              value={form.type}
              onChange={(event) => updateField("type", event.target.value as ProductType)}
              className={inputClass}
              disabled={saving}
            >
              {PRODUCT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {PRODUCT_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Category">
            <select
              value={form.categoryId}
              onChange={(event) => updateField("categoryId", event.target.value)}
              className={inputClass}
              disabled={saving}
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Description *">
          <textarea
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Materials, dimensions, what is included, how it is made."
            className={inputClass}
            disabled={saving}
          />
        </Field>
      </Section>

      <Section title="Pricing">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Pricing type">
            <select
              value={form.pricingType}
              onChange={(event) => updateField("pricingType", event.target.value as PricingType)}
              className={inputClass}
              disabled={saving}
            >
              {PRICING_TYPES.map((pricing) => (
                <option key={pricing} value={pricing}>
                  {PRICING_LABELS[pricing]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Price">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={form.price}
              onChange={(event) => updateField("price", event.target.value)}
              placeholder={form.pricingType === "on_request" ? "Not needed" : "e.g. 150000"}
              className={inputClass}
              disabled={saving || form.pricingType === "on_request"}
            />
          </Field>
          <Field label="Currency">
            <select
              value={form.currency}
              onChange={(event) => updateField("currency", event.target.value as CurrencyCode)}
              className={inputClass}
              disabled={saving}
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Unit">
            <select
              value={form.unit}
              onChange={(event) => updateField("unit", event.target.value as ProductUnit)}
              className={inputClass}
              disabled={saving}
            >
              {PRODUCT_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {UNIT_LABELS[unit]}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Section>

      <Section title="Production and availability">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Production time, min (days)">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              value={form.productionMin}
              onChange={(event) => updateField("productionMin", event.target.value)}
              className={inputClass}
              disabled={saving}
            />
          </Field>
          <Field label="Production time, max (days)">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              value={form.productionMax}
              onChange={(event) => updateField("productionMax", event.target.value)}
              className={inputClass}
              disabled={saving}
            />
          </Field>
          <Field label="Availability">
            <select
              value={form.availability}
              onChange={(event) => updateField("availability", event.target.value as Availability)}
              className={inputClass}
              disabled={saving}
            >
              {AVAILABILITY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {AVAILABILITY_LABELS[option]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Stock quantity (optional)">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              value={form.stockQuantity}
              onChange={(event) => updateField("stockQuantity", event.target.value)}
              className={inputClass}
              disabled={saving}
            />
          </Field>
          <Field label="Minimum order (optional)">
            <input
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={form.minimumOrder}
              onChange={(event) => updateField("minimumOrder", event.target.value)}
              className={inputClass}
              disabled={saving}
            />
          </Field>
          <Field label="SKU (optional)">
            <input
              value={form.sku}
              onChange={(event) => updateField("sku", event.target.value)}
              maxLength={40}
              placeholder="e.g. WARD-3D-01"
              className={inputClass}
              disabled={saving}
            />
          </Field>
        </div>
      </Section>

      <Section title="Customization">
        <label className="flex items-center gap-3 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={form.isCustomizable}
            onChange={(event) => updateField("isCustomizable", event.target.checked)}
            disabled={saving}
            className="h-4 w-4 accent-violet-500"
          />
          Customers can request custom sizes, colours or materials
        </label>
        {form.isCustomizable && (
          <Field label="Customization details">
            <textarea
              value={form.customizationDetails}
              onChange={(event) => updateField("customizationDetails", event.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="e.g. Any size up to 3 m wide, 40+ colours, oak or MDF finish."
              className={inputClass}
              disabled={saving}
            />
          </Field>
        )}
      </Section>

      <Section
        title="Photos"
        description={`Up to ${MAX_PRODUCT_IMAGES} photos. JPG, PNG or WebP, 5 MB each. The first photo is the main one.`}
      >
        <p className="text-sm text-slate-400">
          {photoCount} of {MAX_PRODUCT_IMAGES} photos
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {existingImages.map((image) => {
            const removing = pendingRemovalIds.includes(image.id);
            return (
              <div
                key={image.id}
                className={`overflow-hidden rounded-2xl border border-white/10 bg-[#0C0F19] ${removing ? "opacity-40" : ""}`}
              >
                <div className="aspect-square">
                  {image.url ? (
                    <img src={image.url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-500">No preview</div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 p-2">
                  <span className="text-xs text-slate-400">
                    {image.position === 1 ? "Main" : `Photo ${image.position}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => togglePendingRemoval(image.id)}
                    disabled={saving}
                    className="text-xs font-semibold text-red-300 hover:text-red-200 disabled:opacity-50"
                  >
                    {removing ? "Undo" : "Remove"}
                  </button>
                </div>
              </div>
            );
          })}

          {newPhotos.map((photo) => (
            <div key={photo.id} className="overflow-hidden rounded-2xl border border-violet-500/30 bg-[#0C0F19]">
              <div className="aspect-square">
                <img src={photo.previewUrl} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between gap-2 p-2">
                <span className="text-xs text-violet-300">New</span>
                <button
                  type="button"
                  onClick={() => removeNewPhoto(photo)}
                  disabled={saving}
                  className="text-xs font-semibold text-red-300 hover:text-red-200 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          {canAddMore && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-[#0C0F19] text-center text-sm text-slate-300 transition hover:border-violet-500">
              <span className="text-2xl">+</span>
              <span className="mt-1">Add photos</span>
              <input
                type="file"
                accept={PRODUCT_IMAGE_ACCEPT}
                multiple
                onChange={handleFileSelect}
                disabled={saving}
                className="sr-only"
              />
            </label>
          )}
        </div>
        <p className="text-xs text-slate-500">Photos marked Remove are deleted when you press Save.</p>
      </Section>

      <Section title="Visibility">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status">
            <select
              value={form.status}
              onChange={(event) => updateField("status", event.target.value as ProductStatus)}
              className={inputClass}
              disabled={saving}
            >
              {PRODUCT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-3 self-end pb-3 text-sm text-slate-200">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(event) => updateField("isFeatured", event.target.checked)}
              disabled={saving}
              className="h-4 w-4 accent-violet-500"
            />
            Featured in my store
          </label>
        </div>
      </Section>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="rounded-2xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
        >
          {saving ? "Saving..." : product ? "Save changes" : "Create product"}
        </button>
      </div>
    </form>
  );
}