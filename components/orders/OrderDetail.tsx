"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Archive, ArrowLeft, Plus, RotateCcw, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import DeleteOrderButton from "@/components/orders/DeleteOrderButton";
import {
  CURRENCIES,
  DELIVERY_TYPES,
  DELIVERY_TYPE_LABELS,
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  ORDER_PRIORITIES,
  ORDER_PRIORITY_LABELS,
  ORDER_SOURCES,
  ORDER_SOURCE_LABELS,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_TYPES,
  PAYMENT_TYPE_LABELS,
  formatDate,
  formatDateTime,
  formatMoney,
  getOrderErrorMessage,
  parseAmount,
  sumOf,
  todayIso,
  type Currency,
  type DeliveryType,
  type ExpenseCategory,
  type ExpenseRecord,
  type HistoryRecord,
  type OrderItemRecord,
  type OrderPriority,
  type OrderRecord,
  type OrderSource,
  type OrderStatus,
  type PaymentMethod,
  type PaymentRecord,
  type PaymentType,
  type ProductOption,
} from "@/lib/orders/orderTypes";

type Props = {
  order: OrderRecord;
  items: OrderItemRecord[];
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  history: HistoryRecord[];
  products: ProductOption[];
};

type Notice = { type: "ok" | "error"; text: string } | null;

const cardClass = "rounded-2xl border border-white/10 bg-[#111421] p-5 md:p-6";
const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0C0F19] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500";
const labelClass = "mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400";
const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50";
const ghostButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50";

