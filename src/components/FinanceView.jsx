import React, { useState } from 'react';
import {
  ArrowUpCircle,
  ArrowDownCircle,
  Download,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getTodayISO } from '../data/seedData';

export default function FinanceView() {
  const { db, setDb, notify } = useStore();
  const [modalOpen, setModalOpen] = useState(false);

  const [type, setType] = useState('despesa');
  const [category, setCategory] = useState('Despesa Fixa');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('PIX');

  const receitas = db.transactions
    .filter((t) => t.type === 'receita' && t.status === 'Pago')
    .reduce((acc, t) => acc + t.amount, 0);

  const despesas = db.transactions
    .filter((t) => t.type === 'despesa')
    .reduce((acc, t) => acc + t.amount, 0);

  const saldo = receitas - despesas;

  // Cálculo de comissões por profissional
  const commissionsByPro = db.professionals.map((pro) => {
    const totalComm = db.transactions
      .filter((t) => t.type === 'receita' && t.professionalId === pro.id)
      .reduce((acc, t) => acc + (t.commissionAmount || 0), 0);
    return { ...pro, totalComm };
  });

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!description || !amount) return;
    const newTrx = {
      id: `TRX-${Math.floor(1000 + Math.random() * 9000)}`,
      date: getTodayISO(),
      type,
      category,
      description,
      amount: Number(amount),
      paymentMethod,
      status: 'Pago',
    };
    setDb((prev) => ({ ...prev, transactions: [newTrx, ...prev.transactions] }));
    setModalOpen(false);
    setDescription('');
    setAmount('');
    notify('Lançamento financeiro registrado!');
  };

  const exportCSV = () => {
    const header = 'ID,Data,Tipo,Categoria,Descricao,Valor,FormaPagamento,Status\n';
    const rows = db.transactions
      .map(
        (t) =>
          `${t.id},${t.date},${t.type},${t.category},"${t.description}",${t.amount},${t.paymentMethod},${t.status}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fluxosolo-financeiro-${getTodayISO()}.csv`;
    a.click();
    notify('Relatório CSV exportado com sucesso!');
  };

  const formatBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Fluxo de Caixa &amp; Comissões</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Contas a pagar e receber, repasse de equipe e exportação contábil.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold"
          >
            <Download className="h-3.5 w-3.5" /> Exportar CSV
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-4 py-2 text-xs font-bold"
          >
            <Plus className="h-4 w-4" /> Novo Lançamento
          </button>
        </div>
      </div>

      {/* Cards Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
            <ArrowUpCircle className="h-4 w-4 text-emerald-500" /> Entradas Confirmadas
          </span>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">{formatBRL(receitas)}</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
            <ArrowDownCircle className="h-4 w-4 text-rose-500" /> Saídas / Despesas
          </span>
          <p className="mt-2 text-2xl font-extrabold text-rose-500">{formatBRL(despesas)}</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <span className="text-xs font-bold text-slate-400">Saldo Operacional</span>
          <p className={`mt-2 text-2xl font-extrabold ${saldo >= 0 ? 'text-blue-600' : 'text-rose-600'}`}>
            {formatBRL(saldo)}
          </p>
        </div>
      </div>

      {/* Repasse de Comissões por Profissional */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
        <h2 className="text-sm font-extrabold flex items-center gap-2 mb-3">
          <Users className="h-4 w-4 text-blue-600" /> Comissões Acumuladas da Equipe
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {commissionsByPro.map((pro) => (
            <div
              key={pro.id}
              className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-extrabold">{pro.name}</p>
                <p className="text-[11px] text-slate-400">{pro.role}</p>
              </div>
              <span className="text-sm font-extrabold text-emerald-600">{formatBRL(pro.totalComm)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Movimentações */}
      <div className="space-y-2.5">
        <h2 className="text-sm font-extrabold">Histórico de Movimentações</h2>
        {db.transactions.map((trx) => (
          <div
            key={trx.id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold">{trx.description}</span>
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold">
                  {trx.category}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {trx.date} • {trx.paymentMethod} • {trx.status}
              </p>
            </div>
            <span
              className={`text-sm font-extrabold ${
                trx.type === 'receita' ? 'text-emerald-600' : 'text-rose-500'
              }`}
            >
              {trx.type === 'receita' ? '+' : '-'} {formatBRL(trx.amount)}
            </span>
          </div>
        ))}
      </div>

      {/* Modal Novo Lançamento */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold">Novo Lançamento Financeiro</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddTransaction} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setType('receita')}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    type === 'receita' ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  + Receita
                </button>
                <button
                  type="button"
                  onClick={() => setType('despesa')}
                  className={`py-2 rounded-xl text-xs font-bold border ${
                    type === 'despesa' ? 'bg-rose-600 text-white border-rose-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  - Despesa
                </button>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Descrição *</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Conta de Energia / Venda Avulsa"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Valor (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Categoria</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  >
                    <option value="Despesa Fixa">Despesa Fixa</option>
                    <option value="Fornecedores">Fornecedores</option>
                    <option value="Serviços">Serviços</option>
                    <option value="Produtos">Produtos</option>
                  </select>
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
                  Salvar Lançamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
