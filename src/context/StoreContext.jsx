import React, { createContext, useContext, useEffect, useState } from 'react';
import { createInitialDatabase, getTodayISO, NICHE_PRESETS } from '../data/seedData';

const STORAGE_KEY = 'fluxosolo_react_db_v2';
const USER_KEY = 'fluxosolo_react_user_v2';
const THEME_KEY = 'fluxosolo_react_theme_v2';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : createInitialDatabase();
    } catch {
      return createInitialDatabase();
    }
  });

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem(THEME_KEY) === 'dark';
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [publicBookingMode, setPublicBookingMode] = useState(false);
  const [posPrefill, setPosPrefill] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }, [db]);

  useEffect(() => {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  }, [user]);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [darkMode]);

  const notify = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3600);
  };

  const login = (userData) => {
    setUser(userData);
    notify(`Bem-vindo de volta, ${userData.name.split(' ')[0]}!`);
  };

  const logout = () => {
    setUser(null);
    setPublicBookingMode(false);
  };

  const resetDemoDatabase = () => {
    const fresh = createInitialDatabase();
    setDb(fresh);
    notify('Banco de dados de demonstração restaurado!');
  };

  const switchNiche = (nicheKey) => {
    const preset = NICHE_PRESETS[nicheKey];
    if (!preset) return;
    const allServiceIds = preset.services.map((s) => s.id);
    setDb((prev) => ({
      ...prev,
      business: {
        ...prev.business,
        niche: nicheKey,
        name: preset.businessName,
        slug: preset.slug,
      },
      services: preset.services,
      products: preset.products,
      professionals: prev.professionals.map((p, idx) => ({
        ...p,
        skills: idx === 0 ? allServiceIds : allServiceIds.slice(0, Math.max(1, allServiceIds.length - 1)),
      })),
    }));
    notify(`Segmento alterado para: ${preset.label}`);
  };

  const toggleProfessionalSkill = (proId, serviceId) => {
    setDb((prev) => ({
      ...prev,
      professionals: prev.professionals.map((pro) => {
        if (pro.id !== proId) return pro;
        const currentSkills = pro.skills || [];
        const hasSkill = currentSkills.includes(serviceId);
        const updatedSkills = hasSkill
          ? currentSkills.filter((id) => id !== serviceId)
          : [...currentSkills, serviceId];
        return { ...pro, skills: updatedSkills };
      }),
    }));
    notify('Matriz de skills atualizada!');
  };

  const addProfessional = (proData) => {
    const initials = proData.name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    const newPro = {
      id: `pro-${Date.now()}`,
      avatar: initials || 'PR',
      color: proData.color || '#2563EB',
      level: proData.level || 'Especialista',
      tags: proData.tags || [],
      skills: proData.skills || [],
      ...proData,
    };

    setDb((prev) => ({
      ...prev,
      professionals: [...prev.professionals, newPro],
    }));
    notify(`Profissional ${newPro.name} adicionado à equipe!`);
  };

  const addAppointment = (aptData) => {
    const newApt = {
      id: `apt-${Date.now()}`,
      status: 'Confirmado',
      origin: 'Painel',
      notes: '',
      ...aptData,
    };

    setDb((prev) => {
      let updatedClients = [...prev.clients];
      let clientId = newApt.clientId;

      if (!clientId && newApt.clientName) {
        const existing = updatedClients.find(
          (c) =>
            c.phone.replace(/\D/g, '') === (newApt.clientPhone || '').replace(/\D/g, '') ||
            c.name.toLowerCase() === newApt.clientName.toLowerCase()
        );
        if (existing) {
          clientId = existing.id;
        } else {
          clientId = `cli-${Date.now()}`;
          updatedClients.unshift({
            id: clientId,
            name: newApt.clientName,
            phone: newApt.clientPhone || '(32) 99999-0000',
            email: '',
            birthday: '1995-06-15',
            lastVisit: newApt.date,
            totalSpent: 0,
            visitsCount: 0,
            loyaltyStamps: 0,
            notes: 'Cadastrado automaticamente via agendamento.',
          });
        }
      }

      return {
        ...prev,
        clients: updatedClients,
        appointments: [{ ...newApt, clientId }, ...prev.appointments],
      };
    });

    notify('Agendamento registrado na agenda!');
    return newApt;
  };

  const updateAppointmentStatus = (id, status) => {
    setDb((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
    notify(`Status atualizado para: ${status}`);
  };

  const sendAppointmentToPOS = (appointment) => {
    const selectedServices = db.services.filter((s) => appointment.serviceIds.includes(s.id));
    const items = selectedServices.map((s) => ({
      id: s.id,
      name: s.name,
      price: s.price,
      qty: 1,
      type: 'service',
      commission: s.commission || 45,
    }));

    setPosPrefill({
      appointmentId: appointment.id,
      clientId: appointment.clientId,
      clientName: appointment.clientName,
      professionalId: appointment.professionalId,
      items,
    });
    setActiveTab('pdv');
    notify('Itens do agendamento enviados para o Caixa (PDV)!');
  };

  const completeSale = ({ appointmentId, clientId, clientName, professionalId, items, discount, total, payments }) => {
    const today = getTodayISO();

    setDb((prev) => {
      const updatedProducts = prev.products.map((prod) => {
        const soldItem = items.find((i) => i.type === 'product' && i.id === prod.id);
        if (!soldItem) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - soldItem.qty) };
      });

      const updatedAppointments = appointmentId
        ? prev.appointments.map((a) => (a.id === appointmentId ? { ...a, status: 'Concluído' } : a))
        : prev.appointments;

      const serviceCount = items.filter((i) => i.type === 'service').reduce((acc, i) => acc + i.qty, 0);
      const updatedClients = prev.clients.map((c) => {
        if (c.id !== clientId && c.name.toLowerCase() !== (clientName || '').toLowerCase()) return c;
        const nextStamps = (c.loyaltyStamps + (serviceCount || 1)) % 10;
        return {
          ...c,
          lastVisit: today,
          totalSpent: Number((c.totalSpent + total).toFixed(2)),
          visitsCount: c.visitsCount + 1,
          loyaltyStamps: nextStamps === 0 && serviceCount > 0 ? 10 : nextStamps,
        };
      });

      const mainMethod =
        payments.length > 1 ? `Misto (${payments.map((p) => p.method).join(' + ')})` : payments[0]?.method || 'PIX';
      const hasServices = items.some((i) => i.type === 'service');
      const commissionTotal = items.reduce((acc, item) => {
        const rate = item.type === 'service' ? 0.45 : 0.1;
        return acc + item.price * item.qty * rate;
      }, 0);

      const newTrx = {
        id: `TRX-${Math.floor(1000 + Math.random() * 9000)}`,
        date: today,
        type: 'receita',
        category: hasServices ? 'Serviços' : 'Produtos',
        description: `Venda PDV — ${clientName || 'Cliente Balcão'} (${items.map((i) => i.name).join(', ')})`,
        amount: total,
        paymentMethod: mainMethod,
        professionalId: professionalId || prev.professionals[0]?.id,
        commissionAmount: Number(commissionTotal.toFixed(2)),
        status: 'Pago',
      };

      const newSale = {
        id: `VND-${Math.floor(1000 + Math.random() * 9000)}`,
        date: today,
        clientName: clientName || 'Cliente Balcão',
        items,
        discount,
        total,
        payments,
      };

      return {
        ...prev,
        products: updatedProducts,
        appointments: updatedAppointments,
        clients: updatedClients,
        transactions: [newTrx, ...prev.transactions],
        salesHistory: [newSale, ...prev.salesHistory],
      };
    });

    setPosPrefill(null);
    notify('Venda finalizada e registrada no financeiro!');
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        login,
        logout,
        db,
        setDb,
        darkMode,
        setDarkMode,
        activeTab,
        setActiveTab,
        publicBookingMode,
        setPublicBookingMode,
        posPrefill,
        setPosPrefill,
        notify,
        resetDemoDatabase,
        switchNiche,
        toggleProfessionalSkill,
        addProfessional,
        addAppointment,
        updateAppointmentStatus,
        sendAppointmentToPOS,
        completeSale,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 flex items-center gap-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-4 py-3 shadow-2xl border border-slate-700 animate-bounce">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);