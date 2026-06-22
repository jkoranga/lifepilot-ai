import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { useFirestoreCollection } from '../lib/useFirestoreCollection';
import { getSeedData } from '../utils/seedData';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { user, demoMode } = useAuth();

  // Real Firestore-backed collections (no-ops gracefully when not authed)
  const reminders = useFirestoreCollection('reminders');
  const familyMembers = useFirestoreCollection('familyMembers');
  const maintenanceItems = useFirestoreCollection('maintenanceItems');
  const vehicles = useFirestoreCollection('vehicles');
  const healthRecords = useFirestoreCollection('healthRecords');
  const subscriptions = useFirestoreCollection('subscriptions');
  const goals = useFirestoreCollection('goals');

  // Demo-mode local state (mutable seed data) so the whole app is fully
  // interactive without Firebase credentials configured.
  const [demoData, setDemoData] = useState(() => getSeedData());

  const makeDemoApi = useCallback(
    (key) => ({
      items: demoData[key] || [],
      loading: false,
      error: null,
      add: async (data) => {
        const id = `${key}-${Date.now()}`;
        setDemoData((prev) => ({ ...prev, [key]: [{ id, ...data }, ...prev[key]] }));
        return { id };
      },
      update: async (id, data) => {
        setDemoData((prev) => ({
          ...prev,
          [key]: prev[key].map((it) => (it.id === id ? { ...it, ...data } : it)),
        }));
      },
      remove: async (id) => {
        setDemoData((prev) => ({ ...prev, [key]: prev[key].filter((it) => it.id !== id) }));
      },
    }),
    [demoData]
  );

  const data = useMemo(() => {
    if (demoMode || !user) {
      return {
        reminders: makeDemoApi('reminders'),
        familyMembers: makeDemoApi('familyMembers'),
        maintenanceItems: makeDemoApi('maintenanceItems'),
        vehicles: makeDemoApi('vehicles'),
        healthRecords: makeDemoApi('healthRecords'),
        subscriptions: makeDemoApi('subscriptions'),
        goals: makeDemoApi('goals'),
      };
    }
    return { reminders, familyMembers, maintenanceItems, vehicles, healthRecords, subscriptions, goals };
  }, [demoMode, user, makeDemoApi, reminders, familyMembers, maintenanceItems, vehicles, healthRecords, subscriptions, goals]);

  return <AppDataContext.Provider value={data}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
