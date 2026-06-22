// api/notify.js — Vercel Serverless Function + Cron
// Runs every day at 7:00 AM IST (1:30 AM UTC)
// Triggered by vercel.json cron schedule.
// Can also be triggered manually: GET /api/notify?secret=YOUR_CRON_SECRET

const { getFirestore } = require('./_firebase');
const { computeNextDue, daysBetween, shouldNotifyToday, daysLabel } = require('./_recurrence');
const { sendWhatsApp, buildDailySummary } = require('./_whatsapp');

// IST = UTC+5:30, so 7:00 AM IST = 1:30 AM UTC
// Vercel cron syntax uses UTC

const CRON_SECRET = process.env.CRON_SECRET;

// ─── Collection scanners ────────────────────────────────────────────────────

function scanReminders(docs, today) {
  const out = [];
  docs.forEach((doc) => {
    const r = doc.data();
    const due = computeNextDue(
      { type: r.recurrenceType, anchorDate: r.anchorDate, intervalDays: r.intervalDays },
      today
    );
    if (!due) return;
    if (!shouldNotifyToday(due, today)) return;
    const diff = daysBetween(today, due);
    out.push({
      title: r.title,
      subtitle: r.module === 'bill' ? 'Bill / Payment' : 'Reminder',
      dueLabel: daysLabel(diff),
      urgency: diff < 0 ? 'overdue' : diff === 0 ? 'today' : diff <= 7 ? 'soon' : 'upcoming',
    });
  });
  return out;
}

function scanFamily(docs, today) {
  const out = [];
  docs.forEach((doc) => {
    const f = doc.data();
    const events = [];
    if (f.birthday) events.push({ label: `${f.name}'s birthday`, anchor: f.birthday });
    if (f.anniversary) events.push({ label: `${f.name}'s anniversary`, anchor: f.anniversary });
    events.forEach(({ label, anchor }) => {
      const due = computeNextDue({ type: 'yearly', anchorDate: anchor }, today);
      if (!due || !shouldNotifyToday(due, today)) return;
      const diff = daysBetween(today, due);
      out.push({
        title: label,
        subtitle: f.relation,
        dueLabel: daysLabel(diff),
        urgency: diff === 0 ? 'today' : diff <= 7 ? 'soon' : 'upcoming',
      });
    });
  });
  return out;
}

function scanMaintenance(docs, today) {
  const out = [];
  docs.forEach((doc) => {
    const m = doc.data();
    const due = computeNextDue(
      { type: 'custom_days', anchorDate: m.anchorDate, intervalDays: m.intervalDays },
      today
    );
    if (!due || !shouldNotifyToday(due, today)) return;
    const diff = daysBetween(today, due);
    out.push({
      title: m.name,
      subtitle: `Every ${m.intervalDays} days`,
      dueLabel: daysLabel(diff),
      urgency: diff < 0 ? 'overdue' : diff === 0 ? 'today' : diff <= 7 ? 'soon' : 'upcoming',
    });
  });
  return out;
}

function scanVehicles(docs, today) {
  const out = [];
  docs.forEach((doc) => {
    const v = doc.data();
    const checks = [
      { label: `${v.name} — Insurance`, date: v.insuranceDue },
      { label: `${v.name} — PUC`, date: v.pucDue },
    ];
    if (v.lastServiceDate && v.serviceIntervalDays) {
      const due = computeNextDue(
        { type: 'custom_days', anchorDate: v.lastServiceDate, intervalDays: v.serviceIntervalDays },
        today
      );
      checks.push({ label: `${v.name} — Service`, date: due });
    }
    checks.forEach(({ label, date }) => {
      if (!date) return;
      const due = date instanceof Date ? date : new Date(date + 'T00:00:00');
      if (!shouldNotifyToday(due, today)) return;
      const diff = daysBetween(today, due);
      out.push({
        title: label,
        subtitle: v.regNumber || 'Vehicle',
        dueLabel: daysLabel(diff),
        urgency: diff < 0 ? 'overdue' : diff === 0 ? 'today' : diff <= 7 ? 'soon' : 'upcoming',
      });
    });
  });
  return out;
}

function scanHealth(docs, today) {
  const out = [];
  docs.forEach((doc) => {
    const h = doc.data();
    const due = computeNextDue(
      { type: h.recurrenceType, anchorDate: h.anchorDate, intervalDays: h.intervalDays },
      today
    );
    if (!due || !shouldNotifyToday(due, today)) return;
    const diff = daysBetween(today, due);
    out.push({
      title: h.type,
      subtitle: 'Health checkup',
      dueLabel: daysLabel(diff),
      urgency: diff < 0 ? 'overdue' : diff === 0 ? 'today' : diff <= 7 ? 'soon' : 'upcoming',
    });
  });
  return out;
}

