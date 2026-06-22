import { useState, useEffect } from 'react';
import { Bell, Phone, Key, Check, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { db } from '../../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Card, Button, Input } from '../shared/ui';

const NOTIFY_OFFSETS = [
  { label: '30 days before', value: 30 },
  { label: '15 days before', value: 15 },
  { label: '7 days before', value: 7 },
  { label: '1 day before', value: 1 },
  { label: 'Same day (7am)', value: 0 },
];

export default function SettingsPage() {
  const { user, demoMode } = useAuth();
  const [phone, setPhone] = useState('');
  const [apikey, setApikey] = useState('');
  const [offsets, setOffsets] = useState([0, 1, 7]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [showSetup, setShowSetup] = useState(false);

  useEffect(() => {
    if (!user || demoMode) return;
    getDoc(doc(db, 'users', user.uid))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data();
          if (d.whatsappPhone) setPhone(d.whatsappPhone);
          if (d.callmebotApikey) setApikey(d.callmebotApikey);
          if (d.notifyOffsets) setOffsets(d.notifyOffsets);
        }
      })
      .catch(() => {});
  }, [user, demoMode]);

  async function handleSave() {
    if (!user || demoMode) return;
    setSaving(true);
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        { whatsappPhone: phone, callmebotApikey: apikey, notifyOffsets: offsets },
        { merge: true }
      );
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(
        `/api/notify?secret=${encodeURIComponent(
          window.__CRON_SECRET__ || ''
        )}&test=true&phone=${encodeURIComponent(phone)}&apikey=${encodeURIComponent(apikey)}`
      );
      const data = await res.json();
      setTestResult(data.success ? '✅ Test message sent!' : '❌ Failed: ' + (data.error || 'unknown'));
    } catch {
      setTestResult('❌ Could not reach /api/notify');
    }
    setTesting(false);
  }

  function toggleOffset(val) {
    setOffsets((prev) =>
      prev.includes(val) ? prev.filter((o) => o !== val) : [...prev, val]
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 animate-fade-in">
      <div>
        <h1 className="font-display font-bold text-2xl">Notification settings</h1>
        <p className="text-muted text-sm mt-1">
          Get WhatsApp reminders for birthdays, bills, maintenance, and renewals.
        </p>
      </div>

      {demoMode && (
        <Card className="border-amber/30 bg-amber/5">
          <p className="text-sm text-amber">
            ⚠️ You are in demo mode. Connect real Firebase to save notification settings.
          </p>
        </Card>
      )}

      {/* CallMeBot setup guide */}
      <Card>
        <button
          className="w-full flex items-center justify-between"
          onClick={() => setShowSetup((v) => !v)}
        >
          <div className="flex items-center gap-2">
            <Phone size={16} className="text-signal" />
            <span className="font-display font-medium text-sm">How to set up WhatsApp (CallMeBot)</span>
          </div>
          {showSetup ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
        </button>
        {showSetup && (
          <div className="mt-4 space-y-3 text-sm text-muted border-t border-hairline pt-4">
            <p className="font-medium text-ink">3 steps, takes 2 minutes:</p>
            <div className="space-y-2">
              <p><span className="text-signal font-mono">1.</span> Save this number in your phone contacts as <span className="text-ink font-medium">"CallMeBot"</span>:</p>
              <div className="bg-base rounded-lg px-4 py-2 font-mono text-signal text-sm">+34 644 59 73 67</div>
              <p><span className="text-signal font-mono">2.</span> Send this exact message on WhatsApp to that number:</p>
              <div className="bg-base rounded-lg px-4 py-2 font-mono text-ink text-sm">I allow callmebot to send me messages</div>
              <p><span className="text-signal font-mono">3.</span> Within 2 minutes you'll get a reply with your <span className="text-ink font-medium">API key</span>. Copy it and paste below.</p>
            </div>
            <a
              href="https://www.callmebot.com/blog/free-api-whatsapp-messages/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-signal hover:underline text-xs"
            >
              Official guide <ExternalLink size={12} />
            </a>
          </div>
        )}
      </Card>

      {/* Phone + API key */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Bell size={16} className="text-signal" />
          <h3 className="font-display font-medium text-sm">Your WhatsApp details</h3>
        </div>
        <div className="space-y-4">
          <Input
            label="WhatsApp number (with country code)"
            placeholder="919876543210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <p className="text-xs text-muted -mt-2">India: start with 91, no + or spaces. E.g. 919876543210</p>
          <Input
            label="CallMeBot API key"
            placeholder="123456"
            value={apikey}
            onChange={(e) => setApikey(e.target.value)}
          />
        </div>
      </Card>

      {/* Notify offsets */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <Key size={16} className="text-signal" />
          <h3 className="font-display font-medium text-sm">When to notify me</h3>
        </div>
        <div className="space-y-2">
          {NOTIFY_OFFSETS.map(({ label, value }) => (
            <label key={value} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={offsets.includes(value)}
                onChange={() => toggleOffset(value)}
                className="w-4 h-4 accent-signal rounded"
              />
              <span className="text-sm text-ink">{label}</span>
            </label>
          ))}
        </div>
      </Card>

      {/* Save + test */}
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving || demoMode} className="flex items-center gap-2">
          {saved ? <><Check size={14} /> Saved</> : saving ? 'Saving...' : 'Save settings'}
        </Button>
        <Button
          variant="secondary"
          onClick={handleTest}
          disabled={testing || !phone || !apikey}
        >
          {testing ? 'Sending...' : 'Send test message'}
        </Button>
      </div>
      {testResult && (
        <p className="text-sm font-mono">{testResult}</p>
      )}

      {/* Cron status info */}
      <Card className="border-hairline/50">
        <p className="text-xs text-muted leading-relaxed">
          <span className="text-ink font-medium">Automatic schedule:</span> The cron runs every day at{' '}
          <span className="text-signal font-mono">7:00 AM IST</span> and sends you a WhatsApp summary
          of everything due that day. You'll only get a message on days when something is due in
          0 / 1 / 7 / 15 / 30 days — no daily spam if nothing is due.
        </p>
      </Card>
    </div>
  );
}
