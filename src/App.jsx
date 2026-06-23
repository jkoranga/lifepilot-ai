import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppDataProvider } from './contexts/AppDataContext';
import LoginScreen from './components/auth/LoginScreen';
import { Sidebar, MobileNav } from './components/shared/Navigation';
import InstallPrompt from './components/shared/InstallPrompt';
import Dashboard from './components/dashboard/Dashboard';
import RemindersPage from './components/reminders/RemindersPage';
import MaintenancePage from './components/maintenance/MaintenancePage';
import VehiclesPage from './components/vehicles/VehiclesPage';
import FamilyPage from './components/family/FamilyPage';
import HealthPage from './components/health/HealthPage';
import SubscriptionsPage from './components/subscriptions/SubscriptionsPage';
import GoalsPage from './components/goals/GoalsPage';

import SettingsPage from './components/settings/SettingsPage';

function AppShell() {
  const [active, setActive] = useState('dashboard');

  const pages = {
    dashboard: <Dashboard />,
    reminders: <RemindersPage />,
    maintenance: <MaintenancePage />,
    vehicles: <VehiclesPage />,
    family: <FamilyPage />,
    health: <HealthPage />,
    subscriptions: <SubscriptionsPage />,
    goals: <GoalsPage />,
    settings: <SettingsPage />,
  };

  return (
    <div className="min-h-screen bg-base grid-texture flex">
      <Sidebar active={active} onChange={setActive} />
      <main className="flex-1 pb-20 md:pb-0">
        {pages[active] || pages.dashboard}
      </main>
      <MobileNav active={active} onChange={setActive} />
    </div>
  );
}

function Gate() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-signal/30 border-t-signal rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <LoginScreen />;

  return (
    <AppDataProvider>
      <AppShell />
    </AppDataProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
      <InstallPrompt />
    </AuthProvider>
  );
}