function scanSubscriptions(docs, today) {
  const out = [];
  docs.forEach((doc) => {
    const s = doc.data();
    if (!s.renewalDate) return;
    const due = new Date(s.renewalDate + 'T00:00:00');
    if (!shouldNotifyToday(due, today)) return;
    const diff = daysBetween(today, due);
    out.push({
      title: s.name,
      subtitle: `₹${s.cost}/mo`,
      dueLabel: daysLabel(diff),
      urgency: diff < 0 ? 'overdue' : diff === 0 ? 'today' : diff <= 7 ? 'soon' : 'upcoming',
    });
  });
  return out;
}

// ─── Main handler ───────────────────────────────────────────────────────────

module.exports = async function handler(req, res) {
  // Security: only allow requests with the correct secret
  const secret = req.query.secret || req.headers['x-cron-secret'];
  if (CRON_SECRET && secret !== CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const today = new Date();
  // Normalize to IST midnight for consistent day comparisons
  // (Vercel runs in UTC; IST = UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const todayIST = new Date(today.getTime() + istOffset);
  todayIST.setHours(0, 0, 0, 0);

  console.log('[notify] Running for IST date:', todayIST.toISOString().slice(0, 10));

  let db;
  try {
    db = getFirestore();
  } catch (err) {
    console.error('[notify] Firebase init failed:', err.message);
    return res.status(500).json({ error: err.message });
  }

  const results = [];

  try {
    // Get all users
    const usersSnap = await db.collection('users').listDocuments();
    console.log(`[notify] Found ${usersSnap.length} users`);

    for (const userRef of usersSnap) {
      const uid = userRef.id;

      // Fetch all collections in parallel
      const [
        remindersSnap,
        familySnap,
        maintenanceSnap,
        vehiclesSnap,
        healthSnap,
        subsSnap,
      ] = await Promise.all([
        db.collection('users').doc(uid).collection('reminders').get(),
        db.collection('users').doc(uid).collection('familyMembers').get(),
        db.collection('users').doc(uid).collection('maintenanceItems').get(),
        db.collection('users').doc(uid).collection('vehicles').get(),
        db.collection('users').doc(uid).collection('healthRecords').get(),
        db.collection('users').doc(uid).collection('subscriptions').get(),
      ]);

      // Scan each collection for due items
      const dueItems = [
        ...scanFamily(familySnap.docs, todayIST),       // family first (birthdays)
        ...scanReminders(remindersSnap.docs, todayIST),
        ...scanMaintenance(maintenanceSnap.docs, todayIST),
        ...scanVehicles(vehiclesSnap.docs, todayIST),
        ...scanHealth(healthSnap.docs, todayIST),
        ...scanSubscriptions(subsSnap.docs, todayIST),
      ];

      console.log(`[notify] User ${uid}: ${dueItems.length} due items`);

      // Get user's WhatsApp number from their profile doc (optional per-user override)
      // Falls back to the global CALLMEBOT_PHONE env var
      let userPhone = null;
      try {
        const profileDoc = await db.collection('users').doc(uid).get();
        userPhone = profileDoc.data()?.whatsappPhone || null;
      } catch (_) {}

      // Temporarily override env var if user has their own number stored
      const originalPhone = process.env.CALLMEBOT_PHONE;
      const originalApikey = process.env.CALLMEBOT_APIKEY;
      if (userPhone) {
        const profileDoc = await db.collection('users').doc(uid).get();
        process.env.CALLMEBOT_PHONE = userPhone;
        process.env.CALLMEBOT_APIKEY = profileDoc.data()?.callmebotApikey || originalApikey;
      }

      if (dueItems.length > 0 || process.env.NOTIFY_EVEN_IF_EMPTY === 'true') {
        const message = buildDailySummary(dueItems, todayIST);
        const waResult = await sendWhatsApp(message);
        results.push({ uid, dueItems: dueItems.length, whatsapp: waResult });
      } else {
        results.push({ uid, dueItems: 0, whatsapp: 'skipped (nothing due)' });
      }

      // Restore env vars
      process.env.CALLMEBOT_PHONE = originalPhone;
      process.env.CALLMEBOT_APIKEY = originalApikey;
    }

    return res.status(200).json({
      success: true,
      date: todayIST.toISOString().slice(0, 10),
      users: results,
    });
  } catch (err) {
    console.error('[notify] Error:', err);
    return res.status(500).json({ error: err.message });
  }
};
