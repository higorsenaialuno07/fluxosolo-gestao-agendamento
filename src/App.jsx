import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import AuthScreen from './components/AuthScreen';
import Layout from './components/Layout';
import DashboardView from './components/DashboardView';
import AgendaView from './components/AgendaView';
import PublicBookingView from './components/PublicBookingView';
import PosView from './components/PosView';
import ClientsView from './components/ClientsView';
import InventoryView from './components/InventoryView';
import FinanceView from './components/FinanceView';
import SettingsView from './components/SettingsView';
import SkillsView from './components/SkillsView';

function MainRouter() {
  const { user, activeTab, publicBookingMode } = useStore();

  if (publicBookingMode) {
    return <PublicBookingView />;
  }

  if (!user) {
    return <AuthScreen />;
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'agenda':
        return <AgendaView />;
      case 'pdv':
        return <PosView />;
      case 'clientes':
        return <ClientsView />;
      case 'estoque':
        return <InventoryView />;
      case 'financeiro':
        return <FinanceView />;
      case 'config':
        return <SettingsView />;
      case 'skills':
        return <SkillsView />;
      default:
        return <DashboardView />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
}

export default function App() {
  return (
    <StoreProvider>
      <MainRouter />
    </StoreProvider>
  );
}
