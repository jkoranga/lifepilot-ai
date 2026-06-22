import { useState, useMemo } from 'react';
import { Plus, HeartPulse, Trash2, Check } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { computeNextDue, getUrgencyStatus, computeGaugeProgress, daysBetween, RECURRENCE_TYPE_LABELS, formatISO } from '../../utils/recurrence';
import { Card, Button, Input, Select, Modal, EmptyState, Badge, IconButton } from '../shared/ui';
import GaugeRing from '../shared/GaugeRing';

const PRESETS = [
  { type: 'Full body checkup', recurrenceType: 'yearly' },
  { type: 'Blood test', recurrenceType: 'custom_days', intervalDays: 180 },
  { type: 'Vitamin test', recurrenceType: 'custom_days', intervalDays: 180 },
  { type: 'Dental visit', recurrenceType: 'custom_days', intervalDays: 180 },
  { type: 'Eye checkup', recurrenceType: 'yearly' },
  { type: 'Vaccination', recurrenceType: 'yearly' },
];

const STATUS_TONE = { overdue: 'coral', today: 'coral', soon: 'amber', upcoming: 'signal', scheduled: 'signal' };
const RECURRENCE_OPTIONS = ['yearly', 'custom_days', 'monthly'];

const emptyForm = { type: '', recurrenceType: 'yearly', intervalDays: 180, anchorDate: formatISO(new Date()) };

export default function HealthPage() {
  const { healthRecords } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const today = new Date();

  const enriched = useMemo(() => {
    return healthRecords.items
      .map((h) => {
        const schedule = { type: h.recurrenceType, anchorDate: h.anchorDate, intervalDays: h.intervalDays };
        const due = computeNextDue(schedule, today);
        return { ...h, dueDate: due, status: getUrgencyStatus(due, today), progress: computeGaugeProgress(schedule, today) };
      })
      .sort((a, b) => daysBetween(today, a.dueDate) - daysBetween(today, b.dueDate));
  }, [healthRecords.items]);

  function applyPreset(p) {
    setForm({ ...form, type: p.type, recurrenceType: p.recurrenceType, intervalDays: p.intervalDays || 180 });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.type.trim() || !form.anchorDate) return;
    await healthRecords.add({
      type: form.type,
      recurrenceType: form.recurrenceType,
      intervalDays: form.recurrenceType === 'custom_days' ? Number(form.intervalDays) : null,
      anchorDate: form.anchorDate,
    });
    setForm(emptyForm);
    setModalOpen(false);
  }

  async function markDone(item) {
    await healthRecords.update(item.id, { anchorDate: formatISO(new Date()) });
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Health</h1>
          <p className="text-muted text-sm mt-1">Checkups, tests, and vaccinations — with history.</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5">
          <Plus size={15} /> Add
        </Button>
      </div>

      {enriched.length === 0 ? (
        <Card>
          <EmptyState icon={HeartPulse} title="No health records yet" description="Track checkups, blood tests, and visits so nothing slips." action={<Button onClick={() => setModalOpen(true)} size="sm">Add a record</Button>} />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {enriched.map((h) => (
            <Card key={h.id} className="flex items-center gap-3.5">
              <GaugeRing progress={h.progress} status={h.status} size={48} strokeWidth={3.5}>
                <span className="text-[10px] font-mono text-muted">{Math.abs(daysBetween(today, h.dueDate))}d</span>
              </GaugeRing>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{h.type}</p>
                <p className="text-xs text-muted">{RECURRENCE_TYPE_LABELS[h.recurrenceType]}{h.intervalDays ? ` · ${h.intervalDays}d` : ''}</p>
                <Badge tone={STATUS_TONE[h.status]} className="mt-1.5">
                  {h.dueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </Badge>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                <IconButton onClick={() => markDone(h)} title="Mark as done today">
                  <Check size={15} className="text-signal" />
                </IconButton>
                <IconButton onClick={() => healthRecords.remove(h.id)}>
                  <Trash2 size={15} />
                </IconButton>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New health record"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSubmit}>Save</Button></>}
      >
        <div className="flex flex-wrap gap-1.5 mb-4">
          {PRESETS.map((p) => (
            <button key={p.type} onClick={() => applyPreset(p)} className="text-xs text-muted hover:text-signal bg-base/60 hover:bg-base border border-hairline rounded-full px-2.5 py-1 transition-colors">
              {p.type}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <Input label="Checkup type" placeholder="e.g. Dental visit" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} required />
          <Select label="Repeats" value={form.recurrenceType} onChange={(e) => setForm({ ...form, recurrenceType: e.target.value })}>
            {RECURRENCE_OPTIONS.map((o) => <option key={o} value={o}>{RECURRENCE_TYPE_LABELS[o]}</option>)}
          </Select>
          {form.recurrenceType === 'custom_days' && (
            <Input label="Every (days)" type="number" min="1" value={form.intervalDays} onChange={(e) => setForm({ ...form, intervalDays: e.target.value })} />
          )}
          <Input label="Last done date" type="date" value={form.anchorDate} onChange={(e) => setForm({ ...form, anchorDate: e.target.value })} required />
        </form>
      </Modal>
    </div>
  );
}
