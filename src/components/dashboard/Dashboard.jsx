import { useMemo, useState } from 'react';
import { Cake, Wrench, Target } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppData } from '../../contexts/AppDataContext';
import { useUnifiedAgenda } from '../../hooks/useUnifiedAgenda';
import { daysBetween } from '../../utils/recurrence';
import { Card, EmptyState } from '../shared/ui';
import StatusStrip from './StatusStrip';
import AgendaRow from './AgendaRow';
import AIAssistantBar from './AIAssistantBar';
import ItemDetailModal from '../shared/ItemDetailModal';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { user } = useAuth();
  const { goals } = useAppData();
  const agenda = useUnifiedAgenda();
  const [selected, setSelected] = useState(null);
  const today = new Date();

  const { overdue, dueToday, dueWeek, upcoming } = useMemo(() => {
    const overdue = agenda.filter((i) => i.status === 'overdue');
    const dueToday = agenda.filter((i) => i.status === 'today');
    const dueWeek = agenda.filter((i) => i.status === 'soon');
    const upcoming = agenda.filter((i) => !['overdue', 'today'].includes(i.status)).slice(0, 8);
    return { overdue, dueToday, dueWeek, upcoming };
  }, [agenda]);

  const birthdays = agenda.filter((i) => i.module === 'family' && daysBetween(today, i.dueDate) <= 30 && daysBetween(today, i.dueDate) >= 0);
  const maintenanceDue = agenda.filter((i) => i.module === 'maintenance').slice(0, 4);

  const firstName = (user?.displayName || 'Pilot').split(' ')[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-in">
      <div>
        <p className="text-muted text-sm font-mono">{today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl mt-1">{greeting()}, {firstName}</h1>
      </div>

      <StatusStrip overdueCount={overdue.length} dueTodayCount={dueToday.length} dueSoonCount={dueWeek.length} />

      <AIAssistantBar />

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display font-semibold text-base">Today's agenda</h3>
              <span className="text-xs text-muted font-mono">{overdue.length + dueToday.length} items</span>
            </div>
            {overdue.length + dueToday.length === 0 ? (
              <EmptyState title="Nothing urgent today" description="Everything that needs attention right now is clear." />
            ) : (
              <div className="divide-y divide-hairline/60 -mx-1">
                {[...overdue, ...dueToday].map((item) => (
                  <AgendaRow key={item.id} item={item} onClick={() => setSelected(item)} />
                ))}
              </div>
            )}
          </Card>

          <Card>
            <h3 className="font-display font-semibold text-base mb-1">Upcoming</h3>
            {upcoming.length === 0 ? (
              <EmptyState title="Nothing scheduled" description="Add reminders to see them here." />
            ) : (
              <div className="divide-y divide-hairline/60 -mx-1">
                {upcoming.map((item) => (
                  <AgendaRow key={item.id} item={item} onClick={() => setSelected(item)} />
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Cake size={15} className="text-signal" />
              <h3 className="font-display font-medium text-sm">Birthdays this month</h3>
            </div>
            {birthdays.length === 0 ? (
              <p className="text-xs text-muted">No birthdays in the next 30 days.</p>
            ) : (
              <div className="space-y-2.5">
                {birthdays.map((b) => (
                  <div key={b.id} className="flex items-center justify-between text-sm">
                    <span className="text-ink">{b.title.replace("'s birthday", '')}</span>
                    <span className="text-xs text-muted font-mono">{daysBetween(today, b.dueDate)}d</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Wrench size={15} className="text-amber" />
              <h3 className="font-display font-medium text-sm">Maintenance due</h3>
            </div>
            {maintenanceDue.length === 0 ? (
              <p className="text-xs text-muted">No maintenance items tracked yet.</p>
            ) : (
              <div className="space-y-2.5">
                {maintenanceDue.map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-sm">
                    <span className="text-ink truncate">{m.title}</span>
                    <span className="text-xs text-muted font-mono shrink-0 ml-2">{daysBetween(today, m.dueDate)}d</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Target size={15} className="text-signal" />
              <h3 className="font-display font-medium text-sm">Goal progress</h3>
            </div>
            <div className="space-y-3">
              {goals.items.slice(0, 3).map((g) => (
                <div key={g.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-ink">{g.title}</span>
                    <span className="text-muted font-mono">{g.progress}%</span>
                  </div>
                  <div className="h-1.5 bg-hairline rounded-full overflow-hidden">
                    <div className="h-full bg-signal rounded-full transition-all" style={{ width: `${g.progress}%` }} />
                  </div>
                </div>
              ))}
              {goals.items.length === 0 && <p className="text-xs text-muted">No goals set yet.</p>}
            </div>
          </Card>
        </div>
      </div>

      <ItemDetailModal item={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
