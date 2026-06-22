import { useState, useMemo } from 'react';
import { Plus, Users, Trash2, MessageCircle, Copy, Check } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { computeNextDue, getUrgencyStatus, daysBetween } from '../../utils/recurrence';
import { generateWishOptions } from '../../utils/wishGenerator';
import { Card, Button, Input, Select, Modal, EmptyState, Badge, IconButton } from '../shared/ui';

const RELATIONS = ['Wife', 'Husband', 'Son', 'Daughter', 'Friend', 'Relative', 'Client'];
const STATUS_TONE = { overdue: 'coral', today: 'coral', soon: 'amber', upcoming: 'signal', scheduled: 'signal' };

const emptyForm = { name: '', relation: 'Friend', birthday: '', anniversary: '' };

export default function FamilyPage() {
  const { familyMembers } = useAppData();
  const [modalOpen, setModalOpen] = useState(false);
  const [wishTarget, setWishTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const today = new Date();

  const enriched = useMemo(() => {
    return familyMembers.items
      .map((f) => {
        const due = f.birthday ? computeNextDue({ type: 'yearly', anchorDate: f.birthday }, today) : null;
        return { ...f, nextBirthday: due, status: due ? getUrgencyStatus(due, today) : 'none' };
      })
      .sort((a, b) => {
        if (!a.nextBirthday) return 1;
        if (!b.nextBirthday) return -1;
        return daysBetween(today, a.nextBirthday) - daysBetween(today, b.nextBirthday);
      });
  }, [familyMembers.items]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    await familyMembers.add({
      name: form.name,
      relation: form.relation,
      birthday: form.birthday || null,
      anniversary: form.anniversary || null,
    });
    setForm(emptyForm);
    setModalOpen(false);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl">Family & relationships</h1>
          <p className="text-muted text-sm mt-1">Birthdays, anniversaries, and AI-suggested wishes.</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-1.5">
          <Plus size={15} /> Add person
        </Button>
      </div>

      {enriched.length === 0 ? (
        <Card>
          <EmptyState icon={Users} title="No one added yet" description="Add family, friends, relatives, or clients to track their special days." action={<Button onClick={() => setModalOpen(true)} size="sm">Add a person</Button>} />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {enriched.map((f) => (
            <Card key={f.id} className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-signal/15 flex items-center justify-center text-sm font-semibold text-signal font-mono shrink-0">
                {f.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink truncate">{f.name}</p>
                <p className="text-xs text-muted">{f.relation}</p>
                {f.nextBirthday && (
                  <Badge tone={STATUS_TONE[f.status]} className="mt-1.5">
                    Birthday in {daysBetween(today, f.nextBirthday)}d
                  </Badge>
                )}
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                <IconButton onClick={() => setWishTarget(f)} title="Generate wish">
                  <MessageCircle size={15} className="text-signal" />
                </IconButton>
                <IconButton onClick={() => familyMembers.remove(f.id)}>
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
        title="Add person"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={handleSubmit}>Save</Button></>}
      >
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <Input label="Name" placeholder="e.g. Priya" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Select label="Relation" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })}>
            {RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
          <Input label="Birthday" type="date" value={form.birthday} onChange={(e) => setForm({ ...form, birthday: e.target.value })} />
          <Input label="Anniversary (optional)" type="date" value={form.anniversary} onChange={(e) => setForm({ ...form, anniversary: e.target.value })} />
        </form>
      </Modal>

      <WishModal person={wishTarget} onClose={() => setWishTarget(null)} />
    </div>
  );
}

function WishModal({ person, onClose }) {
  const [copiedIdx, setCopiedIdx] = useState(null);
  if (!person) return null;
  const options = generateWishOptions(person, 'birthday');

  function copy(text, idx) {
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  }

  return (
    <Modal open={!!person} onClose={onClose} title={`Wish for ${person.name}`}>
      <div className="space-y-3">
        {options.map((text, idx) => (
          <div key={idx} className="bg-base border border-hairline rounded-xl p-3.5">
            <p className="text-sm text-ink mb-2.5">{text}</p>
            <Button size="sm" variant="secondary" onClick={() => copy(text, idx)} className="flex items-center gap-1.5">
              {copiedIdx === idx ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
            </Button>
          </div>
        ))}
      </div>
    </Modal>
  );
}
