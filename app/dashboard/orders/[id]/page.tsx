import { notFound, redirect } from "next/navigation";
import OrderDetail from "@/components/orders/OrderDetail";
import { getBusinessContext } from "@/lib/dashboard/getBusinessContext";
import type {
  ExpenseRecord,
  HistoryRecord,
  OrderItemRecord,
  OrderRecord,
  PaymentRecord,
  ProductOption,
} from "@/lib/orders/orderTypes";
import { createClient } from "@/lib/supabase/server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderPage({ params }: PageProps) {
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    notFound();
  }

  const context = await getBusinessContext();
  const company = context.company;

  if (!company) {
    redirect("/onboarding");
  }

  const supabase = await createClient();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .eq("company_id", company.id)
    .maybeSingle();

  if (orderError) throw new Error(orderError.message);
  if (!order) {
    notFound();
  }

  const itemsResult = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", id)
    .order("created_at", { ascending: true });

  const paymentsResult = await supabase
    .from("order_payments")
    .select("*")
    .eq("order_id", id)
    .order("payment_date", { ascending: false });

  const expensesResult = await supabase
    .from("order_expenses")
    .select("*")
    .eq("order_id", id)
    .order("expense_date", { ascending: false });

  const historyResult = await supabase
    .from("order_history")
    .select("*")
    .eq("order_id", id)
    .order("created_at", { ascending: false });

  const productsResult = await supabase
    .from("products")
    .select("id, name, price, unit, pricing_type, currency")
    .eq("company_id", company.id)
    .neq("status", "archived")
    .order("name", { ascending: true });

  const failed = [itemsResult, paymentsResult, expensesResult, historyResult, productsResult].find(
    (result) => result.error
  );
  if (failed?.error) throw new Error(failed.error.message);

  return (
    <OrderDetail
      order={order as OrderRecord}
      items={(itemsResult.data ?? []) as OrderItemRecord[]}
      payments={(paymentsResult.data ?? []) as PaymentRecord[]}
      expenses={(expensesResult.data ?? []) as ExpenseRecord[]}
      history={(historyResult.data ?? []) as HistoryRecord[]}
      products={(productsResult.data ?? []) as ProductOption[]}
    />
  );
}