import { Modal, Badge } from './ui';
import { URGENCY_LABELS, daysBetween } from '../../utils/recurrence';

const STATUS_TONE = {
  overdue: 'coral',
  today: 'coral',
  soon: 'amber',
  upcoming: 'signal',
  scheduled: 'signal',
};

export default function ItemDetailModal({ item, onClose }) {
  if (!item) return null;
  const today = new Date();
  const diff = daysBetween(today, item.dueDate);

  return (
    <Modal open={!!item} onClose={onClose} title={item.title}>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge tone={STATUS_TONE[item.status] || 'default'}>{URGENCY_LABELS[item.status]}</Badge>
          <span className="text-xs text-muted font-mono">
            {item.dueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>
        <div>
          <p className="text-xs text-muted mb-1">Category</p>
          <p className="text-sm text-ink">{item.subtitle}</p>
        </div>
        <div>
          <p className="text-xs text-muted mb-1">Days {diff < 0 ? 'overdue' : 'remaining'}</p>
          <p className="text-2xl font-mono font-semibold text-ink">{Math.abs(diff)}</p>
        </div>
        {item.raw?.notes && (
          <div>
            <p className="text-xs text-muted mb-1">Notes</p>
            <p className="text-sm text-ink">{item.raw.notes}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
