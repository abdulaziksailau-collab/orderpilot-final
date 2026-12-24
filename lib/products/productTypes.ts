export const PRODUCT_STATUSES = ["draft", "published", "hidden", "archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PRODUCT_TYPES = ["product", "service"] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const PRICING_TYPES = ["fixed", "starting_from", "on_request"] as const;
export type PricingType = (typeof PRICING_TYPES)[number];

export const AVAILABILITY_OPTIONS = ["made_to_order", "in_stock", "pre_order", "unavailable"] as const;
export type Availability = (typeof AVAILABILITY_OPTIONS)[number];

export const CURRENCIES = ["KZT", "USD", "EUR", "RUB"] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];

export const PRODUCT_UNITS = ["piece", "set", "m2", "meter", "kg", "portion", "hour", "project"] as const;
export type ProductUnit = (typeof PRODUCT_UNITS)[number];

export const PRODUCT_IMAGE_BUCKET = "product-images";
export const MAX_PRODUCT_IMAGES = 5;
export const MAX_PRODUCT_IMAGE_BYTES = 5 * 1024 * 1024;

const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const PRODUCT_IMAGE_ACCEPT = Object.keys(IMAGE_EXTENSIONS).join(",");

export const STATUS_LABELS: Record<ProductStatus, string> = {
  draft: "Draft",
  published: "Published",
  hidden: "Hidden",
  archived: "Archived",
};

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  product: "Product",
  service: "Service",
};

export const PRICING_LABELS: Record<PricingType, string> = {
  fixed: "Fixed price",
  starting_from: "Starting from",
  on_request: "Price on request",
};

export const AVAILABILITY_LABELS: Record<Availability, string> = {
  made_to_order: "Made to order",
  in_stock: "In stock",
  pre_order: "Pre-order",
  unavailable: "Unavailable",
};

export const UNIT_LABELS: Record<ProductUnit, string> = {
  piece: "piece",
  set: "set",
  m2: "sq. m",
  meter: "meter",
  kg: "kg",
  portion: "portion",
  hour: "hour",
  project: "project",
};

export type CategoryRecord = {
  id: string;
  company_id: string;
  name: string;
};

export type ProductImageView = {
  id: string;
  product_id: string;
  storage_path: string;
  position: number;
  alt_text: string | null;
  url: string | null;
};

export type ProductRecord = {
  id: string;
  company_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  type: ProductType;
  pricing_type: PricingType;
  price: number | null;
  currency: CurrencyCode;
  unit: ProductUnit | null;
  production_min_days: number | null;
  production_max_days: number | null;
  availability: Availability;
  stock_quantity: number | null;
  is_customizable: boolean;
  customization_details: string | null;
  minimum_order: number | null;
  sku: string | null;
  status: ProductStatus;
  is_featured: boolean;
  created_at: string;
  images: ProductImageView[];
};

export function isCurrency(value: string): value is CurrencyCode {
  return (CURRENCIES as readonly string[]).includes(value);
}

export function validateProductImage(file: File): string | null {
  if (!IMAGE_EXTENSIONS[file.type]) {
    return `"${file.name}" must be a JPG, PNG or WebP image.`;
  }
  if (file.size > MAX_PRODUCT_IMAGE_BYTES) {
    return `"${file.name}" is larger than 5 MB.`;
  }
  return null;
}

export function imageExtension(file: File): string {
  return IMAGE_EXTENSIONS[file.type] ?? "jpg";
}

export function formatProductPrice(
  product: Pick<ProductRecord, "pricing_type" | "price" | "currency" | "unit">,
): string {
  if (product.pricing_type === "on_request" || product.price === null) {
    return "Price on request";
  }
  const amount = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(Number(product.price));
  const prefix = product.pricing_type === "starting_from" ? "From " : "";
  const unit = product.unit ? ` / ${UNIT_LABELS[product.unit]}` : "";
  return `${prefix}${amount} ${product.currency}${unit}`;
}

export function formatProductionTime(
  product: Pick<ProductRecord, "production_min_days" | "production_max_days">,
): string {
  const min = product.production_min_days;
  const max = product.production_max_days;
  if (min === null && max === null) return "Not set";
  if (min !== null && max !== null) {
    return min === max ? `${min} days` : `${min}–${max} days`;
  }
  return `${min ?? max} days`;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }
  return "Something went wrong. Please try again.";
}