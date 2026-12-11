import React, { useState } from 'react';
import { Package, Plus, AlertTriangle, ArrowUp, ArrowDown, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function InventoryView() {
  const { db, setDb, notify } = useStore();
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [type, setType] = useState('Revenda');
  const [stock, setStock] = useState(10);
  const [minStock, setMinStock] = useState(4);
  const [cost, setCost] = useState(20);
  const [price, setPrice] = useState(45);

  const adjustStock = (id, delta) => {
    setDb((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      ),
    }));
    notify(delta > 0 ? 'Entrada de estoque registrada!' : 'Saída de estoque registrada!');
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!name) return;
    const newProd = {
      id: `prd-${Date.now()}`,
      name,
      sku: sku || `SKU-${Math.floor(100 + Math.random() * 900)}`,
      type,
      stock: Number(stock),
      minStock: Number(minStock),
      cost: Number(cost),
      price: type === 'Insumo' ? 0 : Number(price),
    };
    setDb((prev) => ({ ...prev, products: [newProd, ...prev.products] }));
    setModalOpen(false);
    setName('');
    setSku('');
    notify('Produto adicionado ao estoque!');
  };

  const formatBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Estoque, Produtos &amp; Serviços</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Controle de itens para revenda, insumos internos, margem de lucro e alertas mínimos.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-4 py-2 text-xs font-bold self-start"
        >
          <Plus className="h-4 w-4" /> Novo Produto
        </button>
      </div>

      {/* Lista Responsiva de Produtos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {db.products.map((prod) => {
          const isLow = prod.stock <= prod.minStock;
          const margin =
            prod.price > 0 ? Math.round(((prod.price - prod.cost) / prod.price) * 100) : 0;

          return (
            <div
              key={prod.id}
              className={`rounded-2xl bg-white dark:bg-slate-900 border p-5 flex flex-col justify-between space-y-4 ${
                isLow
                  ? 'border-rose-300 dark:border-rose-800'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {prod.sku} • {prod.type}
                    </span>
                    <h3 className="text-sm font-extrabold mt-0.5">{prod.name}</h3>
                  </div>
                  {isLow && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 text-rose-700 px-2.5 py-0.5 text-[10px] font-bold shrink-0">
                      <AlertTriangle className="h-3 w-3" /> Baixo
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Custo</span>
                    <span className="font-bold">{formatBRL(prod.cost)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Venda</span>
                    <span className="font-bold text-emerald-600">
                      {prod.price > 0 ? formatBRL(prod.price) : 'Uso Interno'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Margem</span>
                    <span className="font-bold text-blue-600">{prod.price > 0 ? `${margin}%` : '—'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-slate-400" />
                  <span className="text-xs font-extrabold">
                    {prod.stock} un. <span className="font-normal text-slate-400">(mín. {prod.minStock})</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => adjustStock(prod.id, -1)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 text-rose-600"
                    title="Registrar saída"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => adjustStock(prod.id, 1)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 text-emerald-600"
                    title="Registrar entrada"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Catálogo de Serviços Ativos */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
        <h2 className="text-sm font-extrabold mb-3">Serviços Cadastrados no Segmento</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {db.services.map((s) => (
            <div
              key={s.id}
              className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3 flex items-center justify-between text-xs"
            >
              <div>
                <p className="font-bold">{s.name}</p>
                <p className="text-[11px] text-slate-400">
                  {s.category} • {s.duration} min • Comissão {s.commission}%
                </p>
              </div>
              <span className="font-extrabold text-emerald-600">{formatBRL(s.price)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Novo Produto */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold">Novo Produto</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Nome do Produto *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">SKU / Código</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="PRD-010"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Finalidade</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  >
                    <option value="Revenda">Revenda</option>
                    <option value="Insumo">Insumo Interno</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Estoque Atual</label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Estoque Mínimo</label>
                  <input
                    type="number"
                    value={minStock}
                    onChange={(e) => setMinStock(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Custo (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Preço Venda (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-bold">
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-4 py-2 text-xs font-bold"
                >
                  Salvar Produto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
