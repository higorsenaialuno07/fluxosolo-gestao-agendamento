import React, { useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  ShoppingCart,
  Users,
  Award,
  Package,
  Wallet,
  Settings,
  ExternalLink,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  Building,
  Plus,
  Store,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useStore } from '../context/StoreContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'agenda', label: 'Agenda Inteligente', icon: CalendarDays },
  { id: 'pdv', label: 'Frente de Caixa (PDV)', icon: ShoppingCart },
  { id: 'clientes', label: 'Clientes & Fidelidade', icon: Users },
  { id: 'estoque', label: 'Estoque & Serviços', icon: Package },
  { id: 'financeiro', label: 'Financeiro & Fluxo', icon: Wallet },
  { id: 'config', label: 'Configurações', icon: Settings },
  { id: 'skills', label: 'Equipe & Skills', icon: Award }
];

export default function Layout({ children }) {
  const {
    user,
    logout,
    db,
    setDb,
    darkMode,
    setDarkMode,
    activeTab,
    setActiveTab,
    setPublicBookingMode,
    notify,
  } = useStore();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [fabMenuOpen, setFabMenuOpen] = useState(false);

  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const toggleStoreStatus = () => {
    setDb((prev) => ({
      ...prev,
      business: { ...prev.business, isOpen: !prev.business.isOpen },
    }));
    notify(db.business.isOpen ? 'Status alterado para Fechado' : 'Loja marcada como Aberta!');
  };

  const handleUnitSwitch = () => {
    const units = db.business.units || ['Unidade Centro — Matriz', 'Unidade Jardins — Filial 02'];
    const nextIdx = (units.indexOf(db.business.unit) + 1) % units.length;
    setDb((prev) => ({
      ...prev,
      business: { ...prev.business, unit: units[nextIdx] },
    }));
    notify(`Unidade ativa: ${units[nextIdx]}`);
    setProfileMenuOpen(false);
  };

  const SidebarContent = ({ mobile = false }) => (
    <div className="flex flex-col h-full justify-between bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800">
      <div>
        {/* Logo Oficial no Topo */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <BrandLogo size="sm" showTagline />
          {mobile && (
            <button
              onClick={() => setMobileDrawerOpen(false)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Unidade Atual */}
        <div className="px-4 pt-4">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Unidade Ativa</p>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate mt-0.5">
              {db.business.name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{db.business.unit}</p>
          </div>
        </div>

        {/* Navegação */}
        <nav className="px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (mobile) setMobileDrawerOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#081629] text-white dark:bg-emerald-600 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-400 dark:text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Botão Agendamento Público (Visão do Cliente) */}
        <div className="px-4 pt-2">
          <button
            onClick={() => {
              setPublicBookingMode(true);
              if (mobile) setMobileDrawerOpen(false);
            }}
            className="w-full flex items-center justify-between rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 px-3.5 py-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition"
          >
            <span className="flex items-center gap-2">
              <Store className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Agendar como Cliente
            </span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Card Compacto do Usuário no Rodapé da Sidebar */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-[#081629] dark:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {user?.avatar || 'LM'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Sair"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Sidebar Desktop (>= 1024px) */}
      <aside className="hidden lg:block w-68 shrink-0 fixed inset-y-0 left-0 z-30 w-64">
        <SidebarContent />
      </aside>

      {/* Drawer Mobile (< 1024px) */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            <SidebarContent mobile />
          </div>
        </div>
      )}

      {/* Área Principal */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {/* Botão Menu Hambúrguer Mobile */}
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                  Olá, {user?.name?.split(' ')[0] || 'Gestor'} 👋
                </h2>
                <button
                  onClick={toggleStoreStatus}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    db.business.isOpen
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                      : 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      db.business.isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                    }`}
                  />
                  {db.business.isOpen ? 'Aberto' : 'Fechado'}
                </button>
              </div>
              <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 capitalize truncate">
                {formattedDate}
              </p>
            </div>
          </div>

          {/* Controles Direita Topbar */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Link Rápido Visão Cliente */}
            <button
              onClick={() => setPublicBookingMode(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Link do Cliente
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Alternar tema claro/escuro"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Dropdown Conta Logada */}
            <div className="relative">
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 pl-2 pr-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                <div className="h-7 w-7 rounded-lg bg-[#081629] dark:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                  {user?.avatar || 'LM'}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold leading-tight">{user?.name}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{user?.email}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-20">
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-bold">{user?.name}</p>
                      <p className="text-[11px] text-slate-500">{user?.role}</p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('config');
                        setProfileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Settings className="h-4 w-4 text-slate-400" /> Meu Perfil &amp; Empresa
                    </button>
                    <button
                      onClick={handleUnitSwitch}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Building className="h-4 w-4 text-slate-400" /> Alternar Unidade
                    </button>
                    <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <LogOut className="h-4 w-4" /> Sair da Conta
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Conteúdo das Páginas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Botão Flutuante (+) Ações Rápidas no Mobile */}
      <div className="lg:hidden fixed bottom-5 right-5 z-40">
        {fabMenuOpen && (
          <div className="mb-3 flex flex-col items-end gap-2">
            <button
              onClick={() => {
                setActiveTab('agenda');
                setFabMenuOpen(false);
              }}
              className="rounded-full bg-slate-900 dark:bg-slate-800 text-white px-4 py-2 text-xs font-bold shadow-lg border border-slate-700"
            >
              + Novo Agendamento
            </button>
            <button
              onClick={() => {
                setActiveTab('pdv');
                setFabMenuOpen(false);
              }}
              className="rounded-full bg-emerald-600 text-white px-4 py-2 text-xs font-bold shadow-lg"
            >
              + Nova Venda (PDV)
            </button>
            <button
              onClick={() => {
                setActiveTab('financeiro');
                setFabMenuOpen(false);
              }}
              className="rounded-full bg-blue-600 text-white px-4 py-2 text-xs font-bold shadow-lg"
            >
              + Nova Despesa
            </button>
          </div>
        )}
        <button
          onClick={() => setFabMenuOpen(!fabMenuOpen)}
          className="h-13 w-13 rounded-full bg-[#081629] dark:bg-emerald-600 text-white shadow-xl flex items-center justify-center p-3.5 hover:scale-105 transition"
          aria-label="Ações rápidas"
        >
          <Plus className={`h-6 w-6 transition-transform ${fabMenuOpen ? 'rotate-45' : ''}`} />
        </button>
      </div>
    </div>
  );
}
