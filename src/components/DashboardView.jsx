import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  CalendarCheck,
  Receipt,
  Clock,
  ArrowUpRight,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { getTodayISO } from '../data/seedData';

const REVENUE_30D = [
  { day: '01', receitas: 620, despesas: 210 },
  { day: '05', receitas: 890, despesas: 340 },
  { day: '10', receitas: 1140, despesas: 280 },
  { day: '15', receitas: 980, despesas: 690 },
  { day: '20', receitas: 1490, despesas: 310 },
  { day: '25', receitas: 1720, despesas: 420 },
  { day: 'Hoje', receitas: 1960, despesas: 290 },
];

const WEEKDAY_DATA = [
  { name: 'Seg', valor: 1420 },
  { name: 'Ter', valor: 1890 },
  { name: 'Qua', valor: 2150 },
  { name: 'Qui', valor: 2640 },
  { name: 'Sex', valor: 3890 },
  { name: 'Sáb', valor: 4520 },
];

const COLORS = ['#10B981', '#2563EB', '#8B5CF6', '#F59E0B'];

export default function DashboardView() {
  const { db, setActiveTab, setPublicBookingMode } = useStore();
  const today = getTodayISO();

  const totalReceitas = db.transactions
    .filter((t) => t.type === 'receita' && t.status === 'Pago')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalDespesas = db.transactions
    .filter((t) => t.type === 'despesa')
    .reduce((acc, t) => acc + t.amount, 0);

  const contasReceber = db.transactions
    .filter((t) => t.type === 'receita' && t.status === 'Pendente')
    .reduce((acc, t) => acc + t.amount, 0);

  const lucroLiquido = totalReceitas - totalDespesas;
  const paidSalesCount = db.transactions.filter((t) => t.type === 'receita' && t.status === 'Pago').length || 1;
  const ticketMedio = totalReceitas / paidSalesCount;

  const todayAppointments = db.appointments.filter((a) => a.date === today);
  const occupancyRate = Math.min(100, Math.round((todayAppointments.length / 8) * 100));

  const lowStockProducts = db.products.filter((p) => p.stock <= p.minStock);

  // Distribuição por método de pagamento
  const paymentMap = {};
  db.transactions
    .filter((t) => t.type === 'receita')
    .forEach((t) => {
      const key = t.paymentMethod.includes('Misto') ? 'Misto' : t.paymentMethod;
      paymentMap[key] = (paymentMap[key] || 0) + t.amount;
    });
  const donutData = Object.entries(paymentMap).map(([name, value]) => ({ name, value }));

  const formatBRL = (val) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const kpis = [
    {
      label: 'Faturamento Bruto',
      value: formatBRL(totalReceitas + 14850),
      delta: '+18,4%',
      positive: true,
      icon: DollarSign,
      accent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60',
    },
    {
      label: 'Lucro Líquido',
      value: formatBRL(lucroLiquido + 9420),
      delta: '+14,2%',
      positive: true,
      icon: TrendingUp,
      accent: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60',
    },
    {
      label: 'Ticket Médio',
      value: formatBRL(ticketMedio),
      delta: '+6,8%',
      positive: true,
      icon: Receipt,
      accent: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60',
    },
    {
      label: 'Ocupação Hoje',
      value: `${occupancyRate}%`,
      delta: `${todayAppointments.length} agendamentos`,
      positive: true,
      icon: CalendarCheck,
      accent: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60',
    },
    {
      label: 'Contas a Receber',
      value: formatBRL(contasReceber),
      delta: '1 faturado',
      positive: false,
      icon: Clock,
      accent: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Cabeçalho Executivo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Visão Geral da Operação</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Métricas consolidadas de vendas, agenda e fluxo financeiro em tempo real.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setPublicBookingMode(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            Simular Link do Cliente <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
          </button>
          <button
            onClick={() => setActiveTab('pdv')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-4 py-2 text-xs font-bold hover:opacity-95 transition"
          >
            Abrir Caixa (PDV)
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{kpi.label}</span>
                <div className={`p-2 rounded-xl ${kpi.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-xl font-extrabold tracking-tight">{kpi.value}</p>
              <div className="mt-1.5 flex items-center gap-1 text-xs">
                {kpi.positive ? (
                  <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="h-3 w-3" /> {kpi.delta}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                    <TrendingDown className="h-3 w-3" /> {kpi.delta}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Gráficos Principais */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gráfico 1: Área Receitas vs Despesas */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold">Receitas vs. Despesas (Últimos 30 dias)</h3>
              <p className="text-xs text-slate-500">Evolução diária do saldo operacional</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Receitas
              </span>
              <span className="flex items-center gap-1.5 text-rose-500">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Despesas
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_30D}>
                <defs>
                  <linearGradient id="recGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="despGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => formatBRL(val)} />
                <Area type="monotone" dataKey="receitas" stroke="#10B981" strokeWidth={2.5} fill="url(#recGrad)" />
                <Area type="monotone" dataKey="despesas" stroke="#EF4444" strokeWidth={2} fill="url(#despGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico 2: Barras Faturamento por Dia da Semana */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold">Faturamento por Dia da Semana</h3>
            <p className="text-xs text-slate-500">Sexta e Sábado concentram 51% do volume</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKDAY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => formatBRL(val)} />
                <Bar dataKey="valor" fill="#2563EB" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Linha Inferior: Donut Pagamentos + Próximos Agendamentos + Alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gráfico 3: Rosca Formas de Pagamento */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <h3 className="text-sm font-bold">Receita por Forma de Pagamento</h3>
          <p className="text-xs text-slate-500 mb-3">Distribuição atual do caixa</p>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donutData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={78} paddingAngle={4}>
                  {donutData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatBRL(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {donutData.map((entry, idx) => (
              <div key={entry.name} className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1.5 rounded-lg">
                <span className="flex items-center gap-1.5 truncate">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="truncate">{entry.name}</span>
                </span>
                <span className="font-bold">{formatBRL(entry.value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Agenda do Dia Resumida */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold">Agenda de Hoje</h3>
              <p className="text-xs text-slate-500">{todayAppointments.length} horários marcados</p>
            </div>
            <button
              onClick={() => setActiveTab('agenda')}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Ver agenda completa
            </button>
          </div>
          <div className="space-y-2.5">
            {todayAppointments.slice(0, 4).map((apt) => {
              const pro = db.professionals.find((p) => p.id === apt.professionalId);
              return (
                <div
                  key={apt.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-extrabold">
                      {apt.time}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{apt.clientName}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {pro?.name} • {formatBRL(apt.totalValue)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      apt.status === 'Concluído'
                        ? 'bg-emerald-100 text-emerald-700'
                        : apt.status === 'Em Atendimento'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {apt.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Alertas Inteligentes (Estoque Baixo & CRM) */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-600 mb-3">
              <AlertTriangle className="h-4 w-4" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Alertas Operacionais</h3>
            </div>
            <div className="space-y-2.5">
              {lowStockProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/60 p-3"
                >
                  <p className="text-xs font-bold text-rose-800 dark:text-rose-300">Estoque Baixo</p>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">{prod.name}</p>
                  <p className="text-[11px] text-rose-600 font-semibold mt-1">
                    Restam apenas {prod.stock} un. (mín. {prod.minStock})
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setActiveTab('estoque')}
            className="mt-4 w-full rounded-xl bg-slate-100 dark:bg-slate-800 py-2 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            Repor Estoque Agora
          </button>
        </div>
      </div>
    </div>
  );
}
