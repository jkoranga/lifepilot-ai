import {
  Radar, LayoutGrid, Bell, Wrench, Car, Users, HeartPulse, CreditCard, Target, Settings, LogOut,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'vehicles', label: 'Vehicles', icon: Car },
  { id: 'family', label: 'Family', icon: Users },
  { id: 'health', label: 'Health', icon: HeartPulse },
  { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'settings', label: 'Notifications', icon: Settings },
];

export function Sidebar({ active, onChange }) {
  const { user, logout } = useAuth();

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-hairline bg-panel/50 h-screen sticky top-0">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="w-8 h-8 rounded-lg bg-signal/10 border border-signal/30 flex items-center justify-center">
          <Radar size={16} className="text-signal" />
        </div>
        <span className="font-display font-semibold text-base tracking-tight">LifePilot</span>
      </div>

      <nav className="flex-1 px-3 space-y-0.5 mt-2 overflow-y-auto scrollbar-none">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? 'bg-signal/10 text-signal border border-signal/20'
                  : 'text-muted hover:text-ink hover:bg-hairline/40 border border-transparent'
              }`}
            >
              <Icon size={17} strokeWidth={isActive ? 2.25 : 1.75} />
              {label}
            </button>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-hairline">
        <div className="flex items-center gap-2.5 px-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-signal/15 flex items-center justify-center text-xs font-semibold text-signal font-mono">
            {(user?.displayName || user?.email || '?').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-ink truncate">{user?.displayName || 'Pilot'}</p>
            <p className="text-[11px] text-muted truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-muted hover:text-coral hover:bg-coral/10 transition-colors"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </aside>
  );
}

export function MobileNav({ active, onChange }) {
  const items = NAV_ITEMS.slice(0, 5);
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-panel/95 backdrop-blur border-t border-hairline flex items-center justify-around px-2 py-2 safe-bottom">
      {items.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${
              isActive ? 'text-signal' : 'text-muted'
            }`}
          >
            <Icon size={19} strokeWidth={isActive ? 2.25 : 1.75} />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export { NAV_ITEMS };