export default function OrderDetail({ order, items, payments, expenses, history, products }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const [details, setDetails] = useState({
    customer_name: order.customer_name,
    customer_phone: order.customer_phone ?? "",
    customer_email: order.customer_email ?? "",
    title: order.title,
    description: order.description ?? "",
    internal_notes: order.internal_notes ?? "",
    priority: order.priority,
    source: order.source,
    deadline: order.deadline ?? "",
    delivery_type: order.delivery_type,
    delivery_address: order.delivery_address ?? "",
    total_amount: String(order.total_amount ?? 0),
    currency: order.currency,
  });

  const [itemForm, setItemForm] = useState({
    productId: "",
    name: "",
    quantity: "1",
    unitPrice: "",
    customization: "",
  });

  const [paymentForm, setPaymentForm] = useState<{
    type: PaymentType;
    method: PaymentMethod;
    amount: string;
    date: string;
    notes: string;
  }>({
    type: "payment",
    method: "cash",
    amount: "",
    date: todayIso(),
    notes: "",
  });

  const [expenseForm, setExpenseForm] = useState<{
    name: string;
    category: ExpenseCategory;
    amount: string;
    date: string;
    notes: string;
  }>({
    name: "",
    category: "materials",
    amount: "",
    date: todayIso(),
    notes: "",
  });

  const totalAmount = Number(order.total_amount ?? 0);
  const paid = sumOf(payments.filter((p) => p.payment_type === "payment"), (p) => p.amount);
  const refunded = sumOf(payments.filter((p) => p.payment_type === "refund"), (p) => p.amount);
  const received = paid - refunded;
  const balance = totalAmount - received;
  const expensesTotal = sumOf(expenses, (e) => e.amount);
  const estimatedProfit = totalAmount - expensesTotal;
  const canConfirm = order.status === "draft" || order.status === "new";

  function setDetail<K extends keyof typeof details>(key: K, value: (typeof details)[K]) {
    setDetails((prev) => ({ ...prev, [key]: value }));
  }

  async function run(action: () => PromiseLike<{ error: unknown }>, successText: string) {
    setBusy(true);
    setNotice(null);
    const { error } = await action();
    setBusy(false);

    if (error) {
      setNotice({ type: "error", text: getOrderErrorMessage(error) });
      return false;
    }

    setNotice({ type: "ok", text: successText });
    router.refresh();
    return true;
  }

  async function syncTotal(nextTotal: number) {
    const supabase = createClient();
    const { error } = await supabase.from("orders").update({ total_amount: nextTotal }).eq("id", order.id);

    if (error) {
      setNotice({ type: "error", text: getOrderErrorMessage(error) });
      return;
    }

    setDetail("total_amount", String(nextTotal));
    router.refresh();
  }

  async function changeStatus(status: OrderStatus) {
    const supabase = createClient();
    await run(
      () =>
        supabase
          .from("orders")
          .update({
            status,
            completed_at: status === "completed" ? new Date().toISOString() : null,
          })
          .eq("id", order.id),
      `Status changed to ${ORDER_STATUS_LABELS[status]}.`
    );
  }

  async function setArchived(value: boolean) {
    const supabase = createClient();
    const ok = await run(
      () => supabase.from("orders").update({ is_archived: value }).eq("id", order.id),
      value ? "Order archived." : "Order restored."
    );
    if (ok && value) router.push("/dashboard/orders");
  }

  async function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (details.customer_name.trim().length < 1) {
      setNotice({ type: "error", text: "Customer name is required." });
      return;
    }
    if (details.title.trim().length < 2) {
      setNotice({ type: "error", text: "Title must have at least 2 characters." });
      return;
    }

    const supabase = createClient();
    await run(
      () =>
        supabase
          .from("orders")
          .update({
            customer_name: details.customer_name.trim(),
            customer_phone: details.customer_phone.trim() || null,
            customer_email: details.customer_email.trim() || null,
            title: details.title.trim(),
            description: details.description.trim() || null,
            internal_notes: details.internal_notes.trim() || null,
            priority: details.priority,
            source: details.source,
            deadline: details.deadline || null,
            delivery_type: details.delivery_type,
            delivery_address: details.delivery_address.trim() || null,
            total_amount: parseAmount(details.total_amount),
            currency: details.currency,
          })
          .eq("id", order.id),
      "Details saved."
    );
  }

  function pickItemProduct(id: string) {
    const product = products.find((p) => p.id === id);
    setItemForm((prev) => ({
      ...prev,
      productId: id,
      name: product ? product.name : prev.name,
      unitPrice: product && product.price !== null ? String(product.price) : prev.unitPrice,
    }));
  }

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const product = products.find((p) => p.id === itemForm.productId);
    const name = itemForm.name.trim();
    const quantity = parseAmount(itemForm.quantity);
    const unitPrice = parseAmount(itemForm.unitPrice);

    if (!name) {
      setNotice({ type: "error", text: "Enter the item name." });
      return;
    }
    if (quantity <= 0) {
      setNotice({ type: "error", text: "Quantity must be greater than zero." });
      return;
    }

    const lineTotal = Math.round(quantity * unitPrice * 100) / 100;
    const supabase = createClient();

    const ok = await run(
      () =>
        supabase.from("order_items").insert({
          company_id: order.company_id,
          order_id: order.id,
          product_id: product?.id ?? null,
          name,
          quantity,
          unit: product?.unit ?? null,
          unit_price: unitPrice,
          customization: itemForm.customization.trim() || null,
        }),
      "Item added."
    );

    if (ok) {
      setItemForm({ productId: "", name: "", quantity: "1", unitPrice: "", customization: "" });
      await syncTotal(sumOf(items, (i) => i.line_total) + lineTotal);
    }
  }

  async function deleteItem(item: OrderItemRecord) {
    if (!window.confirm(`Delete "${item.name}" from this order?`)) return;

    const supabase = createClient();
    const ok = await run(
      () => supabase.from("order_items").delete().eq("id", item.id),
      "Item deleted."
    );

    if (ok) {
      await syncTotal(sumOf(items.filter((i) => i.id !== item.id), (i) => i.line_total));
    }
  }

  async function addPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amount = parseAmount(paymentForm.amount);
    if (amount <= 0) {
      setNotice({ type: "error", text: "Enter an amount greater than zero." });
      return;
    }

    const supabase = createClient();
    const ok = await run(
      () =>
        supabase.from("order_payments").insert({
          company_id: order.company_id,
          order_id: order.id,
          payment_type: paymentForm.type,
          payment_method: paymentForm.method,
          amount,
          payment_date: paymentForm.date,
          notes: paymentForm.notes.trim() || null,
        }),
      paymentForm.type === "refund" ? "Refund saved." : "Payment saved."
    );

    if (ok) {
      setPaymentForm((prev) => ({ ...prev, amount: "", notes: "" }));
    }
  }

  async function deletePayment(payment: PaymentRecord) {
    if (!window.confirm("Delete this payment record?")) return;

    const supabase = createClient();
    await run(() => supabase.from("order_payments").delete().eq("id", payment.id), "Payment deleted.");
  }

  async function addExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = expenseForm.name.trim();
    const amount = parseAmount(expenseForm.amount);

    if (!name) {
      setNotice({ type: "error", text: "Enter the expense name." });
      return;
    }
    if (amount <= 0) {
      setNotice({ type: "error", text: "Enter an amount greater than zero." });
      return;
    }

    const supabase = createClient();
    const ok = await run(
      () =>
        supabase.from("order_expenses").insert({
          company_id: order.company_id,
          order_id: order.id,
          name,
          category: expenseForm.category,
          amount,
          expense_date: expenseForm.date,
          notes: expenseForm.notes.trim() || null,
        }),
      "Expense saved."
    );

    if (ok) {
      setExpenseForm((prev) => ({ ...prev, name: "", amount: "", notes: "" }));
    }
  }

  async function deleteExpense(expense: ExpenseRecord) {
    if (!window.confirm(`Delete expense "${expense.name}"?`)) return;

    const supabase = createClient();
    await run(() => supabase.from("order_expenses").delete().eq("id", expense.id), "Expense deleted.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to orders
          </Link>
          <p className="mt-4 text-xs uppercase tracking-wide text-slate-500">{order.order_number}</p>
          <h1 className="mt-1 text-2xl font-semibold text-white md:text-3xl">{order.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${ORDER_STATUS_STYLES[order.status]}`}
            >
              {ORDER_STATUS_LABELS[order.status]}
            </span>
            {order.is_archived && (
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-slate-300">Archived</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {canConfirm && (
            <button type="button" disabled={busy} onClick={() => changeStatus("confirmed")} className={buttonClass}>
              Confirm order
            </button>
          )}
          <DeleteOrderButton orderId={order.id} />
          {order.is_archived ? (
            <button type="button" disabled={busy} onClick={() => setArchived(false)} className={ghostButtonClass}>
              <RotateCcw size={16} />
              Restore
            </button>
          ) : (
            <button type="button" disabled={busy} onClick={() => setArchived(true)} className={ghostButtonClass}>
              <Archive size={16} />
              Archive
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            notice.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Order total" value={formatMoney(totalAmount, order.currency)} />
        <Stat label="Received" value={formatMoney(received, order.currency)} tone="emerald" />
        <Stat
          label="Balance due"
          value={formatMoney(balance, order.currency)}
          tone={balance > 0 ? "orange" : "default"}
        />
        <Stat label="Expenses" value={formatMoney(expensesTotal, order.currency)} tone="orange" />
      </div>
      <p className="-mt-3 text-sm text-slate-500">
        Estimated profit: {formatMoney(estimatedProfit, order.currency)} (order total minus expenses). This is an
        estimate, not accounting.
      </p>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Details */}
          <form onSubmit={saveDetails} className={`${cardClass} space-y-5`}>
            <h2 className="text-lg font-semibold text-white">Order details</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Customer name *</label>
                <input
                  className={inputClass}
                  value={details.customer_name}
                  onChange={(e) => setDetail("customer_name", e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Customer phone</label>
                <input
                  className={inputClass}
                  value={details.customer_phone}
                  onChange={(e) => setDetail("customer_phone", e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Customer email</label>
                <input
                  className={inputClass}
                  value={details.customer_email}
                  onChange={(e) => setDetail("customer_email", e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Title *</label>
                <input
                  className={inputClass}
                  value={details.title}
                  onChange={(e) => setDetail("title", e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Deadline</label>
                <input
                  type="date"
                  className={inputClass}
                  value={details.deadline}
                  onChange={(e) => setDetail("deadline", e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Priority</label>
                <select
                  className={inputClass}
                  value={details.priority}
                  onChange={(e) => setDetail("priority", e.target.value as OrderPriority)}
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
                  value={details.source}
                  onChange={(e) => setDetail("source", e.target.value as OrderSource)}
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
                  value={details.delivery_type}
                  onChange={(e) => setDetail("delivery_type", e.target.value as DeliveryType)}
                >
                  {DELIVERY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {DELIVERY_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Delivery address</label>
                <input
                  className={inputClass}
                  value={details.delivery_address}
                  onChange={(e) => setDetail("delivery_address", e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Total amount</label>
                <input
                  className={inputClass}
                  value={details.total_amount}
                  onChange={(e) => setDetail("total_amount", e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Currency</label>
                <select
                  className={inputClass}
                  value={details.currency}
                  onChange={(e) => setDetail("currency", e.target.value as Currency)}
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Specifications / description</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={details.description}
                  onChange={(e) => setDetail("description", e.target.value)}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Internal notes (only for your team)</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={details.internal_notes}
                  onChange={(e) => setDetail("internal_notes", e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={busy} className={buttonClass}>
                Save details
              </button>
            </div>
          </form>

          {/* Items */}
          <div className={`${cardClass} space-y-5`}>
            <h2 className="text-lg font-semibold text-white">Items</h2>

            {items.length === 0 ? (
              <p className="text-sm text-slate-400">No items yet. Add what the customer ordered below.</p>
            ) : (
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#0C0F19] p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-white">{item.name}</p>
                      <p className="text-sm text-slate-400">
                        {item.quantity} {item.unit ?? "pc"} × {formatMoney(item.unit_price, order.currency)}
                      </p>
                      {item.customization && <p className="mt-1 text-xs text-slate-500">{item.customization}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-white">{formatMoney(item.line_total, order.currency)}</span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteItem(item)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                        aria-label="Delete item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={addItem} className="grid gap-4 rounded-xl border border-dashed border-white/10 p-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Product (optional)</label>
                <select className={inputClass} value={itemForm.productId} onChange={(e) => pickItemProduct(e.target.value)}>
                  <option value="">Custom item</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Item name *</label>
                <input
                  className={inputClass}
                  value={itemForm.name}
                  onChange={(e) => setItemForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Sliding wardrobe, 3 doors"
                />
              </div>
              <div>
                <label className={labelClass}>Quantity</label>
                <input
                  className={inputClass}
                  value={itemForm.quantity}
                  onChange={(e) => setItemForm((prev) => ({ ...prev, quantity: e.target.value }))}
                />
              </div>
              <div>
                <label className={labelClass}>Unit price</label>
                <input
                  className={inputClass}
                  value={itemForm.unitPrice}
                  onChange={(e) => setItemForm((prev) => ({ ...prev, unitPrice: e.target.value }))}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Customisation details</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={itemForm.customization}
                  onChange={(e) => setItemForm((prev) => ({ ...prev, customization: e.target.value }))}
                  placeholder="Size, colour, handles, materials"
                />
              </div>
              <div className="flex justify-end md:col-span-2">
                <button type="submit" disabled={busy} className={buttonClass}>
                  <Plus size={16} />
                  Add item
                </button>
              </div>
            </form>
          </div>

          {/* Payments */}
          <div className={`${cardClass} space-y-5`}>
            <h2 className="text-lg font-semibold text-white">Payments and refunds</h2>

            {payments.length === 0 ? (
              <p className="text-sm text-slate-400">No payments yet.</p>
            ) : (
              <ul className="space-y-3">
                {payments.map((payment) => (
                  <li
                    key={payment.id}
                    className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#0C0F19] p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="font-medium text-white">
                        {PAYMENT_TYPE_LABELS[payment.payment_type]} · {PAYMENT_METHOD_LABELS[payment.payment_method]}
                      </p>
                      <p className="text-sm text-slate-400">
                        {formatDate(payment.payment_date)}
                        {payment.notes ? ` · ${payment.notes}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-semibold ${
                          payment.payment_type === "refund" ? "text-red-400" : "text-emerald-400"
                        }`}
                      >
                        {payment.payment_type === "refund" ? "−" : "+"}
                        {formatMoney(payment.amount, order.currency)}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deletePayment(payment)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                        aria-label="Delete payment"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={addPayment} className="grid gap-4 rounded-xl border border-dashed border-white/10 p-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Type</label>
                <select
                  className={inputClass}
                  value={paymentForm.type}
                  onChange={(e) => setPaymentForm((prev) => ({ ...prev, type: e.target.value as PaymentType }))}
                >
                  {PAYMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {PAYMENT_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Method</label>
                <select
                  className={inputClass}
                  value={paymentForm.method}
                  onChange={(e) => setPaymentForm((prev) => ({ ...prev, method: e.target.value as PaymentMethod }))}
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method} value={method}>
                      {PAYMENT_METHOD_LABELS[method]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Amount *</label>
                <input
                  className={inputClass}
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm((prev) => ({ ...prev, amount: e.target.value }))}
                  placeholder="50000"
                />
              </div>
              <div>
                <label className={labelClass}>Date</label>
                <input
                  type="date"
                  className={inputClass}
                  value={paymentForm.date}
                  onChange={(e) => setPaymentForm((prev) => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Notes</label>
                <input
                  className={inputClass}
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm((prev) => ({ ...prev, notes: e.target.value }))}
                />
              </div>
              <div className="flex justify-end md:col-span-2">
                <button type="submit" disabled={busy} className={buttonClass}>
                  <Plus size={16} />
                  Add payment
                </button>
              </div>
            </form>
          </div>

          {/* Expenses */}
          <div className={`${cardClass} space-y-5`}>
            <h2 className="text-lg font-semibold text-white">Expenses</h2>

            {expenses.length === 0 ? (
              <p className="text-sm text-slate-400">No expenses yet.</p>
            ) : (
              <ul className="space-y-3">
                {expenses.map((expense) => (
                  <li
                    key={expense.id}
                    className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#0C0F19] p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="font-medium text-white">{expense.name}</p>
                      <p className="text-sm text-slate-400">
                        {EXPENSE_CATEGORY_LABELS[expense.category]} · {formatDate(expense.expense_date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-orange-400">−{formatMoney(expense.amount, order.currency)}</span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteExpense(expense)}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                        aria-label="Delete expense"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={addExpense} className="grid gap-4 rounded-xl border border-dashed border-white/10 p-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Name *</label>
                <input
                  className={inputClass}
                  value={expenseForm.name}
                  onChange={(e) => setExpenseForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="MDF boards"
                />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <select
                  className={inputClass}
                  value={expenseForm.category}
                  onChange={(e) =>
                    setExpenseForm((prev) => ({ ...prev, category: e.target.value as ExpenseCategory }))
                  }
                >
                  {EXPENSE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {EXPENSE_CATEGORY_LABELS[category]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Amount *</label>
                <input
                  className={inputClass}
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm((prev) => ({ ...prev, amount: e.target.value }))}
                  placeholder="20000"
                />
              </div>
              <div>
                <label className={labelClass}>Date</label>
                <input
                  type="date"
                  className={inputClass}
                  value={expenseForm.date}
                  onChange={(e) => setExpenseForm((prev) => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" disabled={busy} className={buttonClass}>
                  <Plus size={16} />
                  Add expense
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          {/* Status */}
          <div className={cardClass}>
            <h2 className="text-lg font-semibold text-white">Status</h2>
            <select
              value={order.status}
              disabled={busy}
              onChange={(e) => changeStatus(e.target.value as OrderStatus)}
              className={`${inputClass} mt-4`}
            >
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
            <p className="mt-3 text-xs text-slate-500">Every status change is saved in the history.</p>
          </div>

          {/* History */}
          <div className={cardClass}>
            <h2 className="text-lg font-semibold text-white">History</h2>
            {history.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">No history yet.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {history.map((entry) => (
                  <li key={entry.id} className="text-sm">
                    <p className="text-white">
                      {entry.previous_status
                        ? `${ORDER_STATUS_LABELS[entry.previous_status]} → ${ORDER_STATUS_LABELS[entry.new_status]}`
                        : `Created as ${ORDER_STATUS_LABELS[entry.new_status]}`}
                    </p>
                    <p className="text-xs text-slate-500">{formatDateTime(entry.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Dates */}
          <div className={cardClass}>
            <h2 className="text-lg font-semibold text-white">Dates</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Created</dt>
                <dd className="text-white">{formatDateTime(order.created_at)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Deadline</dt>
                <dd className="text-white">{formatDate(order.deadline)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Completed</dt>
                <dd className="text-white">{formatDateTime(order.completed_at)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "emerald" | "orange";
}) {
  const color =
    tone === "emerald" ? "text-emerald-400" : tone === "orange" ? "text-orange-400" : "text-white";

  return (
    <div className={cardClass}>
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className={`mt-2 text-xl font-semibold ${color}`}>{value}</p>
    </div>
  );
}