import React, { useEffect, useState } from 'react';
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Printer,
  Percent,
  CreditCard,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function PosView() {
  const { db, posPrefill, setPosPrefill, completeSale } = useStore();

  const [cart, setCart] = useState([]);
  const [clientId, setClientId] = useState('');
  const [clientName, setClientName] = useState('Cliente Balcão');
  const [professionalId, setProfessionalId] = useState(db.professionals[0]?.id || 'pro-1');
  const [appointmentId, setAppointmentId] = useState(null);

  const [discountType, setDiscountType] = useState('R$'); // 'R$' | '%'
  const [discountValue, setDiscountValue] = useState(0);

  // Múltiplas formas de pagamento
  const [payments, setPayments] = useState([{ method: 'PIX', amount: 0 }]);
  const [receiptData, setReceiptData] = useState(null);

  useEffect(() => {
    if (posPrefill) {
      setCart(posPrefill.items || []);
      setClientId(posPrefill.clientId || '');
      setClientName(posPrefill.clientName || 'Cliente');
      setProfessionalId(posPrefill.professionalId || db.professionals[0]?.id);
      setAppointmentId(posPrefill.appointmentId || null);
      setPosPrefill(null);
    }
  }, [posPrefill, setPosPrefill, db.professionals]);

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discountAmount =
    discountType === '%'
      ? (subtotal * Math.min(100, Number(discountValue) || 0)) / 100
      : Math.min(subtotal, Number(discountValue) || 0);
  const total = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

  useEffect(() => {
    if (payments.length === 1) {
      setPayments([{ ...payments[0], amount: total }]);
    }
  }, [total]);

  const addItemToCart = (item, type) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === item.id && i.type === type);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx].qty += 1;
        return copy;
      }
      return [...prev, { id: item.id, name: item.name, price: item.price, qty: 1, type }];
    });
  };

  const updateQty = (index, delta) => {
    setCart((prev) => {
      const copy = [...prev];
      copy[index].qty += delta;
      if (copy[index].qty <= 0) copy.splice(index, 1);
      return copy;
    });
  };

  const addPaymentSplit = () => {
    const paidSoFar = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
    const remaining = Math.max(0, Number((total - paidSoFar).toFixed(2)));
    setPayments([...payments, { method: 'Cartão de Crédito', amount: remaining }]);
  };

  const paidTotal = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);

  const handleFinalizeSale = () => {
    if (cart.length === 0) return;
    const payload = {
      appointmentId,
      clientId,
      clientName,
      professionalId,
      items: cart,
      discount: discountAmount,
      total,
      payments,
    };
    completeSale(payload);
    setReceiptData({
      ...payload,
      date: new Date().toLocaleString('pt-BR'),
      businessName: db.business.name,
    });
    setCart([]);
    setAppointmentId(null);
    setDiscountValue(0);
    setPayments([{ method: 'PIX', amount: 0 }]);
  };

  const formatBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Frente de Caixa (PDV)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Venda rápida de serviços e produtos com divisão de pagamento e comprovante digital.
          </p>
        </div>
        {appointmentId && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-800 px-3 py-1 text-xs font-bold">
            <Sparkles className="h-3.5 w-3.5" /> Vinculado ao Agendamento #{appointmentId}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Catálogo de Serviços e Produtos */}
        <div className="lg:col-span-7 space-y-5">
          {/* Serviços */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
              Serviços Disponíveis
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {db.services.map((srv) => (
                <button
                  key={srv.id}
                  onClick={() => addItemToCart(srv, 'service')}
                  className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-left hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-slate-800 transition"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold truncate">{srv.name}</p>
                    <p className="text-[11px] text-slate-400">{srv.duration} min</p>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-600 shrink-0">
                    + {formatBRL(srv.price)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Produtos para Revenda */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
              Produtos para Revenda (Baixa automática no estoque)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {db.products
                .filter((p) => p.type === 'Revenda')
                .map((prod) => (
                  <button
                    key={prod.id}
                    disabled={prod.stock <= 0}
                    onClick={() => addItemToCart(prod, 'product')}
                    className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-left hover:border-emerald-600 disabled:opacity-40 transition"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-xs font-bold truncate">{prod.name}</p>
                      <p className="text-[11px] text-slate-400">Estoque: {prod.stock} un.</p>
                    </div>
                    <span className="text-xs font-extrabold text-blue-600 shrink-0">
                      + {formatBRL(prod.price)}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Carrinho & Pagamento */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="flex items-center gap-2 text-sm font-extrabold">
                <ShoppingCart className="h-4 w-4 text-emerald-600" /> Resumo da Venda
              </span>
              <span className="text-xs text-slate-400">{cart.length} item(ns)</span>
            </div>

            {/* Seleção Cliente e Profissional */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Cliente</label>
                <select
                  value={clientId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setClientId(id);
                    const found = db.clients.find((c) => c.id === id);
                    setClientName(found ? found.name : 'Cliente Balcão');
                  }}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold"
                >
                  <option value="">Cliente Balcão (Avulso)</option>
                  {db.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Profissional</label>
                <select
                  value={professionalId}
                  onChange={(e) => setProfessionalId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold"
                >
                  {db.professionals.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Itens no Carrinho */}
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">
                  Clique nos serviços ou produtos ao lado para lançar no caixa.
                </p>
              ) : (
                cart.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-bold truncate">{item.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {formatBRL(item.price)} un. • {item.type === 'service' ? 'Serviço' : 'Produto'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => updateQty(idx, -1)}
                        className="p-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-bold">{item.qty}</span>
                      <button
                        onClick={() => updateQty(idx, 1)}
                        className="p-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => updateQty(idx, -item.qty)}
                        className="p-1 text-rose-500 ml-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desconto */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold flex items-center gap-1">
                <Percent className="h-3.5 w-3.5 text-slate-400" /> Desconto
              </span>
              <div className="flex items-center gap-1.5">
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs font-bold"
                >
                  <option value="R$">R$</option>
                  <option value="%">%</option>
                </select>
                <input
                  type="number"
                  min="0"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-bold text-right"
                />
              </div>
            </div>

            {/* Múltiplas Formas de Pagamento */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold flex items-center gap-1">
                  <CreditCard className="h-3.5 w-3.5 text-blue-600" /> Pagamento
                </span>
                <button
                  type="button"
                  onClick={addPaymentSplit}
                  className="text-[11px] font-bold text-blue-600 hover:underline"
                >
                  + Dividir pagamento
                </button>
              </div>
              {payments.map((pay, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={pay.method}
                    onChange={(e) => {
                      const copy = [...payments];
                      copy[idx].method = e.target.value;
                      setPayments(copy);
                    }}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold"
                  >
                    <option value="PIX">PIX Instantâneo</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                    <option value="Dinheiro">Dinheiro</option>
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    value={pay.amount}
                    onChange={(e) => {
                      const copy = [...payments];
                      copy[idx].amount = Number(e.target.value);
                      setPayments(copy);
                    }}
                    className="w-28 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-bold text-right"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Totais e Botão Finalizar */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Subtotal</span>
              <span>{formatBRL(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-xs text-rose-500 font-semibold">
                <span>Desconto aplicado</span>
                <span>- {formatBRL(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-base font-extrabold">
              <span>Total a Pagar</span>
              <span className="text-xl text-emerald-600">{formatBRL(total)}</span>
            </div>

            <button
              onClick={handleFinalizeSale}
              disabled={cart.length === 0 || paidTotal < total}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-extrabold py-3.5 text-sm shadow-lg transition"
            >
              <CheckCircle2 className="h-4 w-4" /> Finalizar Venda e Emitir Recibo
            </button>
          </div>
        </div>
      </div>

      {/* Modal Comprovante Digital */}
      {receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div
            id="printable-receipt"
            className="w-full max-w-md rounded-2xl bg-white text-slate-900 p-6 shadow-2xl border border-slate-200"
          >
            <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-4">
              <div>
                <h3 className="text-base font-extrabold">{receiptData.businessName}</h3>
                <p className="text-[11px] text-slate-500">Comprovante Não Fiscal • {receiptData.date}</p>
              </div>
              <button onClick={() => setReceiptData(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="py-4 space-y-2 text-xs border-b border-dashed border-slate-300">
              <p>
                <strong>Cliente:</strong> {receiptData.clientName}
              </p>
              <div className="pt-2 space-y-1">
                {receiptData.items.map((it, i) => (
                  <div key={i} className="flex justify-between">
                    <span>
                      {it.qty}x {it.name}
                    </span>
                    <span className="font-semibold">{formatBRL(it.price * it.qty)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="py-4 space-y-1.5 text-xs">
              <div className="flex justify-between font-extrabold text-sm">
                <span>TOTAL PAGO</span>
                <span>{formatBRL(receiptData.total)}</span>
              </div>
              {receiptData.payments.map((p, idx) => (
                <div key={idx} className="flex justify-between text-slate-500">
                  <span>Forma: {p.method}</span>
                  <span>{formatBRL(p.amount)}</span>
                </div>
              ))}
              <p className="text-[11px] text-emerald-600 font-bold pt-2">
                ✓ Cartão fidelidade atualizado automaticamente!
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#081629] text-white py-2.5 text-xs font-bold"
              >
                <Printer className="h-4 w-4" /> Imprimir / Salvar PDF
              </button>
              <button
                onClick={() => setReceiptData(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
