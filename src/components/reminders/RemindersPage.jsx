import { useState, useMemo } from 'react';
import { Plus, Bell, Trash2 } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { computeNextDue, getUrgencyStatus, computeGaugeProgress, daysBetween, RECURRENCE_TYPE_LABELS, formatISO } from '../../utils/recurrence';
import { Card, Button, Input, Select, Modal, EmptyState, Badge, IconButton } from '../shared/ui';
import GaugeRing from '../shared/GaugeRing';

const MODULE_OPTIONS = [
  { value: 'bill', label: 'Bill / payment' },
  { value: 'reminder', label: 'General reminder' },
];

const RECURRENCE_OPTIONS = ['once', 'daily', 'weekly', 'monthly', 'yearly', 'custom_days'];

const STATUS_TONE = { overdue: 'coral', today: 'coral', soon: 'amber', upcoming: 'signal', scheduled: 'signal' };

const emptyForm = {
  title: '',
  module: 'bill',
  recurrenceType: 'yearly',
  intervalDays: 30,
  anchorDate: formatISO(new Date()),
  notes: '',
};

export default function RemindersPage() {
  const { reminders } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const today = new Date();

  const enriched = useMemo(() => {
    return reminders.items
      .map((r) => {
        const schedule = { type: r.recurrenceType, anchorDate: r.anchorDate, intervalDays: r.intervalDays };
        const due = computeNextDue(schedule, today);
        return { ...r, dueDate: due, status: getUrgencyStatus(due, today), progress: computeGaugeProgress(schedule, today) };
      })
      .sort((a, b) => daysBetween(today, a.dueDate) - daysBetween(today, b.dueDate));
  }, [reminders.items]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.anchorDate) return;
    await reminders.add({
      title: form.title,
      module: form.module,
      recurrenceType: form.recurrenceType,
      intervalDays: form.recurrenceType === 'custom_days' ? Number(form.intervalDays) : null,
      anchorDate: form.anchorDate,
      notes: form.notes,
    });
    setForm(emptyForm);
    setModalOpen(false);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Reminders</h1>
          <p className="text-muted text-sm mt-1">Bills, renewals, payments, and one-off tasks.</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5">
          <Plus size={15} /> Add
        </Button>
      </div>

      {enriched.length === 0 ? (
        <Card>
          <EmptyState
            icon={Bell}
            title="No reminders yet"
            description="Add a bill, renewal, or task — LifePilot will track when it's due."
            action={<Button onClick={() => setModalOpen(true)} size="sm">Add your first reminder</Button>}
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {enriched.map((r) => (
            <Card key={r.id} className="flex items-center gap-3.5">
              <GaugeRing progress={r.progress} status={r.status} size={48} strokeWidth={3.5}>
                <span className="text-[10px] font-mono text-muted">{Math.abs(daysBetween(today, r.dueDate))}d</span>
              </GaugeRing>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{r.title}</p>
                <p className="text-xs text-muted">{RECURRENCE_TYPE_LABELS[r.recurrenceType]}</p>
                <Badge tone={STATUS_TONE[r.status]} className="mt-1.5">
                  {r.dueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </Badge>
              </div>
              <IconButton onClick={() => reminders.remove(r.id)}>
                <Trash2 size={15} />
              </IconButton>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New reminder"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Save reminder</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <Input label="Title" placeholder="e.g. LIC premium payment" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Select label="Category" value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })}>
            {MODULE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
          <Select label="Repeats" value={form.recurrenceType} onChange={(e) => setForm({ ...form, recurrenceType: e.target.value })}>
            {RECURRENCE_OPTIONS.map((o) => <option key={o} value={o}>{RECURRENCE_TYPE_LABELS[o]}</option>)}
          </Select>
          {form.recurrenceType === 'custom_days' && (
            <Input label="Every (days)" type="number" min="1" value={form.intervalDays} onChange={(e) => setForm({ ...form, intervalDays: e.target.value })} />
          )}
          <Input label={form.recurrenceType === 'once' ? 'Due date' : 'Start date'} type="date" value={form.anchorDate} onChange={(e) => setForm({ ...form, anchorDate: e.target.value })} required />
          <Input label="Notes (optional)" placeholder="Policy number, account, etc." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </form>
      </Modal>
    </div>
  );
}
