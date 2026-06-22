import { useState, useMemo } from 'react';
import { Plus, Wrench, Trash2, Check } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { computeNextDue, getUrgencyStatus, computeGaugeProgress, daysBetween, formatISO } from '../../utils/recurrence';
import { Card, Button, Input, Modal, EmptyState, Badge, IconButton } from '../shared/ui';
import GaugeRing from '../shared/GaugeRing';

const PRESETS = [
  { name: 'Inverter battery water refill', category: 'Inverter', intervalDays: 45 },
  { name: 'Water purifier (RO) service', category: 'RO', intervalDays: 182 },
  { name: 'AC service', category: 'AC', intervalDays: 365 },
  { name: 'Refrigerator maintenance', category: 'Refrigerator', intervalDays: 365 },
  { name: 'Washing machine service', category: 'Washing machine', intervalDays: 180 },
  { name: 'Water tank cleaning', category: 'Tank', intervalDays: 180 },
  { name: 'Solar panel cleaning', category: 'Solar', intervalDays: 30 },
  { name: 'Generator maintenance', category: 'Generator', intervalDays: 90 },
  { name: 'Gas cylinder refill', category: 'Gas', intervalDays: 35 },
];

const STATUS_TONE = { overdue: 'coral', today: 'coral', soon: 'amber', upcoming: 'signal', scheduled: 'signal' };

const emptyForm = { name: '', category: '', intervalDays: 30, anchorDate: formatISO(new Date()) };

export default function MaintenancePage() {
  const { maintenanceItems } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const today = new Date();

  const enriched = useMemo(() => {
    return maintenanceItems.items
      .map((m) => {
        const schedule = { type: 'custom_days', anchorDate: m.anchorDate, intervalDays: m.intervalDays };
        const due = computeNextDue(schedule, today);
        return { ...m, dueDate: due, status: getUrgencyStatus(due, today), progress: computeGaugeProgress(schedule, today) };
      })
      .sort((a, b) => daysBetween(today, a.dueDate) - daysBetween(today, b.dueDate));
  }, [maintenanceItems.items]);

  function applyPreset(preset) {
    setForm({ ...form, name: preset.name, category: preset.category, intervalDays: preset.intervalDays });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.intervalDays || !form.anchorDate) return;
    await maintenanceItems.add({
      name: form.name,
      category: form.category,
      recurrenceType: 'custom_days',
      intervalDays: Number(form.intervalDays),
      anchorDate: form.anchorDate,
    });
    setForm(emptyForm);
    setModalOpen(false);
  }

  async function markServiced(item) {
    await maintenanceItems.update(item.id, { anchorDate: formatISO(new Date()) });
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Home maintenance</h1>
          <p className="text-muted text-sm mt-1">Service intervals for everything that keeps the house running.</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5">
          <Plus size={15} /> Add
        </Button>
      </div>

      {enriched.length === 0 ? (
        <Card>
          <EmptyState
            icon={Wrench}
            title="No maintenance items tracked"
            description="Add appliances and home systems to get automatic service reminders."
            action={<Button onClick={() => setModalOpen(true)} size="sm">Add an item</Button>}
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {enriched.map((m) => (
            <Card key={m.id} className="flex items-center gap-3.5">
              <GaugeRing progress={m.progress} status={m.status} size={48} strokeWidth={3.5}>
                <span className="text-[10px] font-mono text-muted">{Math.abs(daysBetween(today, m.dueDate))}d</span>
              </GaugeRing>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{m.name}</p>
                <p className="text-xs text-muted">Every {m.intervalDays} days · {m.category}</p>
                <Badge tone={STATUS_TONE[m.status]} className="mt-1.5">
                  {m.dueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </Badge>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                <IconButton onClick={() => markServiced(m)} title="Mark as done today">
                  <Check size={15} className="text-signal" />
                </IconButton>
                <IconButton onClick={() => maintenanceItems.remove(m.id)}>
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
        title="New maintenance item"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Save item</Button>
          </>
        }
      >
        <div className="flex flex-wrap gap-1.5 mb-4">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => applyPreset(p)}
              className="text-xs text-muted hover:text-signal bg-base/60 hover:bg-base border border-hairline rounded-full px-2.5 py-1 transition-colors"
            >
              {p.category}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <Input label="Item name" placeholder="e.g. AC service" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Category" placeholder="e.g. AC" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <Input label="Service interval (days)" type="number" min="1" value={form.intervalDays} onChange={(e) => setForm({ ...form, intervalDays: e.target.value })} required />
          <Input label="Last service date" type="date" value={form.anchorDate} onChange={(e) => setForm({ ...form, anchorDate: e.target.value })} required />
        </form>
      </Modal>
    </div>
  );
}
