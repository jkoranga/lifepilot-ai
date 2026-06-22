import { AlertTriangle, Clock, CalendarCheck } from 'lucide-react';

export default function StatusStrip({ overdueCount, dueTodayCount, dueSoonCount }) {
  const stats = [
    { label: 'Overdue', value: overdueCount, icon: AlertTriangle, tone: 'coral' },
    { label: 'Due today', value: dueTodayCount, icon: Clock, tone: 'amber' },
    { label: 'Due this week', value: dueSoonCount, icon: CalendarCheck, tone: 'signal' },
  ];

  const toneClasses = {
    coral: { bg: 'bg-coral/10', border: 'border-coral/25', text: 'text-coral' },
    amber: { bg: 'bg-amber/10', border: 'border-amber/25', text: 'text-amber' },
    signal: { bg: 'bg-signal/10', border: 'border-signal/25', text: 'text-signal' },
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map(({ label, value, icon: Icon, tone }) => {
        const t = toneClasses[tone];
        return (
          <div key={label} className={`rounded-2xl border ${t.border} ${t.bg} px-4 py-3.5`}>
            <div className="flex items-center justify-between mb-2">
              <Icon size={16} className={t.text} />
              <span className={`font-mono text-2xl font-semibold ${t.text}`}>{value}</span>
            </div>
            <p className="text-xs text-muted">{label}</p>
          </div>
        );
      })}
    </div>
  );
}
