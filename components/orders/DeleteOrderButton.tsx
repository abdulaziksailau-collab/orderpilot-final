"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getOrderErrorMessage } from "@/lib/orders/orderTypes";

type Props = {
  orderId: string;
};

export default function DeleteOrderButton({ orderId }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm("Delete this order permanently? This cannot be undone.");
    if (confirmed === false) return;

    setBusy(true);
    setError("");

    const supabase = createClient();
    const { error: deleteError } = await supabase.rpc("delete_order_safe", {
      p_order_id: orderId,
    });

    if (deleteError) {
      setBusy(false);
      setError(getOrderErrorMessage(deleteError));
      return;
    }

    router.push("/dashboard/orders");
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        onClick={handleDelete}
        disabled={busy}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trash2 size={16} />
        {busy ? "Deleting..." : "Delete"}
      </button>
      {error && <p className="max-w-sm text-right text-xs text-red-300">{error}</p>}
    </div>
  );
}
