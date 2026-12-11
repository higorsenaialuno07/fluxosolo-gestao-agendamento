import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  CheckCircle2,
  User,
  Phone,
  Sparkles,
  MapPin,
  Store,
  Award,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { getTodayISO, getOffsetDateISO } from '../data/seedData';

const PUBLIC_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:30', '14:00', '14:30', '15:00', '15:30', '16:00',
  '16:30', '17:00', '17:30', '18:00', '18:30', '19:00',
];

export default function PublicBookingView() {
  const { db, addAppointment, setPublicBookingMode, setActiveTab } = useStore();

  const [selectedServiceId, setSelectedServiceId] = useState(db.services[0]?.id || '');
  const qualifiedPros = db.professionals.filter((p) => (p.skills || []).includes(selectedServiceId));
  const [selectedProId, setSelectedProId] = useState(qualifiedPros[0]?.id || db.professionals[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [selectedTime, setSelectedTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [confirmedApt, setConfirmedApt] = useState(null);

  const selectedService = db.services.find((s) => s.id === selectedServiceId) || db.services[0];
  const activeProId = qualifiedPros.some((p) => p.id === selectedProId)
    ? selectedProId
    : qualifiedPros[0]?.id || '';
  const selectedPro = db.professionals.find((p) => p.id === activeProId);

  const handleSelectService = (srvId) => {
    setSelectedServiceId(srvId);
    setSelectedTime('');
    const nextPros = db.professionals.filter((p) => (p.skills || []).includes(srvId));
    if (nextPros.length > 0 && !nextPros.some((p) => p.id === selectedProId)) {
      setSelectedProId(nextPros[0].id);
    }
  };

  const isSlotTaken = (slot) => {
    return db.appointments.some(
      (a) =>
        a.date === selectedDate &&
        a.time === slot &&
        a.professionalId === activeProId &&
        a.status !== 'Cancelado'
    );
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (!selectedTime || !clientName || !clientPhone || !activeProId) return;

    const created = addAppointment({
      clientName,
      clientPhone,
      professionalId: activeProId,
      serviceIds: [selectedService.id],
      date: selectedDate,
      time: selectedTime,
      duration: selectedService.duration,
      totalValue: selectedService.price,
      status: 'Confirmado',
      origin: 'Link Online',
    });

    setConfirmedApt(created);
  };

  const formatBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="bg-[#081629] text-white px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-emerald-500/20 text-emerald-300 px-2 py-0.5 font-bold">
            Rota Pública: /agendar/{db.business.slug}
          </span>
          <span className="hidden sm:inline text-slate-300">
            Exibe apenas especialistas habilitados na skill escolhida!
          </span>
        </div>
        <button
          onClick={() => {
            setPublicBookingMode(false);
            setActiveTab('agenda');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1 font-bold transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Voltar ao Painel Gestor
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-lg">
                <Store className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold">{db.business.name}</h1>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3.5 w-3.5" /> {db.business.address}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 self-start">
              <Sparkles className="h-3.5 w-3.5" /> Agendamento Online 24h
            </span>
          </div>
        </div>

        {confirmedApt ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 p-8 text-center shadow-lg">
            <div className="mx-auto h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-extrabold">Horário Confirmado!</h2>
            <p className="text-sm text-slate-500 mt-1">
              Seu agendamento já está visível na agenda do estabelecimento.
            </p>

            <div className="mt-6 max-w-md mx-auto rounded-2xl bg-slate-50 dark:bg-slate-800/80 p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Cliente:</span>
                <span className="font-bold">{confirmedApt.clientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Serviço:</span>
                <span className="font-bold">{selectedService?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Especialista:</span>
                <span className="font-bold">{selectedPro?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Data e Hora:</span>
                <span className="font-bold text-emerald-600">
                  {confirmedApt.date} às {confirmedApt.time}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-2">
                <span className="text-slate-500">Valor estimado:</span>
                <span className="font-extrabold text-sm">{formatBRL(confirmedApt.totalValue)}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => {
                  setPublicBookingMode(false);
                  setActiveTab('agenda');
                }}
                className="rounded-xl bg-[#081629] dark:bg-emerald-600 text-white px-5 py-2.5 text-xs font-bold"
              >
                Ver na Agenda e Enviar ao PDV →
              </button>
              <button
                onClick={() => {
                  setConfirmedApt(null);
                  setSelectedTime('');
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-bold"
              >
                Fazer outro agendamento
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmBooking} className="space-y-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
              <h2 className="text-sm font-extrabold mb-3">1. Escolha o Serviço</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {db.services.map((srv) => (
                  <button
                    type="button"
                    key={srv.id}
                    onClick={() => handleSelectService(srv.id)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      selectedServiceId === srv.id
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-1 ring-emerald-500'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <p className="text-xs font-extrabold">{srv.name}</p>
                    <div className="flex items-center justify-between mt-2 text-xs">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {srv.duration} min
                      </span>
                      <span className="font-extrabold text-emerald-600">{formatBRL(srv.price)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold">2. Especialista Habilitado &amp; Data</h2>
                <span className="text-[11px] font-bold text-blue-600 flex items-center gap-1">
                  <Award className="h-3.5 w-3.5" /> {qualifiedPros.length} especialista(s) qualificado(s)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {qualifiedPros.map((pro) => (
                  <button
                    type="button"
                    key={pro.id}
                    onClick={() => {
                      setSelectedProId(pro.id);
                      setSelectedTime('');
                    }}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                      activeProId === pro.id
                        ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div
                      className="h-9 w-9 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pro.color }}
                    >
                      {pro.avatar}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{pro.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{pro.level || pro.role}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Calendar className="h-4 w-4 text-slate-400" />
                {[0, 1, 2, 3].map((offset) => {
                  const iso = getOffsetDateISO(offset);
                  const label = offset === 0 ? 'Hoje' : offset === 1 ? 'Amanhã' : iso;
                  return (
                    <button
                      type="button"
                      key={iso}
                      onClick={() => {
                        setSelectedDate(iso);
                        setSelectedTime('');
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                        selectedDate === iso
                          ? 'bg-[#081629] text-white border-[#081629] dark:bg-emerald-600 dark:border-emerald-600'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 mb-2">3. Horários Disponíveis</p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {PUBLIC_SLOTS.map((slot) => {
                    const taken = isSlotTaken(slot);
                    return (
                      <button
                        type="button"
                        key={slot}
                        disabled={taken}
                        onClick={() => setSelectedTime(slot)}
                        className={`py-2 rounded-xl text-xs font-bold border transition ${
                          taken
                            ? 'bg-slate-100 dark:bg-slate-800/40 text-slate-300 dark:text-slate-600 border-transparent line-through cursor-not-allowed'
                            : selectedTime === slot
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
              <h2 className="text-sm font-extrabold">4. Seus Dados para Confirmação</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-sm"
                  />
                </div>
                <div className="relative">
                  <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Seu WhatsApp (DDD + Número)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedTime}
                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-extrabold py-3.5 text-sm shadow-lg transition"
              >
                {selectedTime
                  ? `Confirmar Agendamento às ${selectedTime} • ${formatBRL(selectedService?.price || 0)}`
                  : 'Selecione um horário acima para continuar'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 flex justify-center">
          <BrandLogo size="sm" />
        </div>
      </div>
    </div>
  );
}