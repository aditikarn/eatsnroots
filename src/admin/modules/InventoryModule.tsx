import { useState } from 'react';
import { Package, AlertTriangle, ArrowDownUp, Download, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { api } from '../../lib/api';
import { exportToCsv, formatDateTime } from '../../lib/utils';

export function InventoryModule() {
  const { db, currentAdmin, refresh, pushToast } = useStore();
  const [stage, setStage] = useState<'Raw' | 'Processed' | 'Finished'>('Raw');
  const [type, setType] = useState<'Stock In' | 'Stock Out' | 'Damaged'>('Stock In');
  const [quantity, setQuantity] = useState('100');
  const [selectedProductId, setSelectedProductId] = useState(db?.products[0]?.id || '');
  const [selectedVariantId, setSelectedVariantId] = useState(db?.products[0]?.variants[0]?.id || '');
  const [note, setNote] = useState('');

  if (!db) return null;

  const inv = db.inventory;
  const totalFinishedPacks = db.products.reduce(
    (sum, p) => sum + p.variants.reduce((vs, v) => vs + v.stock, 0),
    0,
  );

  const selectedProduct = db.products.find((p) => p.id === selectedProductId) || db.products[0];

  async function submitAdjustment(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post('/admin/inventory/adjust', {
        stage,
        type,
        quantity: Number(quantity),
        productId: stage === 'Finished' ? selectedProduct?.id : undefined,
        variantId: stage === 'Finished' ? selectedVariantId || selectedProduct?.variants[0]?.id : undefined,
        itemName:
          stage === 'Raw'
            ? 'Raw Makhana Guri Bulk'
            : stage === 'Processed'
              ? 'Processed Graded Makhana'
              : undefined,
        note,
        actor: currentAdmin,
      });
      setNote('');
      pushToast({ title: `Inventory ${type} recorded`, variant: 'success' });
      await refresh();
    } catch (err) {
      pushToast({ title: 'Adjustment failed', description: err instanceof Error ? err.message : '', variant: 'error' });
    }
  }

  function exportInventoryReport() {
    const rows = db!.products.flatMap((p) =>
      p.variants.map((v) => ({
        Stage: 'Finished Product',
        Product: p.name,
        Variant: v.label,
        SKU: v.sku,
        StockPacks: v.stock,
        LowStockAlert: v.stock <= inv.finishedLowThresholdPacks ? 'YES' : 'NO',
      })),
    );
    exportToCsv('eatsnroots-inventory-report', [
      {
        Stage: 'Raw Material',
        Product: 'Raw Makhana Guri',
        Variant: 'kg',
        SKU: 'RAW-GURI',
        StockPacks: inv.rawMakhanaKg,
        LowStockAlert: inv.rawMakhanaKg <= inv.rawLowThresholdKg ? 'YES' : 'NO',
      },
      {
        Stage: 'Processed',
        Product: 'Popped Graded Makhana',
        Variant: 'kg',
        SKU: 'PROC-POP',
        StockPacks: inv.processedMakhanaKg,
        LowStockAlert: inv.processedMakhanaKg <= inv.processedLowThresholdKg ? 'YES' : 'NO',
      },
      ...rows,
    ]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A94F32]">
            Module 06 · 3-Tier Stock Control
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-bold text-[#263E24]">
            Inventory Management
          </h1>
          <p className="mt-1 text-xs text-[#6E5344]">
            Track Raw Makhana Guri, Processed Popped Stock &amp; Finished Retail Packs with live checkout auto-deduction.
          </p>
        </div>
        <button
          type="button"
          onClick={exportInventoryReport}
          className="inline-flex items-center gap-2 rounded-full bg-[#263E24] px-5 py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#A94F32] transition-colors"
        >
          <Download className="h-4 w-4 text-[#D9A441]" /> Export Inventory CSV
        </button>
      </div>

      {/* 3-Stage Stock KPI Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A94F32]">
            Stage 01 · Raw Makhana
          </p>
          <p className="mt-2 font-serif-display text-4xl font-bold text-[#263E24]">
            {inv.rawMakhanaKg.toLocaleString()} <span className="text-lg">kg</span>
          </p>
          <p className="mt-1 text-xs text-[#6E5344]">Low threshold: {inv.rawLowThresholdKg} kg</p>
        </div>
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A94F32]">
            Stage 02 · Processed Graded
          </p>
          <p className="mt-2 font-serif-display text-4xl font-bold text-[#263E24]">
            {inv.processedMakhanaKg.toLocaleString()} <span className="text-lg">kg</span>
          </p>
          <p className="mt-1 text-xs text-[#6E5344]">
            Low threshold: {inv.processedLowThresholdKg} kg
          </p>
        </div>
        <div className="rounded-3xl border border-[#263E24] bg-[#263E24] p-5 text-[#F7EBCB] shadow-md">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D9A441]">
            Stage 03 · Finished Retail Packs
          </p>
          <p className="mt-2 font-serif-display text-4xl font-bold">
            {totalFinishedPacks.toLocaleString()} <span className="text-lg">packs</span>
          </p>
          <p className="mt-1 text-xs text-[#F7EBCB]/75">Synced automatically on storefront checkout</p>
        </div>
      </div>

      {/* Stock Movement Form */}
      <form
        onSubmit={submitAdjustment}
        className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-6 space-y-4 shadow-2xs"
      >
        <h2 className="font-serif-display text-2xl font-bold text-[#263E24] flex items-center gap-2">
          <ArrowDownUp className="h-5 w-5 text-[#A94F32]" /> Record Stock Movement / Damaged Lot
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="text-xs font-semibold text-[#4A2F24]">Inventory Stage</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as typeof stage)}
              className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
            >
              <option value="Raw">Raw Makhana (kg)</option>
              <option value="Processed">Processed Makhana (kg)</option>
              <option value="Finished">Finished Product (packs)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#4A2F24]">Movement Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as typeof type)}
              className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
            >
              <option value="Stock In">Stock In (+)</option>
              <option value="Stock Out">Stock Out (−)</option>
              <option value="Damaged">Damaged / QA Rejected (−)</option>
            </select>
          </div>

          {stage === 'Finished' && (
            <>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Product</label>
                <select
                  value={selectedProduct?.id}
                  onChange={(e) => {
                    const p = db.products.find((pr) => pr.id === e.target.value);
                    setSelectedProductId(e.target.value);
                    setSelectedVariantId(p?.variants[0]?.id || '');
                  }}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
                >
                  {db.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#4A2F24]">Weight Variant</label>
                <select
                  value={selectedVariantId}
                  onChange={(e) => setSelectedVariantId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-semibold text-[#263E24]"
                >
                  {selectedProduct?.variants.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} (Curr: {v.stock})
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-semibold text-[#4A2F24]">
              Quantity ({stage === 'Finished' ? 'packs' : 'kg'})
            </label>
            <input
              required
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs font-bold text-[#263E24]"
            />
          </div>
          <div className={stage === 'Finished' ? 'sm:col-span-2 lg:col-span-4' : 'sm:col-span-2'}>
            <label className="text-xs font-semibold text-[#4A2F24]">Batch Note / Damage Reason</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Darbhanga Cooperative Lot #94 or Moisture rejection"
              className="mt-1 w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/80 px-3 py-2 text-xs outline-none focus:border-[#A94F32] focus:bg-white"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-full bg-[#A94F32] py-2.5 text-xs font-bold text-[#F7EBCB] hover:bg-[#263E24] transition-colors"
            >
              Apply Movement
            </button>
          </div>
        </div>
      </form>

      {/* Finished Stock Table + Damaged & History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 sm:p-6 shadow-2xs lg:col-span-7">
          <h3 className="font-serif-display text-2xl font-bold text-[#263E24] flex items-center gap-2">
            <Package className="h-5 w-5 text-[#A94F32]" /> Product-Wise Finished Inventory
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DECBA2] text-[10px] uppercase tracking-wider text-[#6E5344]">
                  <th className="py-2">Product &amp; Variant</th>
                  <th className="py-2">SKU</th>
                  <th className="py-2 text-right">Stock</th>
                  <th className="py-2 text-right">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DECBA2]/50">
                {db.products.flatMap((p) =>
                  p.variants.map((v) => {
                    const low = v.stock <= inv.finishedLowThresholdPacks;
                    return (
                      <tr key={v.id} className="hover:bg-[#F7EBCB]/50">
                        <td className="py-2.5">
                          <strong className="text-[#263E24]">{p.name}</strong> ·{' '}
                          <span className="text-[#6E5344]">{v.label}</span>
                        </td>
                        <td className="py-2.5 text-[#6E5344]">{v.sku}</td>
                        <td className="py-2.5 text-right font-bold text-[#263E24]">{v.stock}</td>
                        <td className="py-2.5 text-right">
                          {low ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-rose-800">
                              <AlertTriangle className="h-3 w-3" /> Low Stock
                            </span>
                          ) : (
                            <span className="rounded-full bg-[#263E24] px-2.5 py-0.5 text-[10px] font-bold text-[#D9A441]">
                              Healthy
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  }),
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-rose-200 bg-rose-50/75 p-5">
            <h3 className="font-serif-display text-xl font-bold text-rose-950 flex items-center gap-2">
              <Trash2 className="h-4 w-4 text-rose-700" /> Damaged Stock Records
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              {inv.damagedRecords.map((d) => (
                <div key={d.id} className="rounded-2xl border border-rose-100 bg-white/90 p-3">
                  <div className="flex justify-between font-bold text-rose-900">
                    <span>{d.itemName}</span>
                    <span>
                      −{d.quantity} {d.unit}
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-800">{d.reason}</p>
                  <p className="mt-0.5 text-[10px] text-rose-600">
                    {d.stage} · {formatDateTime(d.date)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#DECBA2] bg-[#FCF6E3] p-5 shadow-2xs">
            <h3 className="font-serif-display text-xl font-bold text-[#263E24]">
              Stock Movement Ledger
            </h3>
            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto text-xs">
              {inv.history.slice(0, 15).map((h) => (
                <div
                  key={h.id}
                  className="rounded-2xl border border-[#DECBA2]/70 bg-[#F7EBCB]/70 p-3"
                >
                  <div className="flex justify-between font-bold">
                    <span className="text-[#263E24]">{h.itemName}</span>
                    <span className={h.quantityDelta > 0 ? 'text-emerald-700' : 'text-[#A94F32]'}>
                      {h.quantityDelta > 0 ? '+' : ''}
                      {h.quantityDelta} {h.unit}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4A2F24]">{h.note}</p>
                  <p className="mt-0.5 text-[10px] text-[#6E5344]">
                    {h.type} · {h.performedBy} · {formatDateTime(h.timestamp)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
