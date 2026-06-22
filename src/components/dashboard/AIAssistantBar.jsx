import { useState } from 'react';
import { Sparkles, ArrowRight, Check } from 'lucide-react';
import { parseReminderText } from '../../utils/nlParser';
import { useAppData } from '../../contexts/AppDataContext';
import { RECURRENCE_TYPE_LABELS } from '../../utils/recurrence';
import { Button } from '../shared/ui';

const EXAMPLES = [
  'Remind me to refill inverter water every 45 days',
  "Remind me to wish Rahul on his birthday",
  'My RO service was completed today',
  'LIC premium due on 15 March',
];

export default function AIAssistantBar() {
  const [text, setText] = useState('');
  const [draft, setDraft] = useState(null);
  const [saved, setSaved] = useState(false);
  const { reminders, maintenanceItems } = useAppData();

  function handleParse(e) {
    e?.preventDefault();
    if (!text.trim()) return;
    const parsed = parseReminderText(text);
    setDraft(parsed);
    setSaved(false);
  }

  async function handleConfirm() {
    if (!draft) return;
    const isMaintenance = draft.module === 'maintenance';
    const targetCollection = isMaintenance ? maintenanceItems : reminders;
    const payload = isMaintenance
      ? {
          name: draft.title,
          category: draft.personName || 'General',
          recurrenceType: draft.recurrenceType === 'once' ? 'custom_days' : draft.recurrenceType,
          intervalDays: draft.intervalDays || 30,
          anchorDate: draft.anchorDate,
        }
      : {
          title: draft.title,
          module: draft.module,
          recurrenceType: draft.recurrenceType,
          intervalDays: draft.intervalDays,
          anchorDate: draft.anchorDate,
          personName: draft.personName,
        };
    await targetCollection.add(payload);
    setSaved(true);
    setTimeout(() => {
      setDraft(null);
      setText('');
      setSaved(false);
    }, 1200);
  }

  return (
    <div className="bg-panel border border-hairline rounded-2xl p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={15} className="text-signal" />
        <h3 className="font-display font-medium text-sm">Tell LifePilot what to remember</h3>
      </div>

      <form onSubmit={handleParse} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='e.g. "Remind me to refill inverter water every 45 days"'
          className="flex-1 bg-base border border-hairline rounded-xl px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:border-signal focus:ring-1 focus:ring-signal outline-none transition-colors"
        />
        <Button type="submit" className="flex items-center gap-1.5 shrink-0">
          Parse <ArrowRight size={14} />
        </Button>
      </form>

      {!draft && (
        <div className="flex flex-wrap gap-2 mt-3">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => setText(ex)}
              className="text-xs text-muted hover:text-signal bg-base/60 hover:bg-base border border-hairline rounded-full px-3 py-1.5 transition-colors"
            >
              {ex}
            </button>
          ))}
        </div>
      )}

      {draft && (
        <div className="mt-4 bg-base border border-signal/30 rounded-xl p-4 animate-fade-in">
          <p className="text-xs text-muted mb-3 font-mono uppercase tracking-wide">Parsed reminder</p>
          <div className="space-y-2 text-sm">
            <Row label="Title" value={draft.title} />
            <Row label="Category" value={draft.module} />
            <Row label="Repeats" value={RECURRENCE_TYPE_LABELS[draft.recurrenceType]} />
            {draft.intervalDays && <Row label="Every" value={`${draft.intervalDays} days`} />}
            <Row label="Start date" value={draft.anchorDate} />
            {draft.personName && <Row label="Person" value={draft.personName} />}
            {draft.loggedCompletion && <Row label="Note" value="Marked as completed today" />}
          </div>
          <div className="flex gap-2 mt-4">
            <Button onClick={handleConfirm} size="sm" className="flex items-center gap-1.5" disabled={saved}>
              {saved ? <><Check size={14} /> Saved</> : 'Confirm & save'}
            </Button>
            <Button onClick={() => setDraft(null)} variant="ghost" size="sm">
              Discard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className="text-ink font-medium text-right">{value}</span>
    </div>
  );
}
