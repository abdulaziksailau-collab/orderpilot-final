import { AlertTriangle, Boxes } from "lucide-react";

const materials = [
  { name: "MDF board 18 mm", unit: "sheet", stock: 12, min: 5, cost: 9500 },
  { name: "LED strip 5 m", unit: "roll", stock: 3, min: 2, cost: 6200 },
  { name: "Soft-close hinge", unit: "pc", stock: 40, min: 20, cost: 850 },
  { name: "Sliding rail set", unit: "set", stock: 2, min: 3, cost: 12400 },
];

export default function InventoryPage() {
  const lowStock = materials.filter((m) => m.stock < m.min).length;
  const totalValue = materials.reduce((sum, m) => sum + m.stock * m.cost, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-8">
      <header>
        <p className="text-sm font-medium text-violet-400">Business</p>
        <h1 className="mt-1 text-3xl font-semibold text-white">Inventory</h1>
        <p className="mt-2 text-slate-400">
          Materials and stock levels. Low stock is flagged automatically.
        </p>
        <span className="mt-3 inline-block rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">
          Example data
        </span>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#111421] p-6">
          <p className="text-sm text-slate-400">Materials</p>
          <p className="mt-2 text-3xl font-semibold text-white">{materials.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#111421] p-6">
          <p className="text-sm text-slate-400">Low stock</p>
          <p className="mt-2 text-3xl font-semibold text-orange-400">{lowStock}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#111421] p-6">
          <p className="text-sm text-slate-400">Stock value</p>
          <p className="mt-2 text-3xl font-semibold text-white">
            {totalValue.toLocaleString("en-US")} KZT
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111421]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-slate-400">
            <tr>
              <th className="px-5 py-3 font-medium">Material</th>
              <th className="px-5 py-3 font-medium">Stock</th>
              <th className="px-5 py-3 font-medium">Min</th>
              <th className="px-5 py-3 font-medium">Cost per unit</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {materials.map((m) => {
              const isLow = m.stock < m.min;
              return (
                <tr key={m.name} className="border-b border-white/5 text-slate-200">
                  <td className="px-5 py-4">{m.name}</td>
                  <td className="px-5 py-4">
                    {m.stock} {m.unit}
                  </td>
                  <td className="px-5 py-4 text-slate-400">{m.min}</td>
                  <td className="px-5 py-4">{m.cost.toLocaleString("en-US")} KZT</td>
                  <td className="px-5 py-4">
                    {isLow ? (
                      <span className="inline-flex items-center gap-1 text-orange-400">
                        <AlertTriangle size={14} /> Low stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <Boxes size={14} /> OK
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-slate-500">
        Next: materials will be linked to orders, so each expense is taken from stock automatically.
      </p>
    </div>
  );
}