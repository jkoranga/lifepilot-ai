import { useState } from 'react';
import { Plus, Target, Trash2, Minus, PlusCircle } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { Card, Button, Input, Select, Modal, EmptyState, IconButton } from '../shared/ui';

const CATEGORIES = ['Fitness', 'Learning', 'Savings', 'Business'];
const CATEGORY_TONE = {
  Fitness: 'text-coral',
  Learning: 'text-signal',
  Savings: 'text-amber',
  Business: 'text-signal',
};

const emptyForm = { title: '', category: 'Fitness', progress: 0 };

export default function GoalsPage() {
  const { goals } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    await goals.add({ title: form.title, category: form.category, progress: Number(form.progress), target: 100 });
    setForm(emptyForm);
    setModalOpen(false);
  }

  async function adjustProgress(goal, delta) {
    const next = Math.min(100, Math.max(0, (goal.progress || 0) + delta));
    await goals.update(goal.id, { progress: next });
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Goals</h1>
          <p className="text-muted text-sm mt-1">Fitness, learning, savings, and business targets.</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5">
          <Plus size={15} /> Add goal
        </Button>
      </div>

      {goals.items.length === 0 ? (
        <Card>
          <EmptyState icon={Target} title="No goals set" description="Set a personal goal and track weekly progress." action={<Button onClick={() => setModalOpen(true)} size="sm">Add a goal</Button>} />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {goals.items.map((g) => (
            <Card key={g.id}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-medium text-ink">{g.title}</p>
                  <p className={`text-xs font-mono mt-0.5 ${CATEGORY_TONE[g.category] || 'text-muted'}`}>{g.category}</p>
                </div>
                <IconButton onClick={() => goals.remove(g.id)}>
                  <Trash2 size={15} />
                </IconButton>
              </div>
              <div className="h-2 bg-hairline rounded-full overflow-hidden mb-2">
                <div className="h-full bg-signal rounded-full transition-all" style={{ width: `${g.progress}%` }} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted font-mono">{g.progress}% complete</span>
                <div className="flex items-center gap-1">
                  <IconButton onClick={() => adjustProgress(g, -5)}><Minus size={13} /></IconButton>
                  <IconButton onClick={() => adjustProgress(g, 5)}><PlusCircle size={13} /></IconButton>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New goal"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSubmit}>Save goal</Button></>}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <Input label="Goal" placeholder="e.g. Run 5K under 25 min" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Input label="Starting progress (%)" type="number" min="0" max="100" value={form.progress} onChange={(e) => setForm({ ...form, progress: e.target.value })} />
        </form>
      </Modal>
    </div>
  );
}
