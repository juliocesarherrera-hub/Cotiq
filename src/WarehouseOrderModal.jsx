import React, { useMemo, useState } from 'react';
import { Package, Copy, Send, Check } from 'lucide-react';
import { buildWarehouseOrderList, formatWarehouseOrderWhatsApp } from './quote-differentiators-pro.js';
import { documentFolio } from './commercial-document.js';

export default function WarehouseOrderModal({ quote, onNotify }) {
  const initialOrder = useMemo(() => buildWarehouseOrderList(quote), [quote]);
  const [customArea, setCustomArea] = useState(() => (initialOrder.area > 0 ? String(initialOrder.area) : ''));
  const [wastePercent, setWastePercent] = useState('10');
  const [excludedIds, setExcludedIds] = useState([]);
  const [copied, setCopied] = useState(false);

  const order = useMemo(
    () =>
      buildWarehouseOrderList(quote, {
        overrideArea: customArea,
        wastePercent: Number(wastePercent) || 0
      }),
    [quote, customArea, wastePercent]
  );

  const selectedIds = order.materials
    .map((m) => m.id)
    .filter((id) => !excludedIds.includes(id));

  const toggleMaterial = (id) => {
    setExcludedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const whatsappText = useMemo(
    () =>
      formatWarehouseOrderWhatsApp(order, {
        clientName: quote?.clientName,
        folio: documentFolio(quote),
        selectedIds
      }),
    [order, quote, selectedIds]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      onNotify?.('Lista de surtido copiada al portapapeles.', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onNotify?.('No se pudo copiar automáticamente. Selecciona el texto manualmente.', 'error');
    }
  };

  const handleOpenWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
            <Package className="w-4 h-4 text-emerald-400" /> Orden de Compra / Surtido en Bodega (Uso interno)
          </span>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Convierte los m² del sistema cotizado en cubetas de 19 L, galones de 4 L y rollos comerciales listos para pedir.
          </p>
        </div>
        <span className="text-[10px] font-semibold bg-slate-950 border border-slate-800 text-slate-300 px-2.5 py-1 rounded-lg">
          {order.systemLabel}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-950/70 border border-slate-800 p-3 rounded-2xl">
        <label className="block">
          <span className="text-[11px] text-slate-400 block mb-1">Superficie a surtir (m²)</span>
          <input
            type="number"
            min="0"
            step="0.5"
            placeholder="Ej. 60"
            value={customArea}
            onChange={(e) => setCustomArea(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-100 focus:border-emerald-500 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-[11px] text-slate-400 block mb-1">Merma y traslapes (%)</span>
          <select
            value={wastePercent}
            onChange={(e) => setWastePercent(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
          >
            <option value="5">5% (Losa lisa / mínimo traslape)</option>
            <option value="10">10% (Estándar recomendado)</option>
            <option value="15">15% (Losa rugosa o muchos pretiles)</option>
          </select>
        </label>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 flex flex-col justify-center">
          <span className="text-[10px] text-slate-400">Área efectiva de cobertura</span>
          <span className="text-sm font-extrabold text-emerald-400 tabular-nums">
            {order.effectiveArea.toFixed(1)} m²
          </span>
        </div>
      </div>

      {order.materials.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-slate-400">
          Ingresa los metros cuadrados arriba para calcular automáticamente las cubetas y rollos requeridos.
        </div>
      ) : (
        <div className="space-y-2">
          {order.materials.map((item) => {
            const checked = !excludedIds.includes(item.id);
            return (
              <label
                key={item.id}
                className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                  checked
                    ? 'border-slate-700 bg-slate-950 text-slate-100'
                    : 'border-slate-800/60 bg-slate-950/30 text-slate-500'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleMaterial(item.id)}
                  className="mt-1 h-4 w-4 accent-emerald-400 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-xs">{item.name}</span>
                    <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-extrabold text-emerald-300">
                      {item.commercialQty}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {item.theoretical} · {item.note}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      )}

      {order.extraTasks.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-1.5">
          <span className="text-[11px] font-bold text-slate-300 block">
            Trabajos adicionales incluidos en la cotización (verificar insumos en bodega):
          </span>
          <ul className="list-disc pl-4 text-[11px] text-slate-400 space-y-0.5">
            {order.extraTasks.map((task) => (
              <li key={task.id}>
                {task.quantity} {task.unit} — {task.description}
              </li>
            ))}
          </ul>
        </div>
      )}

      {order.materials.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Pedido copiado' : 'Copiar lista para bodega'}
          </button>
          <button
            type="button"
            onClick={handleOpenWhatsApp}
            className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-extrabold px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
          >
            <Send className="w-4 h-4" /> Enviar pedido por WhatsApp
          </button>
        </div>
      )}
    </div>
  );
}