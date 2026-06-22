import { useState, useMemo } from 'react';
import { Plus, Car, Trash2, Gauge } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { computeNextDue, getUrgencyStatus, computeGaugeProgress, daysBetween, toDate, formatISO } from '../../utils/recurrence';
import { Card, Button, Input, Modal, EmptyState, Badge, IconButton } from '../shared/ui';
import GaugeRing from '../shared/GaugeRing';

const STATUS_TONE = { overdue: 'coral', today: 'coral', soon: 'amber', upcoming: 'signal', scheduled: 'signal' };

const emptyForm = {
  name: '', regNumber: '', insuranceDue: '', pucDue: '',
  lastServiceDate: formatISO(new Date()), serviceIntervalDays: 180,
  serviceIntervalKm: 10000, lastServiceKm: '', currentOdometer: '',
};

function VehicleStat({ label, dueDate, today }) {
  if (!dueDate) return null;
  const due = toDate(dueDate);
  const status = getUrgencyStatus(due, today);
  const diff = daysBetween(today, due);
  return (
    <div className="flex items-center justify-between py-2 border-b border-hairline/60 last:border-0">
      <span className="text-xs text-muted">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono text-ink">{due.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
        <Badge tone={STATUS_TONE[status]}>{diff < 0 ? `${Math.abs(diff)}d overdue` : `${diff}d`}</Badge>
      </div>
    </div>
  );
}

export default function VehiclesPage() {
  const { vehicles } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const today = new Date();

  const enriched = useMemo(() => {
    return vehicles.items.map((v) => {
      const serviceSchedule = { type: 'custom_days', anchorDate: v.lastServiceDate, intervalDays: v.serviceIntervalDays };
      const serviceDue = v.lastServiceDate ? computeNextDue(serviceSchedule, today) : null;
      const kmRemaining = v.serviceIntervalKm && v.lastServiceKm != null && v.currentOdometer != null
        ? (v.lastServiceKm + v.serviceIntervalKm) - v.currentOdometer
        : null;
      return {
        ...v,
        serviceDue,
        serviceStatus: serviceDue ? getUrgencyStatus(serviceDue, today) : 'none',
        progress: v.lastServiceDate ? computeGaugeProgress(serviceSchedule, today) : 0,
        kmRemaining,
      };
    });
  }, [vehicles.items]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    await vehicles.add({
      name: form.name,
      regNumber: form.regNumber,
      insuranceDue: form.insuranceDue || null,
      pucDue: form.pucDue || null,
      lastServiceDate: form.lastServiceDate || null,
      serviceIntervalDays: Number(form.serviceIntervalDays) || null,
      serviceIntervalKm: Number(form.serviceIntervalKm) || null,
      lastServiceKm: form.lastServiceKm ? Number(form.lastServiceKm) : null,
      currentOdometer: form.currentOdometer ? Number(form.currentOdometer) : null,
    });
    setForm(emptyForm);
    setModalOpen(false);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Vehicles</h1>
          <p className="text-muted text-sm mt-1">Insurance, PUC, and service schedules.</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5">
          <Plus size={15} /> Add vehicle
        </Button>
      </div>

      {enriched.length === 0 ? (
        <Card>
          <EmptyState icon={Car} title="No vehicles yet" description="Add a car or bike to start tracking renewals and service." action={<Button onClick={() => setModalOpen(true)} size="sm">Add a vehicle</Button>} />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {enriched.map((v) => (
            <Card key={v.id}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <GaugeRing progress={v.progress} status={v.serviceStatus} size={44} strokeWidth={3.5}>
                    <Car size={16} className="text-muted" />
                  </GaugeRing>
                  <div>
                    <p className="text-sm font-medium text-ink">{v.name}</p>
                    <p className="text-xs text-muted font-mono">{v.regNumber}</p>
                  </div>
                </div>
                <IconButton onClick={() => vehicles.remove(v.id)}>
                  <Trash2 size={15} />
                </IconButton>
              </div>
              <div>
                <VehicleStat label="Insurance" dueDate={v.insuranceDue} today={today} />
                <VehicleStat label="PUC" dueDate={v.pucDue} today={today} />
                <VehicleStat label="Service due (by date)" dueDate={v.serviceDue} today={today} />
                {v.kmRemaining != null && (
                  <div className="flex items-center justify-between py-2">
                    <span className="text-xs text-muted flex items-center gap-1.5"><Gauge size={13} /> Service due (by km)</span>
                    <span className={`text-xs font-mono ${v.kmRemaining < 0 ? 'text-coral' : v.kmRemaining < 1000 ? 'text-amber' : 'text-ink'}`}>
                      {v.kmRemaining < 0 ? `${Math.abs(v.kmRemaining)} km overdue` : `${v.kmRemaining} km left`}
                    </span>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add vehicle"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSubmit}>Save vehicle</Button></>}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <Input label="Vehicle name" placeholder="e.g. Honda City" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Registration number" placeholder="UK 07 AB 4521" value={form.regNumber} onChange={(e) => setForm({ ...form, regNumber: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Insurance renewal" type="date" value={form.insuranceDue} onChange={(e) => setForm({ ...form, insuranceDue: e.target.value })} />
            <Input label="PUC renewal" type="date" value={form.pucDue} onChange={(e) => setForm({ ...form, pucDue: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Last service date" type="date" value={form.lastServiceDate} onChange={(e) => setForm({ ...form, lastServiceDate: e.target.value })} />
            <Input label="Service every (days)" type="number" value={form.serviceIntervalDays} onChange={(e) => setForm({ ...form, serviceIntervalDays: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Service every (km)" type="number" value={form.serviceIntervalKm} onChange={(e) => setForm({ ...form, serviceIntervalKm: e.target.value })} />
            <Input label="Last service (km)" type="number" value={form.lastServiceKm} onChange={(e) => setForm({ ...form, lastServiceKm: e.target.value })} />
            <Input label="Current odometer" type="number" value={form.currentOdometer} onChange={(e) => setForm({ ...form, currentOdometer: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
