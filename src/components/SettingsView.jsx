import React from 'react';
import { Building2, RotateCcw, ExternalLink, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { NICHE_PRESETS } from '../data/seedData';

export default function SettingsView() {
  const { db, setDb, switchNiche, resetDemoDatabase, setPublicBookingMode, notify } = useStore();

  const handleSaveBusiness = (e) => {
    e.preventDefault();
    notify('Configurações da empresa salvas!');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Configurações &amp; Multinichos</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Adapte o sistema ao segmento do seu negócio e personalize seu link de agendamento online.
        </p>
      </div>

      {/* Seletor Rápido de Segmento */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-emerald-600" />
          <h2 className="text-sm font-extrabold">Segmento do Negócio (Pré-cadastro Inteligente)</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.values(NICHE_PRESETS).map((preset) => {
            const active = db.business.niche === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => switchNiche(preset.id)}
                className={`flex items-start justify-between rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div>
                  <p className="text-xs font-extrabold">{preset.label}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {preset.services.length} serviços + {preset.products.length} produtos típicos
                  </p>
                </div>
                {active && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dados do Estabelecimento */}
      <form
        onSubmit={handleSaveBusiness}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4"
      >
        <h2 className="text-sm font-extrabold">Dados da Empresa &amp; Link Público</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Nome Fantasia</label>
            <input
              type="text"
              value={db.business.name}
              onChange={(e) =>
                setDb((prev) => ({ ...prev, business: { ...prev.business, name: e.target.value } }))
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Slug do Link Online</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={db.business.slug}
                onChange={(e) =>
                  setDb((prev) => ({ ...prev, business: { ...prev.business, slug: e.target.value } }))
                }
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => setPublicBookingMode(true)}
                className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200"
                title="Testar link público"
              >
                <ExternalLink className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">WhatsApp Comercial</label>
            <input
              type="text"
              value={db.business.phone}
              onChange={(e) =>
                setDb((prev) => ({ ...prev, business: { ...prev.business, phone: e.target.value } }))
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Endereço</label>
            <input
              type="text"
              value={db.business.address}
              onChange={(e) =>
                setDb((prev) => ({ ...prev, business: { ...prev.business, address: e.target.value } }))
              }
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={resetDemoDatabase}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 text-rose-600 px-3.5 py-2 text-xs font-bold hover:bg-rose-50 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restaurar Dados Demo
          </button>
          <button
            type="submit"
            className="rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-5 py-2.5 text-xs font-bold"
          >
            Salvar Alterações
          </button>
        </div>
      </form>
    </div>
  );
}
