import { useState, useMemo } from 'react';
import { Plus, CreditCard, Trash2 } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { getUrgencyStatus, daysBetween, toDate, formatISO } from '../../utils/recurrence';
import { Card, Button, Input, Modal, EmptyState, Badge, IconButton } from '../shared/ui';

const STATUS_TONE = { overdue: 'coral', today: 'coral', soon: 'amber', upcoming: 'signal', scheduled: 'signal' };

const emptyForm = { name: '', cost: '', renewalDate: formatISO(new Date()), autoRenew: true };

export default function SubscriptionsPage() {
  const { subscriptions } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const today = new Date();

  const enriched = useMemo(() => {
    return subscriptions.items
      .map((s) => {
        const due = toDate(s.renewalDate);
        return { ...s, dueDate: due, status: getUrgencyStatus(due, today) };
      })
      .sort((a, b) => daysBetween(today, a.dueDate) - daysBetween(today, b.dueDate));
  }, [subscriptions.items]);

  const monthlyTotal = useMemo(() => subscriptions.items.reduce((sum, s) => sum + (Number(s.cost) || 0), 0), [subscriptions.items]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || form.cost === '' || !form.renewalDate) return;
    await subscriptions.add({
      name: form.name,
      cost: Number(form.cost),
      renewalDate: form.renewalDate,
      autoRenew: form.autoRenew,
    });
    setForm(emptyForm);
    setModalOpen(false);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Subscriptions</h1>
          <p className="text-muted text-sm mt-1">Every recurring charge in one place.</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5">
          <Plus size={15} /> Add
        </Button>
      </div>

      <Card className="flex items-center justify-between bg-signal/5 border-signal/20">
        <div>
          <p className="text-xs text-muted">Monthly total</p>
          <p className="font-display font-bold text-2xl text-signal mt-0.5">₹{monthlyTotal.toLocaleString('en-IN')}</p>
        </div>
        <p className="text-xs text-muted">{subscriptions.items.length} active subscriptions</p>
      </Card>

      {enriched.length === 0 ? (
        <Card>
          <EmptyState icon={CreditCard} title="No subscriptions tracked" description="Add Netflix, hosting, domains, mobile plans — anything recurring." action={<Button onClick={() => setModalOpen(true)} size="sm">Add a subscription</Button>} />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {enriched.map((s) => (
            <Card key={s.id} className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-hairline/50 flex items-center justify-center shrink-0">
                <CreditCard size={17} className="text-muted" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{s.name}</p>
                <p className="text-xs text-muted font-mono">₹{Number(s.cost).toLocaleString('en-IN')}/mo{s.autoRenew ? ' · auto-renew' : ''}</p>
                <Badge tone={STATUS_TONE[s.status]} className="mt-1.5">
                  Renews {s.dueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </Badge>
              </div>
              <IconButton onClick={() => subscriptions.remove(s.id)}>
                <Trash2 size={15} />
              </IconButton>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New subscription"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSubmit}>Save</Button></>}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <Input label="Name" placeholder="e.g. Netflix" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Monthly cost (₹)" type="number" min="0" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} required />
          <Input label="Next renewal date" type="date" value={form.renewalDate} onChange={(e) => setForm({ ...form, renewalDate: e.target.value })} required />
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={form.autoRenew} onChange={(e) => setForm({ ...form, autoRenew: e.target.checked })} className="rounded accent-signal" />
            Auto-renews
          </label>
        </form>
      </Modal>
    </div>
  );
}
