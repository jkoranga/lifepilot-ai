import { daysBetween } from '../../utils/recurrence';
import GaugeRing from '../shared/GaugeRing';
import { Badge } from '../shared/ui';

const MODULE_LABELS = {
  reminders: 'Reminder',
  family: 'Family',
  maintenance: 'Maintenance',
  vehicles: 'Vehicle',
  health: 'Health',
  subscriptions: 'Subscription',
};

function dueLabel(dueDate, today = new Date()) {
  const diff = daysBetween(today, dueDate);
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return `In ${diff}d`;
}

const STATUS_TONE = {
  overdue: 'coral',
  today: 'coral',
  soon: 'amber',
  upcoming: 'signal',
  scheduled: 'signal',
};

export default function AgendaRow({ item, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3.5 py-3 px-1 hover:bg-hairline/20 rounded-xl transition-colors text-left"
    >
      <GaugeRing progress={item.progress} status={item.status} size={42} strokeWidth={3}>
        <span className="text-[9px] font-mono text-muted">{MODULE_LABELS[item.module]?.slice(0, 3).toUpperCase()}</span>
      </GaugeRing>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink truncate">{item.title}</p>
        <p className="text-xs text-muted truncate">{item.subtitle}</p>
      </div>
      <div className="text-right shrink-0">
        <Badge tone={STATUS_TONE[item.status] || 'default'}>{dueLabel(item.dueDate)}</Badge>
      </div>
    </button>
  );
}
