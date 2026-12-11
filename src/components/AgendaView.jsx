import React, { useState } from 'react';
import {
  Calendar,
  Plus,
  Clock,
  CheckCircle2,
  ShoppingCart,
  MessageCircle,
  User,
  X,
  ExternalLink,
  Award,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getTodayISO, getOffsetDateISO } from '../data/seedData';

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30',
];

export default function AgendaView() {
  const {
    db,
    addAppointment,
    updateAppointmentStatus,
    sendAppointmentToPOS,
    setPublicBookingMode,
    notify,
  } = useStore();

  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [selectedPro, setSelectedPro] = useState('all');
  const [viewMode, setViewMode] = useState('day'); // 'day' | 'week' | 'list'
  const [modalOpen, setModalOpen] = useState(false);

  // Form Novo Agendamento
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [proId, setProId] = useState(db.professionals[0]?.id || 'pro-1');
  const [selectedServiceIds, setSelectedServiceIds] = useState([db.services[0]?.id]);
  const [time, setTime] = useState('15:00');
  const [notes, setNotes] = useState('');

  const filteredAppointments = db.appointments.filter((a) => {
    const matchPro = selectedPro === 'all' || a.professionalId === selectedPro;
    if (viewMode === 'list' || viewMode === 'week') return matchPro;
    return a.date === selectedDate && matchPro;
  });

  const isSlotBusy = (slotTime) => {
    return db.appointments.some(
      (a) =>
        a.date === selectedDate &&
        a.time === slotTime &&
        a.status !== 'Cancelado' &&
        (proId === 'all' || a.professionalId === proId)
    );
  };

  // Serviços habilitados (skills) para o profissional selecionado no modal
  const currentModalPro = db.professionals.find((p) => p.id === proId);
  const availableServicesForPro = db.services.filter((srv) =>
    (currentModalPro?.skills || []).includes(srv.id)
  );

  const handleModalProChange = (newProId) => {
    setProId(newProId);
    const nextPro = db.professionals.find((p) => p.id === newProId);
    const nextSkills = nextPro?.skills || [];
    setSelectedServiceIds((prev) => {
      const valid = prev.filter((id) => nextSkills.includes(id));
      return valid.length > 0 ? valid : nextSkills.slice(0, 1);
    });
  };

  const toggleService = (srvId) => {
    setSelectedServiceIds((prev) =>
      prev.includes(srvId) ? prev.filter((id) => id !== srvId) : [...prev, srvId]
    );
  };

  const selectedServicesObj = db.services.filter((s) => selectedServiceIds.includes(s.id));
  const totalDuration = selectedServicesObj.reduce((acc, s) => acc + s.duration, 0);
  const totalValue = selectedServicesObj.reduce((acc, s) => acc + s.price, 0);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!clientName || selectedServiceIds.length === 0) return;

    addAppointment({
      clientName,
      clientPhone,
      professionalId: proId,
      serviceIds: selectedServiceIds,
      date: selectedDate,
      time,
      duration: totalDuration,
      totalValue,
      notes,
      origin: 'Painel',
    });

    setModalOpen(false);
    setClientName('');
    setClientPhone('');
    setNotes('');
  };

  const handleWhatsAppReminder = (apt) => {
    const cleanPhone = (apt.clientPhone || '').replace(/\D/g, '');
    const msg = encodeURIComponent(
      `Olá ${apt.clientName}! Lembrando do seu horário na *${db.business.name}* hoje às *${apt.time}*. Podemos confirmar?`
    );
    notify(`Lembrete preparado para ${apt.clientName} via WhatsApp!`);
    window.open(`https://wa.me/55${cleanPhone}?text=${msg}`, '_blank');
  };

  const formatBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Agenda Inteligente</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Grade em tempo real sincronizada com as skills da equipe, link online e PDV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setPublicBookingMode(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Abrir Link Público (/agendar)
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-4 py-2 text-xs font-bold hover:opacity-95 transition"
          >
            <Plus className="h-4 w-4" /> Novo Agendamento
          </button>
        </div>
      </div>

      {/* Filtros & Controles */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
            />
          </div>

          <button
            onClick={() => setSelectedDate(getTodayISO())}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:bg-slate-200 transition"
          >
            Hoje
          </button>
          <button
            onClick={() => setSelectedDate(getOffsetDateISO(1))}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:bg-slate-200 transition"
          >
            Amanhã
          </button>

          <select
            value={selectedPro}
            onChange={(e) => setSelectedPro(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold"
          >
            <option value="all">Todos os Profissionais</option>
            {db.professionals.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 self-start">
          {[
            { id: 'day', label: 'Dia' },
            { id: 'week', label: 'Semana' },
            { id: 'list', label: 'Lista Completa' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setViewMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista / Grade de Agendamentos */}
      <div className="grid grid-cols-1 gap-3">
        {filteredAppointments.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-10 text-center">
            <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
              Nenhum agendamento encontrado para este filtro.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 text-white px-4 py-2 text-xs font-bold"
            >
              <Plus className="h-4 w-4" /> Agendar Horário
            </button>
          </div>
        ) : (
          filteredAppointments
            .sort((a, b) => a.time.localeCompare(b.time))
            .map((apt) => {
              const pro = db.professionals.find((p) => p.id === apt.professionalId);
              const srvs = db.services.filter((s) => apt.serviceIds.includes(s.id));
              return (
                <div
                  key={apt.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="rounded-xl bg-[#081629] dark:bg-slate-800 text-white px-3.5 py-2.5 text-center shrink-0">
                      <p className="text-sm font-extrabold">{apt.time}</p>
                      <p className="text-[10px] text-slate-300">{apt.duration} min</p>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm sm:text-base font-extrabold">{apt.clientName}</h3>
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                          {apt.origin}
                        </span>
                        <span className="text-xs text-slate-400">{apt.date}</span>
                      </div>
                      <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-1">
                        {srvs.map((s) => s.name).join(' + ')}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5" /> {pro?.name}
                        </span>
                        <span>•</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {formatBRL(apt.totalValue)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ações Rápidas */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={apt.status}
                      onChange={(e) => updateAppointmentStatus(apt.id, e.target.value)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold border ${
                        apt.status === 'Concluído'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : apt.status === 'Cancelado'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      <option value="Pendente">Pendente</option>
                      <option value="Confirmado">Confirmado</option>
                      <option value="Em Atendimento">Em Atendimento</option>
                      <option value="Concluído">Concluído</option>
                      <option value="Cancelado">Cancelado / No-Show</option>
                    </select>

                    <button
                      onClick={() => handleWhatsAppReminder(apt)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition"
                      title="Enviar lembrete via WhatsApp"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                    </button>

                    <button
                      onClick={() => sendAppointmentToPOS(apt)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 text-xs font-bold shadow-xs transition"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" /> Concluir e Enviar ao PDV
                    </button>
                  </div>
                </div>
              );
            })
        )}
      </div>

      {/* Modal Novo Agendamento */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-2xl border border-slate-200 dark:border-slate-800 my-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold">Novo Agendamento</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Nome do Cliente *</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex: João Pedro"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">WhatsApp</label>
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="(32) 99999-8888"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Profissional</label>
                  <select
                    value={proId}
                    onChange={(e) => handleModalProChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  >
                    {db.professionals.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({(p.skills || []).length} skills)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Horário Disponível</label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm"
                  >
                    {TIME_SLOTS.map((slot) => {
                      const busy = isSlotBusy(slot);
                      return (
                        <option key={slot} value={slot} disabled={busy}>
                          {slot} {busy ? '(Ocupado)' : '• Livre'}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold">
                    Serviços Habilitados para {currentModalPro?.name.split(' ')[0]}
                  </label>
                  <span className="text-[11px] font-bold text-blue-600 inline-flex items-center gap-1">
                    <Award className="h-3 w-3" /> Filtro por Skill ativo
                  </span>
                </div>

                {availableServicesForPro.length === 0 ? (
                  <p className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl">
                    Este profissional ainda não possui serviços habilitados na aba <strong>Equipe &amp; Skills</strong>.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-1">
                    {availableServicesForPro.map((srv) => {
                      const checked = selectedServiceIds.includes(srv.id);
                      return (
                        <button
                          type="button"
                          key={srv.id}
                          onClick={() => toggleService(srv.id)}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                            checked
                              ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 font-bold'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <CheckCircle2
                              className={`h-4 w-4 ${checked ? 'text-emerald-600' : 'text-slate-300'}`}
                            />
                            {srv.name} ({srv.duration}m)
                          </span>
                          <span>{formatBRL(srv.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-blue-600" /> Duração total: {totalDuration} min
                </span>
                <span className="text-sm text-emerald-600">Total: {formatBRL(totalValue)}</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-5 py-2.5 text-xs font-bold"
                >
                  Confirmar Agendamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}