"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { Plus, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  CURRENCIES,
  DELIVERY_TYPES,
  DELIVERY_TYPE_LABELS,
  OPEN_STATUSES,
  ORDER_PRIORITIES,
  ORDER_PRIORITY_LABELS,
  ORDER_SOURCES,
  ORDER_SOURCE_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  formatDate,
  formatMoney,
  getOrderErrorMessage,
  makeOrderNumber,
  parseAmount,
  type Currency,
  type DeliveryType,
  type OrderPriority,
  type OrderRecord,
  type OrderSource,
  type ProductOption,
} from "@/lib/orders/orderTypes";

type Filter = "all" | "open" | "completed" | "cancelled" | "archived";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "archived", label: "Archived" },
];

type Props = {
  orders: OrderRecord[];
  products: ProductOption[];
  companyId: string;
  companyCurrency: string;
};

const cardClass = "rounded-2xl border border-white/10 bg-[#111421] p-5 md:p-6";
const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0C0F19] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500";
const labelClass = "mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400";
const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50";

function toCurrency(value: string): Currency {
  return (CURRENCIES as readonly string[]).includes(value) ? (value as Currency) : "KZT";
}

export default function OrdersManager({ orders, products, companyId, companyCurrency }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    title: "",
    description: "",
    productId: "",
    quantity: "1",
    unitPrice: "",
    totalAmount: "",
    currency: toCurrency(companyCurrency),
    deadline: "",
    priority: "normal" as OrderPriority,
    source: "manual" as OrderSource,
    deliveryType: "pickup" as DeliveryType,
  });

  function setField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function changeQuantity(value: string) {
    setForm((prev) => {
      const total = Math.round(parseAmount(value) * parseAmount(prev.unitPrice) * 100) / 100;
      return { ...prev, quantity: value, totalAmount: total > 0 ? String(total) : prev.totalAmount };
    });
  }

  function changeUnitPrice(value: string) {
    setForm((prev) => {
      const total = Math.round(parseAmount(prev.quantity) * parseAmount(value) * 100) / 100;
      return { ...prev, unitPrice: value, totalAmount: total > 0 ? String(total) : prev.totalAmount };
    });
  }

  function pickProduct(id: string) {
    const product = products.find((p) => p.id === id);
    setForm((prev) => {
      const unitPrice = product && product.price !== null ? String(product.price) : prev.unitPrice;
      const total = Math.round(parseAmount(prev.quantity) * parseAmount(unitPrice) * 100) / 100;
      return {
        ...prev,
        productId: id,
        title: product && !prev.title.trim() ? product.name : prev.title,
        unitPrice,
        totalAmount: total > 0 ? String(total) : prev.totalAmount,
      };
    });
  }

  async function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const customerName = form.customerName.trim();
    const title = form.title.trim();
    const quantity = parseAmount(form.quantity);
    const unitPrice = parseAmount(form.unitPrice);
    const product = products.find((p) => p.id === form.productId);
    const total = form.totalAmount.trim()
      ? parseAmount(form.totalAmount)
      : Math.round(quantity * unitPrice * 100) / 100;

    if (!customerName) {
      setError("Enter the customer name.");
      return;
    }
    if (title.length < 2) {
      setError("Enter a title with at least 2 characters.");
      return;
    }
    if (quantity <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }

    setSaving(true);
    const supabase = createClient();

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        company_id: companyId,
        customer_name: customerName,
        customer_phone: form.customerPhone.trim() || null,
        title,
        description: form.description.trim() || null,
        status: "new",
        priority: form.priority,
        source: form.source,
        total_amount: total,
        currency: form.currency,
        deadline: form.deadline || null,
        delivery_type: form.deliveryType,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      setSaving(false);
      setError(getOrderErrorMessage(orderError));
      return;
    }

    if (product || unitPrice > 0) {
      const { error: itemError } = await supabase.from("order_items").insert({
        company_id: companyId,
        order_id: order.id,
        product_id: product?.id ?? null,
        name: product?.name ?? title,
        quantity,
        unit: product?.unit ?? null,
        unit_price: unitPrice,
      });

      if (itemError) {
        setSaving(false);
        setError(getOrderErrorMessage(itemError));
        return;
      }
    }

    router.push(`/dashboard/orders/${order.id}`);
  }

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      if (filter === "archived" && !order.is_archived) return false;
      if (filter !== "archived" && order.is_archived) return false;
      if (filter === "open" && !OPEN_STATUSES.includes(order.status)) return false;
      if (filter === "completed" && order.status !== "completed") return false;
      if (filter === "cancelled" && order.status !== "cancelled") return false;
      if (!query) return true;

      return [order.order_number, order.title, order.customer_name, order.customer_phone ?? ""].some(
        (value) => value.toLowerCase().includes(query)
      );
    });
  }, [orders, filter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white md:text-3xl">Orders</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track every custom order from confirmation to completion.
          </p>
        </div>
        <button type="button" onClick={() => setShowForm((value) => !value)} className={buttonClass}>
          <Plus size={16} />
          {showForm ? "Close" : "New order"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={createOrder} className={`${cardClass} space-y-5`}>
          <h2 className="text-lg font-semibold text-white">New order</h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Customer name *</label>
              <input
                className={inputClass}
                value={form.customerName}
                onChange={(e) => setField("customerName", e.target.value)}
                placeholder="Aigerim S."
              />
            </div>
            <div>
              <label className={labelClass}>Customer phone</label>
              <input
                className={inputClass}
                value={form.customerPhone}
                onChange={(e) => setField("customerPhone", e.target.value)}
                placeholder="+7 700 000 00 00"
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Order title *</label>
              <input
                className={inputClass}
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                placeholder="Sliding wardrobe, 3 doors"
              />
            </div>
            <div>
              <label className={labelClass}>Product (optional)</label>
              <select className={inputClass} value={form.productId} onChange={(e) => pickProduct(e.target.value)}>
                <option value="">Custom, no product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Deadline</label>
              <input
                type="date"
                className={inputClass}
                value={form.deadline}
                onChange={(e) => setField("deadline", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Quantity</label>
              <input
                className={inputClass}
                value={form.quantity}
                onChange={(e) => changeQuantity(e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Unit price</label>
              <input
                className={inputClass}
                value={form.unitPrice}
                onChange={(e) => changeUnitPrice(e.target.value)}
                placeholder="150000"
              />
            </div>
            <div>
              <label className={labelClass}>Total amount</label>
              <input
                className={inputClass}
                value={form.totalAmount}
                onChange={(e) => setField("totalAmount", e.target.value)}
                placeholder="Calculated from quantity × price"
              />
            </div>
            <div>
              <label className={labelClass}>Currency</label>
              <select
                className={inputClass}
                value={form.currency}
                onChange={(e) => setField("currency", e.target.value as Currency)}
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Priority</label>
              <select
                className={inputClass}
                value={form.priority}
                onChange={(e) => setField("priority", e.target.value as OrderPriority)}
              >
                {ORDER_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {ORDER_PRIORITY_LABELS[priority]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Source</label>
              <select
                className={inputClass}
                value={form.source}
                onChange={(e) => setField("source", e.target.value as OrderSource)}
              >
                {ORDER_SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {ORDER_SOURCE_LABELS[source]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Delivery</label>
              <select
                className={inputClass}
                value={form.deliveryType}
                onChange={(e) => setField("deliveryType", e.target.value as DeliveryType)}
              >
                {DELIVERY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {DELIVERY_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea
                rows={3}
                className={inputClass}
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
                placeholder="Specifications, materials, colours, sizes"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className={buttonClass}>
              {saving ? "Creating..." : "Create order"}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                filter === item.value
                  ? "bg-violet-600 text-white"
                  : "border border-white/10 text-slate-300 hover:bg-white/5"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="relative md:w-72">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, customer, phone"
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className={`${cardClass} text-center`}>
          <p className="font-medium text-white">No orders here yet</p>
          <p className="mt-2 text-sm text-slate-400">Create your first order with the New order button.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((order) => (
            <Link
              key={order.id}
              href={`/dashboard/orders/${order.id}`}
              className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#111421] p-5 transition hover:border-violet-500/50 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <p className="text-xs text-slate-500">{order.order_number}</p>
                <h3 className="mt-1 truncate text-base font-semibold text-white">{order.title}</h3>
                <p className="mt-1 text-sm text-slate-400">
                  {order.customer_name}
                  {order.customer_phone ? ` · ${order.customer_phone}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 md:justify-end">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${ORDER_STATUS_STYLES[order.status]}`}
                >
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
                <span className="text-sm text-slate-400">Deadline: {formatDate(order.deadline)}</span>
                <span className="text-sm font-semibold text-white">
                  {formatMoney(order.total_amount, order.currency)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}