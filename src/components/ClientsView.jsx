import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  Award,
  AlertCircle,
  Cake,
  MessageCircle,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getTodayISO } from '../data/seedData';

export default function ClientsView() {
  const { db, setDb, notify } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'inactive' | 'birthday'
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthday, setBirthday] = useState('1995-05-20');

  const daysSince = (isoDate) => {
    const diff = new Date() - new Date(isoDate);
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  const currentMonth = new Date().getMonth() + 1;

  const filteredClients = db.clients.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);
    if (!matchSearch) return false;
    if (filter === 'inactive') return daysSince(c.lastVisit) >= 30;
    if (filter === 'birthday') {
      const m = Number((c.birthday || '').split('-')[1]);
      return m === currentMonth;
    }
    return true;
  });

  const handleAddClient = (e) => {
    e.preventDefault();
    if (!name) return;
    const newClient = {
      id: `cli-${Date.now()}`,
      name,
      phone,
      email,
      birthday,
      lastVisit: getTodayISO(),
      totalSpent: 0,
      visitsCount: 0,
      loyaltyStamps: 0,
      notes: 'Novo cadastro CRM.',
    };
    setDb((prev) => ({ ...prev, clients: [newClient, ...prev.clients] }));
    setModalOpen(false);
    setName('');
    setPhone('');
    setEmail('');
    notify('Cliente cadastrado com sucesso!');
  };

  const handleReactivateWhatsApp = (client) => {
    const clean = client.phone.replace(/\D/g, '');
    const msg = encodeURIComponent(
      `Olá ${client.name}! Sentimos sua falta aqui na ${db.business.name}. Que tal agendar um horário esta semana com condição especial?`
    );
    window.open(`https://wa.me/55${clean}?text=${msg}`, '_blank');
  };

  const formatBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">CRM &amp; Cartão Fidelidade</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Histórico de consumo, radar de clientes inativos (+30 dias) e programa de selos.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-4 py-2 text-xs font-bold self-start"
        >
          <UserPlus className="h-4 w-4" /> Novo Cliente
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome ou WhatsApp..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-10 pr-4 py-2 text-xs"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `Todos (${db.clients.length})` },
            {
              id: 'inactive',
              label: `Inativos +30d (${db.clients.filter((c) => daysSince(c.lastVisit) >= 30).length})`,
            },
            {
              id: 'birthday',
              label: `Aniversariantes do Mês`,
            },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                filter === f.id
                  ? 'bg-[#081629] text-white border-[#081629] dark:bg-emerald-600 dark:border-emerald-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards de Clientes */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredClients.map((client) => {
          const inactiveDays = daysSince(client.lastVisit);
          const isInactive = inactiveDays >= 30;
          const isBirthdayMonth = Number((client.birthday || '').split('-')[1]) === currentMonth;

          return (
            <div
              key={client.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold">{client.name}</h3>
                    <p className="text-xs text-slate-500">{client.phone}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {isInactive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 text-[10px] font-bold">
                        <AlertCircle className="h-3 w-3" /> Inativo há {inactiveDays}d
                      </span>
                    )}
                    {isBirthdayMonth && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold">
                        <Cake className="h-3 w-3" /> Aniversariante
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Investido</span>
                    <span className="font-extrabold text-emerald-600">{formatBRL(client.totalSpent)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Última Visita</span>
                    <span className="font-bold">{client.lastVisit}</span>
                  </div>
                </div>

                {/* Cartão Fidelidade Digital (10 Selos) */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold flex items-center gap-1 text-slate-700 dark:text-slate-300">
                      <Award className="h-3.5 w-3.5 text-amber-500" /> Cartão Fidelidade
                    </span>
                    <span className="font-extrabold text-blue-600">{client.loyaltyStamps}/10 selos</span>
                  </div>
                  <div className="grid grid-cols-10 gap-1">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-2.5 rounded-full ${
                          i < client.loyaltyStamps
                            ? 'bg-emerald-500'
                            : 'bg-slate-200 dark:bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  {client.loyaltyStamps >= 10 && (
                    <p className="text-[11px] font-bold text-emerald-600 mt-1">
                      🎉 Recompensa liberada: 1 Serviço Grátis!
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 truncate max-w-[180px]">{client.notes}</span>
                <button
                  onClick={() => handleReactivateWhatsApp(client)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 px-3 py-1.5 text-xs font-bold hover:bg-emerald-100 transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Contatar
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Novo Cliente */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold">Cadastrar Cliente</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddClient} className="space-y-3">
              <div>
                <label className="block text-xs font-bold mb-1">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(32) 99999-0000"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Data de Nascimento</label>
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-bold">
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-4 py-2 text-xs font-bold"
                >
                  Salvar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
