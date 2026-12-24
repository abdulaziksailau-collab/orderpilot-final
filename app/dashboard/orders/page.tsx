import { redirect } from "next/navigation";
import OrdersManager from "@/components/orders/OrdersManager";
import { getBusinessContext } from "@/lib/dashboard/getBusinessContext";
import type { OrderRecord, ProductOption } from "@/lib/orders/orderTypes";
import { createClient } from "@/lib/supabase/server";

export default async function OrdersPage() {
  const context = await getBusinessContext();
  const company = context.company;

  if (!company) {
    redirect("/onboarding");
  }

  const supabase = await createClient();

  const [ordersResult, productsResult] = await Promise.all([
    supabase
      .from("orders")
      .select("*")
      .eq("company_id", company.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("id, name, price, unit, pricing_type, currency")
      .eq("company_id", company.id)
      .neq("status", "archived")
      .order("name", { ascending: true }),
  ]);

  if (ordersResult.error) throw new Error(ordersResult.error.message);
  if (productsResult.error) throw new Error(productsResult.error.message);

  return (
    <OrdersManager
      orders={(ordersResult.data ?? []) as OrderRecord[]}
      products={(productsResult.data ?? []) as ProductOption[]}
      companyId={company.id}
      companyCurrency={company.currency}
    />
  );
}