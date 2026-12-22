export const ORDER_STATUSES = [
  "draft",
  "new",
  "confirmed",
  "preparing",
  "in_production",
  "ready",
  "delivery",
  "completed",
  "on_hold",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const OPEN_STATUSES: OrderStatus[] = [
  "draft",
  "new",
  "confirmed",
  "preparing",
  "in_production",
  "ready",
  "delivery",
  "on_hold",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  draft: "Draft",
  new: "New",
  confirmed: "Confirmed",
  preparing: "Preparing",
  in_production: "In production",
  ready: "Ready",
  delivery: "Out for delivery",
  completed: "Completed",
  on_hold: "On hold",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  draft: "bg-slate-500/15 text-slate-300 ring-slate-500/30",
  new: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  confirmed: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
  preparing: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  in_production: "bg-orange-500/15 text-orange-300 ring-orange-500/30",
  ready: "bg-teal-500/15 text-teal-300 ring-teal-500/30",
  delivery: "bg-indigo-500/15 text-indigo-300 ring-indigo-500/30",
  completed: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  on_hold: "bg-yellow-500/15 text-yellow-300 ring-yellow-500/30",
  cancelled: "bg-red-500/15 text-red-300 ring-red-500/30",
};

export const ORDER_PRIORITIES = ["low", "normal", "high", "urgent"] as const;
export type OrderPriority = (typeof ORDER_PRIORITIES)[number];
export const ORDER_PRIORITY_LABELS: Record<OrderPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export const ORDER_SOURCES = [
  "manual",
  "marketplace",
  "chat",
  "whatsapp",
  "instagram",
  "phone",
  "other",
] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];
export const ORDER_SOURCE_LABELS: Record<OrderSource, string> = {
  manual: "Manual entry",
  marketplace: "Marketplace",
  chat: "Chat",
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  phone: "Phone",
  other: "Other",
};

export const DELIVERY_TYPES = ["pickup", "delivery", "digital", "other"] as const;
export type DeliveryType = (typeof DELIVERY_TYPES)[number];
export const DELIVERY_TYPE_LABELS: Record<DeliveryType, string> = {
  pickup: "Store pickup",
  delivery: "Delivery",
  digital: "Digital",
  other: "Other",
};

export const CURRENCIES = ["KZT", "USD", "EUR", "RUB"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const PAYMENT_TYPES = ["payment", "refund"] as const;
export type PaymentType = (typeof PAYMENT_TYPES)[number];
export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
  payment: "Payment",
  refund: "Refund",
};

export const PAYMENT_METHODS = [
  "cash",
  "card",
  "bank_transfer",
  "halyk",
  "kaspi",
  "online",
  "other",
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  card: "Card",
  bank_transfer: "Bank transfer",
  halyk: "Halyk",
  kaspi: "Kaspi",
  online: "Online",
  other: "Other",
};

export const EXPENSE_CATEGORIES = [
  "materials",
  "labor",
  "delivery",
  "equipment",
  "commission",
  "other",
  "outsourcing",
  "packaging",
  "tax",
  "transport",
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  materials: "Materials",
  labor: "Labor",
  delivery: "Delivery",
  equipment: "Equipment",
  commission: "Commission",
  other: "Other",
  outsourcing: "Outsourcing",
  packaging: "Packaging",
  tax: "Tax",
  transport: "Transport",
};

export type OrderRecord = {
  id: string;
  order_number: string;
  company_id: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string | null;
  customer_email: string | null;
  title: string;
  description: string | null;
  internal_notes: string | null;
  status: OrderStatus;
  priority: OrderPriority;
  source: OrderSource;
  total_amount: number;
  currency: Currency;
  deadline: string | null;
  delivery_type: DeliveryType;
  delivery_address: string | null;
  completed_at: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
};

export type OrderItemRecord = {
  id: string;
  order_id: string;
  product_id: string | null;
  name: string;
  description: string | null;
  quantity: number;
  unit: string | null;
  unit_price: number;
  line_total: number | null;
  customization: string | null;
};

export type PaymentRecord = {
  id: string;
  order_id: string;
  payment_type: PaymentType;
  payment_method: PaymentMethod;
  amount: number;
  notes: string | null;
  payment_date: string;
};

export type ExpenseRecord = {
  id: string;
  order_id: string;
  name: string;
  category: ExpenseCategory;
  amount: number;
  notes: string | null;
  expense_date: string;
};

export type HistoryRecord = {
  id: string;
  order_id: string;
  previous_status: OrderStatus | null;
  new_status: OrderStatus;
  created_at: string;
};

export type ProductOption = {
  id: string;
  name: string;
  price: number | null;
  unit: string | null;
  pricing_type: string;
  currency: string;
};

export function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Almaty",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function makeOrderNumber(): string {
  const day = todayIso().replace(/-/g, "");
  const random = Math.floor(10000 + Math.random() * 90000);
  return `OP-${day}-${random}`;
}

export function formatMoney(value: number | null | undefined, currency: string): string {
  const amount = Number(value ?? 0);
  const formatted = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount);
  return `${formatted} ${currency}`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function parseAmount(value: string): number {
  const cleaned = value.replace(/\s/g, "").replace(",", ".");
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : 0;
}

export function sumOf<T>(rows: T[], pick: (row: T) => number | null | undefined): number {
  return rows.reduce((total, row) => total + Number(pick(row) ?? 0), 0);
}

export function getOrderErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "Something went wrong. Please try again.";
}